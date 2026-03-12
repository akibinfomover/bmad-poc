import { ERROR_CODES } from "../../lib/errors/codes.js";
import { hashPassword, verifyPassword } from "../../lib/auth/password.js";
import {
  buildVerificationExpiry,
  generateVerificationCode,
  hashVerificationCode,
  isVerificationExpired,
} from "../../lib/auth/verification.js";
import { getAuthMemoryStore } from "../../lib/auth/store.js";
import { recordAuditEvent } from "../../lib/logging/audit.js";
import { getPrismaClient } from "../../lib/db/client.js";

const ARTIFACT_TYPE_VERIFICATION = "verification";
const ARTIFACT_TYPE_PASSWORD_RESET = "password_reset";

function verificationError(code, message) {
  return { ok: false, code, message };
}

function isMemoryStoreMode() {
  return process.env.NODE_ENV === "test";
}

function requireDatabaseConfig() {
  if (!process.env.DATABASE_URL) {
    return false;
  }
  return true;
}

async function findIdentityUserDb(email, phone) {
  const prisma = await getPrismaClient();
  const clauses = [];
  if (email) clauses.push({ email });
  if (phone) clauses.push({ phone });

  return prisma.user.findFirst({
    where: { OR: clauses },
    orderBy: { createdAt: "desc" },
  });
}

async function findIdentityUserByIdentifier(identifier) {
  if (isMemoryStoreMode()) {
    const store = getAuthMemoryStore();
    const byEmail = identifier.includes("@")
      ? store.findIdentityUser(identifier.toLowerCase(), undefined)
      : null;
    const byPhone = !identifier.includes("@")
      ? store.findIdentityUser(undefined, identifier)
      : null;
    return byEmail ?? byPhone;
  }

  if (!requireDatabaseConfig()) {
    return null;
  }

  const prisma = await getPrismaClient();
  const clauses = identifier.includes("@")
    ? [{ email: identifier.toLowerCase() }]
    : [{ phone: identifier }];
  return prisma.user.findFirst({
    where: { OR: clauses },
    orderBy: { createdAt: "desc" },
  });
}

/**
 * @param {{identifier: string, password: string}} input
 */
export async function authenticateBuyerCredentials({ identifier, password }) {
  const user = await findIdentityUserByIdentifier(identifier);
  if (!user) {
    return {
      ok: false,
      code: ERROR_CODES.INVALID_CREDENTIALS,
      message: "Credentials are invalid.",
    };
  }

  if (!user.isVerified) {
    return {
      ok: false,
      code: ERROR_CODES.UNVERIFIED_ACCOUNT,
      message: "Account verification is required before sign in.",
    };
  }

  const valid = verifyPassword(password, user.passwordHash);
  if (!valid) {
    return {
      ok: false,
      code: ERROR_CODES.INVALID_CREDENTIALS,
      message: "Credentials are invalid.",
    };
  }

  return {
    ok: true,
    data: {
      id: user.id,
      email: user.email ?? null,
      role: user.role ?? "buyer",
      sessionVersion: user.sessionVersion ?? 0,
    },
  };
}

/**
 * @param {{email?: string, phone?: string, password: string}} input
 */
export async function registerBuyer({ email, phone, password }) {
  const code = generateVerificationCode();
  const codeHash = hashVerificationCode(code);
  const expiresAt = buildVerificationExpiry();
  const passwordHash = hashPassword(password);

  if (isMemoryStoreMode()) {
    const store = getAuthMemoryStore();
    const upsertResult = store.upsertPendingBuyer({ email, phone, passwordHash });

    if (upsertResult.conflict) {
      return {
        ok: false,
        code: ERROR_CODES.DUPLICATE_IDENTITY,
        message: "An active account already exists for this contact.",
      };
    }

    const user = upsertResult.user;
    const artifact = store.createVerificationArtifact({
      userId: user.id,
      channel: email ? "email" : "phone",
      type: ARTIFACT_TYPE_VERIFICATION,
      codeHash,
      code,
      expiresAt,
    });

    return {
      ok: true,
      data: {
        userId: user.id,
        verificationId: artifact.id,
        verificationDispatched: true,
        verificationCode: code,
      },
    };
  }

  if (!requireDatabaseConfig()) {
    return {
      ok: false,
      code: ERROR_CODES.CONFIGURATION_ERROR,
      message: "Auth data store is not configured.",
    };
  }
  const existing = await findIdentityUserDb(email, phone);
  const prisma = await getPrismaClient();

  if (existing?.isVerified) {
    return {
      ok: false,
      code: ERROR_CODES.DUPLICATE_IDENTITY,
      message: "An active account already exists for this contact.",
    };
  }

  const user = existing
    ? await prisma.user.update({
        where: { id: existing.id },
        data: { passwordHash },
      })
    : await prisma.user.create({
        data: {
          email: email ?? null,
          phone: phone ?? null,
          firstName: null,
          lastName: null,
          defaultShippingName: null,
          defaultShippingPhone: null,
          defaultShippingLine1: null,
          defaultShippingLine2: null,
          defaultShippingCity: null,
          defaultShippingState: null,
          defaultShippingPostalCode: null,
          defaultShippingCountry: null,
          passwordHash,
          role: "buyer",
          isVerified: false,
          sessionVersion: 0,
        },
      });

  const artifact = await prisma.verificationArtifact.create({
    data: {
      userId: user.id,
      channel: email ? "email" : "phone",
      type: ARTIFACT_TYPE_VERIFICATION,
      codeHash,
      expiresAt,
    },
  });

  return {
    ok: true,
    data: {
      userId: user.id,
      verificationId: artifact.id,
      verificationDispatched: true,
    },
  };
}

/**
 * @param {{userId: string, code: string}} input
 */
export async function verifyBuyerRegistration({ userId, code }) {
  const candidateHash = hashVerificationCode(code);

  if (isMemoryStoreMode()) {
    const store = getAuthMemoryStore();
    const user = store.findUserById(userId);
    if (!user) {
      return verificationError(
        ERROR_CODES.INVALID_VERIFICATION,
        "Verification token is invalid.",
      );
    }

    const artifact = store.getLatestArtifactByUser(
      userId,
      ARTIFACT_TYPE_VERIFICATION,
    );
    if (!artifact) {
      return verificationError(
        ERROR_CODES.INVALID_VERIFICATION,
        "Verification token is invalid.",
      );
    }

    if (artifact.usedAt) {
      return verificationError(
        ERROR_CODES.REPLAYED_VERIFICATION,
        "Verification token has already been used.",
      );
    }

    if (isVerificationExpired(artifact.expiresAt)) {
      return verificationError(
        ERROR_CODES.EXPIRED_VERIFICATION,
        "Verification token has expired.",
      );
    }

    if (candidateHash !== artifact.codeHash) {
      return verificationError(
        ERROR_CODES.INVALID_VERIFICATION,
        "Verification token is invalid.",
      );
    }

    store.markArtifactUsed(artifact.id);
    const activated = store.activateUser(userId);
    if (!activated) {
      return verificationError(
        ERROR_CODES.INVALID_VERIFICATION,
        "Verification token is invalid.",
      );
    }

    const auditEvent = recordAuditEvent({
      eventName: "user.account.created",
      actorType: "buyer",
      actorId: activated.id,
      entityId: activated.id,
      metadata: {
        role: "buyer",
        channel: artifact.channel,
        verificationId: artifact.id,
      },
    });

    return {
      ok: true,
      data: {
        userId: activated.id,
        accountStatus: "active",
        eventName: auditEvent.eventName,
        occurredAt: auditEvent.occurredAt,
      },
    };
  }

  if (!requireDatabaseConfig()) {
    return verificationError(
      ERROR_CODES.CONFIGURATION_ERROR,
      "Auth data store is not configured.",
    );
  }

  const prisma = await getPrismaClient();
  const transactionResult = await prisma.$transaction(async (tx) => {
    const user = await tx.user.findUnique({ where: { id: userId } });
    if (!user) {
      return verificationError(
        ERROR_CODES.INVALID_VERIFICATION,
        "Verification token is invalid.",
      );
    }

    const artifact = await tx.verificationArtifact.findFirst({
      where: {
        userId,
        type: ARTIFACT_TYPE_VERIFICATION,
      },
      orderBy: { createdAt: "desc" },
    });
    if (!artifact) {
      return verificationError(
        ERROR_CODES.INVALID_VERIFICATION,
        "Verification token is invalid.",
      );
    }

    if (artifact.usedAt) {
      return verificationError(
        ERROR_CODES.REPLAYED_VERIFICATION,
        "Verification token has already been used.",
      );
    }

    if (isVerificationExpired(artifact.expiresAt)) {
      return verificationError(
        ERROR_CODES.EXPIRED_VERIFICATION,
        "Verification token has expired.",
      );
    }

    if (artifact.codeHash !== candidateHash) {
      return verificationError(
        ERROR_CODES.INVALID_VERIFICATION,
        "Verification token is invalid.",
      );
    }

    const marked = await tx.verificationArtifact.updateMany({
      where: { id: artifact.id, usedAt: null },
      data: { usedAt: new Date() },
    });
    if (marked.count !== 1) {
      return verificationError(
        ERROR_CODES.REPLAYED_VERIFICATION,
        "Verification token has already been used.",
      );
    }

    const activated = await tx.user.update({
      where: { id: userId },
      data: { isVerified: true },
    });

    const audit = await tx.auditEvent.create({
      data: {
        eventName: "user.account.created",
        actorType: "buyer",
        actorId: activated.id,
        entityId: activated.id,
        metadata: {
          role: "buyer",
          channel: artifact.channel,
          verificationId: artifact.id,
        },
        occurredAt: new Date(),
      },
    });

    return {
      ok: true,
      data: {
        userId: activated.id,
        accountStatus: "active",
        eventName: audit.eventName,
        occurredAt: audit.occurredAt.toISOString(),
      },
    };
  });

  return transactionResult;
}

/**
 * @param {{identifier: string}} input
 */
export async function requestBuyerAccountRecovery({ identifier }) {
  const code = generateVerificationCode();
  const codeHash = hashVerificationCode(code);
  const expiresAt = buildVerificationExpiry();
  const channel = identifier.includes("@") ? "email" : "phone";

  if (isMemoryStoreMode()) {
    const store = getAuthMemoryStore();
    const user = identifier.includes("@")
      ? store.findIdentityUser(identifier.toLowerCase(), undefined)
      : store.findIdentityUser(undefined, identifier);

    if (!user?.id || !user.isVerified) {
      return {
        ok: true,
        data: {
          recoveryRequested: true,
        },
      };
    }

    store.expireActiveArtifactsByUser(user.id, ARTIFACT_TYPE_PASSWORD_RESET);
    const artifact = store.createVerificationArtifact({
      userId: user.id,
      channel,
      type: ARTIFACT_TYPE_PASSWORD_RESET,
      codeHash,
      code,
      expiresAt,
    });

    return {
      ok: true,
      data: {
        recoveryRequested: true,
        userId: user.id,
        recoveryId: artifact.id,
        recoveryCode: code,
      },
    };
  }

  if (!requireDatabaseConfig()) {
    return {
      ok: false,
      code: ERROR_CODES.CONFIGURATION_ERROR,
      message: "Auth data store is not configured.",
    };
  }

  const user = await findIdentityUserByIdentifier(identifier);
  if (!user?.id || !user.isVerified) {
    return {
      ok: true,
      data: {
        recoveryRequested: true,
      },
    };
  }

  const prisma = await getPrismaClient();
  await prisma.$transaction(async (tx) => {
    await tx.verificationArtifact.updateMany({
      where: {
        userId: user.id,
        type: ARTIFACT_TYPE_PASSWORD_RESET,
        usedAt: null,
      },
      data: {
        usedAt: new Date(),
      },
    });

    await tx.verificationArtifact.create({
      data: {
        userId: user.id,
        channel,
        type: ARTIFACT_TYPE_PASSWORD_RESET,
        codeHash,
        expiresAt,
      },
    });
  });

  return {
    ok: true,
    data: {
      recoveryRequested: true,
    },
  };
}

/**
 * @param {{userId: string, code: string, newPassword: string}} input
 */
export async function resetBuyerPassword({ userId, code, newPassword }) {
  const candidateHash = hashVerificationCode(code);
  const passwordHash = hashPassword(newPassword);

  if (isMemoryStoreMode()) {
    const store = getAuthMemoryStore();
    const user = store.findUserById(userId);
    if (!user) {
      return verificationError(
        ERROR_CODES.INVALID_VERIFICATION,
        "Recovery token is invalid.",
      );
    }

    const matching = store.findUnusedArtifactByUserAndCodeHash(
      userId,
      candidateHash,
      ARTIFACT_TYPE_PASSWORD_RESET,
    );
    const candidate = store.findArtifactByUserAndCodeHash(
      userId,
      candidateHash,
      ARTIFACT_TYPE_PASSWORD_RESET,
    );

    if (!matching) {
      if (candidate?.usedAt) {
        return verificationError(
          ERROR_CODES.REPLAYED_VERIFICATION,
          "Recovery token has already been used.",
        );
      }
      return verificationError(
        ERROR_CODES.INVALID_VERIFICATION,
        "Recovery token is invalid.",
      );
    }

    if (isVerificationExpired(matching.expiresAt)) {
      return verificationError(
        ERROR_CODES.EXPIRED_VERIFICATION,
        "Recovery token has expired.",
      );
    }

    const marked = store.markArtifactUsed(matching.id);
    if (!marked) {
      return verificationError(
        ERROR_CODES.REPLAYED_VERIFICATION,
        "Recovery token has already been used.",
      );
    }

    store.expireActiveArtifactsByUser(userId, ARTIFACT_TYPE_PASSWORD_RESET);
    store.users.set(userId, {
      ...user,
      passwordHash,
      updatedAt: new Date(),
    });
    store.bumpUserSessionVersion(userId);

    const auditEvent = recordAuditEvent({
      eventName: "user.account.recovered",
      actorType: "buyer",
      actorId: userId,
      entityId: userId,
      metadata: {
        recoveryId: matching.id,
      },
    });

    return {
      ok: true,
      data: {
        userId,
        recovered: true,
        eventName: auditEvent.eventName,
        occurredAt: auditEvent.occurredAt,
      },
    };
  }

  if (!requireDatabaseConfig()) {
    return verificationError(
      ERROR_CODES.CONFIGURATION_ERROR,
      "Auth data store is not configured.",
    );
  }

  const prisma = await getPrismaClient();
  const transactionResult = await prisma.$transaction(async (tx) => {
    const user = await tx.user.findUnique({ where: { id: userId } });
    if (!user) {
      return verificationError(
        ERROR_CODES.INVALID_VERIFICATION,
        "Recovery token is invalid.",
      );
    }

    const artifact = await tx.verificationArtifact.findFirst({
      where: {
        userId,
        type: ARTIFACT_TYPE_PASSWORD_RESET,
        codeHash: candidateHash,
      },
      orderBy: { createdAt: "desc" },
    });

    if (!artifact) {
      return verificationError(
        ERROR_CODES.INVALID_VERIFICATION,
        "Recovery token is invalid.",
      );
    }

    if (artifact.usedAt) {
      return verificationError(
        ERROR_CODES.REPLAYED_VERIFICATION,
        "Recovery token has already been used.",
      );
    }

    if (isVerificationExpired(artifact.expiresAt)) {
      return verificationError(
        ERROR_CODES.EXPIRED_VERIFICATION,
        "Recovery token has expired.",
      );
    }

    const marked = await tx.verificationArtifact.updateMany({
      where: { id: artifact.id, usedAt: null },
      data: { usedAt: new Date() },
    });
    if (marked.count !== 1) {
      return verificationError(
        ERROR_CODES.REPLAYED_VERIFICATION,
        "Recovery token has already been used.",
      );
    }

    await tx.verificationArtifact.updateMany({
      where: {
        userId,
        type: ARTIFACT_TYPE_PASSWORD_RESET,
        usedAt: null,
      },
      data: { usedAt: new Date() },
    });

    await tx.user.update({
      where: { id: userId },
      data: {
        passwordHash,
        sessionVersion: {
          increment: 1,
        },
      },
    });

    const audit = await tx.auditEvent.create({
      data: {
        eventName: "user.account.recovered",
        actorType: "buyer",
        actorId: userId,
        entityId: userId,
        metadata: {
          recoveryId: artifact.id,
        },
        occurredAt: new Date(),
      },
    });

    return {
      ok: true,
      data: {
        userId,
        recovered: true,
        eventName: audit.eventName,
        occurredAt: audit.occurredAt.toISOString(),
      },
    };
  });

  return transactionResult;
}

/**
 * @param {{userId: string}} input
 */
export async function getBuyerSessionState({ userId }) {
  if (isMemoryStoreMode()) {
    const store = getAuthMemoryStore();
    const user = store.findUserById(userId);
    if (!user) {
      return { ok: true, data: null };
    }
    return {
      ok: true,
      data: {
        userId: user.id,
        role: user.role ?? "buyer",
        isVerified: !!user.isVerified,
        sessionVersion: user.sessionVersion ?? 0,
      },
    };
  }

  if (!requireDatabaseConfig()) {
    return {
      ok: false,
      code: ERROR_CODES.CONFIGURATION_ERROR,
      message: "Auth data store is not configured.",
    };
  }

  const prisma = await getPrismaClient();
  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: {
      id: true,
      role: true,
      isVerified: true,
      sessionVersion: true,
    },
  });

  if (!user) {
    return { ok: true, data: null };
  }

  return {
    ok: true,
    data: {
      userId: user.id,
      role: user.role ?? "buyer",
      isVerified: user.isVerified,
      sessionVersion: user.sessionVersion ?? 0,
    },
  };
}
