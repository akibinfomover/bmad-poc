import crypto from "node:crypto";

function makeId() {
  return crypto.randomUUID();
}

function findIdentityUser(users, email, phone) {
  for (const user of users.values()) {
    if ((email && user.email === email) || (phone && user.phone === phone)) {
      return user;
    }
  }

  return null;
}

class AuthMemoryStore {
  users = new Map();
  artifacts = new Map();

  reset() {
    this.users.clear();
    this.artifacts.clear();
  }

  findIdentityUser(email, phone) {
    return findIdentityUser(this.users, email, phone);
  }

  findUserById(userId) {
    return this.users.get(userId) ?? null;
  }

  upsertPendingBuyer({ email, phone, passwordHash }) {
    const existing = this.findIdentityUser(email, phone);

    if (existing?.isVerified) {
      return { conflict: true, user: existing };
    }

    if (existing && !existing.isVerified) {
      const updated = {
        ...existing,
        passwordHash,
        updatedAt: new Date(),
      };
      this.users.set(updated.id, updated);
      return { conflict: false, user: updated, created: false };
    }

    const now = new Date();
    const user = {
      id: makeId(),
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
      createdAt: now,
      updatedAt: now,
    };
    this.users.set(user.id, user);
    return { conflict: false, user, created: true };
  }

  createVerificationArtifact({ userId, channel, codeHash, expiresAt, type = "verification", code = null }) {
    const artifact = {
      id: makeId(),
      userId,
      channel,
      type,
      codeHash,
      code,
      expiresAt,
      usedAt: null,
      createdAt: new Date(),
    };
    this.artifacts.set(artifact.id, artifact);
    return artifact;
  }

  getLatestArtifactByUser(userId, type) {
    const matches = [];
    for (const artifact of this.artifacts.values()) {
      if (
        artifact.userId === userId
        && (typeof type === "undefined" || artifact.type === type)
      ) {
        matches.push(artifact);
      }
    }
    matches.sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());
    return matches[0] ?? null;
  }

  findUnusedArtifactByUserAndCodeHash(userId, codeHash, type) {
    for (const artifact of this.artifacts.values()) {
      if (
        artifact.userId === userId
        && artifact.type === type
        && artifact.codeHash === codeHash
        && !artifact.usedAt
      ) {
        return artifact;
      }
    }
    return null;
  }

  findArtifactByUserAndCodeHash(userId, codeHash, type) {
    for (const artifact of this.artifacts.values()) {
      if (
        artifact.userId === userId
        && artifact.type === type
        && artifact.codeHash === codeHash
      ) {
        return artifact;
      }
    }
    return null;
  }

  markArtifactUsed(artifactId, usedAt = new Date()) {
    const artifact = this.artifacts.get(artifactId);
    if (!artifact) {
      return null;
    }

    const updated = { ...artifact, usedAt };
    this.artifacts.set(artifactId, updated);
    return updated;
  }

  expireActiveArtifactsByUser(userId, type, usedAt = new Date()) {
    for (const artifact of this.artifacts.values()) {
      if (artifact.userId !== userId || artifact.type !== type || artifact.usedAt) {
        continue;
      }
      this.artifacts.set(artifact.id, { ...artifact, usedAt });
    }
  }

  activateUser(userId) {
    const user = this.users.get(userId);
    if (!user) {
      return null;
    }
    const updated = { ...user, isVerified: true, updatedAt: new Date() };
    this.users.set(userId, updated);
    return updated;
  }

  bumpUserSessionVersion(userId) {
    const user = this.users.get(userId);
    if (!user) {
      return null;
    }
    const updated = {
      ...user,
      sessionVersion: (user.sessionVersion ?? 0) + 1,
      updatedAt: new Date(),
    };
    this.users.set(userId, updated);
    return updated.sessionVersion;
  }
}

const authMemoryStore = new AuthMemoryStore();

export function getAuthMemoryStore() {
  return authMemoryStore;
}
