import { ERROR_CODES } from "../../lib/errors/codes.js";
import { getAuthMemoryStore } from "../../lib/auth/store.js";
import { getPrismaClient } from "../../lib/db/client.js";

function categorizePrismaError(error) {
  if (!error) {
    return {
      code: ERROR_CODES.DATABASE_ERROR,
      message: "Database operation failed.",
    };
  }

  // Check for specific Prisma error types
  if (error.code === 'P2002') {
    return {
      code: ERROR_CODES.CONSTRAINT_VIOLATION,
      message: "A unique constraint violation occurred.",
    };
  }

  if (error.code === 'P2025') {
    return {
      code: ERROR_CODES.UNAUTHORIZED,
      message: "Buyer account not found.",
    };
  }

  if (error.code === 'P2003') {
    return {
      code: ERROR_CODES.CONSTRAINT_VIOLATION,
      message: "A foreign key constraint violation occurred.",
    };
  }

  if (error.code === 'P2004') {
    return {
      code: ERROR_CODES.CONSTRAINT_VIOLATION,
      message: "A constraint validation error occurred.",
    };
  }

  if (error.code === 'P2010' || error.code === 'P2011') {
    return {
      code: ERROR_CODES.DATABASE_ERROR,
      message: "Database connection or query error.",
    };
  }

  // For any other Prisma errors, treat as database error
  return {
    code: ERROR_CODES.DATABASE_ERROR,
    message: "Database operation failed.",
  };
}

function isMemoryStoreMode() {
  return process.env.NODE_ENV === "test";
}

function requireDatabaseConfig() {
  return !!process.env.DATABASE_URL;
}

function mapUserToProfilePayload(user) {
  return {
    profile: {
      firstName: user.firstName ?? null,
      lastName: user.lastName ?? null,
      email: user.email ?? null,
      phone: user.phone ?? null,
    },
    defaultShipping: {
      name: user.defaultShippingName ?? null,
      phone: user.defaultShippingPhone ?? null,
      line1: user.defaultShippingLine1 ?? null,
      line2: user.defaultShippingLine2 ?? null,
      city: user.defaultShippingCity ?? null,
      state: user.defaultShippingState ?? null,
      postalCode: user.defaultShippingPostalCode ?? null,
      country: user.defaultShippingCountry ?? null,
    },
  };
}

function mapPatchToUserData(input) {
  const data = {};
  if (input.profile) {
    data.firstName = input.profile.firstName;
    data.lastName = input.profile.lastName;
  }
  if (input.defaultShipping) {
    data.defaultShippingName = input.defaultShipping.name;
    data.defaultShippingPhone = input.defaultShipping.phone;
    data.defaultShippingLine1 = input.defaultShipping.line1;
    data.defaultShippingLine2 = input.defaultShipping.line2 ?? null;
    data.defaultShippingCity = input.defaultShipping.city;
    data.defaultShippingState = input.defaultShipping.state;
    data.defaultShippingPostalCode = input.defaultShipping.postalCode;
    data.defaultShippingCountry = input.defaultShipping.country;
  }
  return data;
}

export async function getBuyerProfileById({ userId }) {
  if (isMemoryStoreMode()) {
    const store = getAuthMemoryStore();
    const user = store.findUserById(userId);
    if (!user) {
      return {
        ok: false,
        code: ERROR_CODES.UNAUTHORIZED,
        message: "Buyer account not found.",
      };
    }
    return { ok: true, data: mapUserToProfilePayload(user) };
  }

  if (!requireDatabaseConfig()) {
    return {
      ok: false,
      code: ERROR_CODES.CONFIGURATION_ERROR,
      message: "Auth data store is not configured.",
    };
  }

  const prisma = await getPrismaClient();
  const user = await prisma.user.findUnique({ where: { id: userId } });
  if (!user) {
    return {
      ok: false,
      code: ERROR_CODES.UNAUTHORIZED,
      message: "Buyer account not found.",
    };
  }
  return { ok: true, data: mapUserToProfilePayload(user) };
}

export async function updateBuyerProfileById({ userId, input }) {
  const data = mapPatchToUserData(input);

  if (isMemoryStoreMode()) {
    const store = getAuthMemoryStore();
    const user = store.findUserById(userId);
    if (!user) {
      return {
        ok: false,
        code: ERROR_CODES.UNAUTHORIZED,
        message: "Buyer account not found.",
      };
    }
    store.users.set(userId, {
      ...user,
      ...data,
      updatedAt: new Date(),
    });
    return getBuyerProfileById({ userId });
  }

  if (!requireDatabaseConfig()) {
    return {
      ok: false,
      code: ERROR_CODES.CONFIGURATION_ERROR,
      message: "Auth data store is not configured.",
    };
  }

  const prisma = await getPrismaClient();
  try {
    await prisma.user.update({
      where: { id: userId },
      data,
    });
  } catch (error) {
    const errorInfo = categorizePrismaError(error);
    return {
      ok: false,
      code: errorInfo.code,
      message: errorInfo.message,
    };
  }

  return getBuyerProfileById({ userId });
}
