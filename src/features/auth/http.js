import { ERROR_CODES } from "../../lib/errors/codes.js";
import { errorEnvelope, successEnvelope } from "../../lib/errors/envelope.js";
import {
  validateRegistrationInput,
  validateRecoveryRequestInput,
  validateRecoveryResetInput,
  validateSignInInput,
  validateVerificationInput,
} from "../../lib/validations/auth.js";
import {
  getBuyerSessionState,
  requestBuyerAccountRecovery,
  registerBuyer,
  resetBuyerPassword,
  verifyBuyerRegistration,
} from "./service.js";
import { consumeRateLimit } from "../../lib/auth/rate-limit.js";
import {
  createSessionToken,
  readSessionToken,
  revokeSessionToken,
} from "../../lib/auth/session.js";
import { authorizeBuyerCredentials } from "../../lib/auth/authorize.js";

function readClientIp(headers = {}) {
  const value =
    headers["x-forwarded-for"] ??
    headers["X-Forwarded-For"] ??
    "unknown";
  return value.split(",")[0]?.trim() || "unknown";
}

export async function handleRegister(payload, headers = {}) {
  const parsed = validateRegistrationInput(payload);
  if (!parsed.ok) {
    return {
      status: 400,
      body: errorEnvelope(parsed.code, parsed.message),
    };
  }

  const identityKey = parsed.value.email ?? parsed.value.phone ?? "unknown";
  const ip = readClientIp(headers);
  const limiter = consumeRateLimit(
    `register:${identityKey}:${ip}`,
    5,
    10 * 60 * 1000,
    15 * 60 * 1000,
  );
  if (!limiter.allowed) {
    return {
      status: 429,
      body: errorEnvelope(
        ERROR_CODES.TOO_MANY_ATTEMPTS,
        "Too many registration attempts. Try again later.",
        { retryAfterSeconds: limiter.retryAfterSeconds },
      ),
    };
  }

  const result = await registerBuyer(parsed.value);
  if (!result.ok) {
    return {
      status:
        result.code === ERROR_CODES.DUPLICATE_IDENTITY
          ? 409
          : result.code === ERROR_CODES.CONFIGURATION_ERROR
            ? 500
            : 400,
      body: errorEnvelope(result.code, result.message),
    };
  }

  return {
    status: 201,
    body: successEnvelope(result.data),
  };
}

export async function handleVerify(payload, headers = {}) {
  const parsed = validateVerificationInput(payload);
  if (!parsed.ok) {
    return {
      status: 400,
      body: errorEnvelope(parsed.code, parsed.message),
    };
  }

  const ip = readClientIp(headers);
  const limiter = consumeRateLimit(
    `verify:${parsed.value.userId}:${ip}`,
    6,
    10 * 60 * 1000,
    15 * 60 * 1000,
  );
  if (!limiter.allowed) {
    return {
      status: 429,
      body: errorEnvelope(
        ERROR_CODES.TOO_MANY_ATTEMPTS,
        "Too many verification attempts. Try again later.",
        { retryAfterSeconds: limiter.retryAfterSeconds },
      ),
    };
  }

  const result = await verifyBuyerRegistration(parsed.value);
  if (!result.ok) {
    const statusByCode = {
      [ERROR_CODES.EXPIRED_VERIFICATION]: 410,
      [ERROR_CODES.REPLAYED_VERIFICATION]: 409,
      [ERROR_CODES.INVALID_VERIFICATION]: 400,
      [ERROR_CODES.CONFIGURATION_ERROR]: 500,
    };

    return {
      status: statusByCode[result.code] ?? 400,
      body: errorEnvelope(result.code, result.message),
    };
  }

  return {
    status: 200,
    body: successEnvelope(result.data),
  };
}

export async function handleSignIn(payload, headers = {}) {
  const parsed = validateSignInInput(payload);
  if (!parsed.ok) {
    return {
      status: 400,
      body: errorEnvelope(parsed.code, parsed.message),
    };
  }

  const ip = readClientIp(headers);
  const limiter = consumeRateLimit(
    `signin:${parsed.value.identifier}:${ip}`,
    8,
    10 * 60 * 1000,
    15 * 60 * 1000,
  );
  if (!limiter.allowed) {
    return {
      status: 429,
      body: errorEnvelope(
        ERROR_CODES.TOO_MANY_ATTEMPTS,
        "Too many sign-in attempts. Try again later.",
        { retryAfterSeconds: limiter.retryAfterSeconds },
      ),
    };
  }

  const auth = await authorizeBuyerCredentials(parsed.value);
  if (!auth.ok) {
    const status =
      auth.code === ERROR_CODES.UNVERIFIED_ACCOUNT ? 403 : 401;
    return {
      status,
      body: errorEnvelope(auth.code, auth.message),
    };
  }

  const token = await createSessionToken({
    sub: auth.data.id,
    email: auth.data.email ?? undefined,
    role: auth.data.role ?? "buyer",
    sessionVersion: auth.data.sessionVersion ?? 0,
  });
  if (!token) {
    return {
      status: 500,
      body: errorEnvelope(
        ERROR_CODES.CONFIGURATION_ERROR,
        "Auth session secret is not configured.",
      ),
    };
  }

  return {
    status: 200,
    body: successEnvelope({
      userId: auth.data.id,
      role: auth.data.role ?? "buyer",
      signedIn: true,
    }),
    sessionToken: token,
  };
}

export function handleSignOut() {
  return {
    status: 200,
    body: successEnvelope({ signedOut: true }),
    clearSession: true,
  };
}

export function handleSignOutWithToken(sessionToken) {
  revokeSessionToken(sessionToken);
  return {
    status: 200,
    body: successEnvelope({ signedOut: true }),
    clearSession: true,
  };
}

export async function handleRecoveryRequest(payload, headers = {}) {
  const parsed = validateRecoveryRequestInput(payload);
  if (!parsed.ok) {
    return {
      status: 400,
      body: errorEnvelope(parsed.code, parsed.message),
    };
  }

  const ip = readClientIp(headers);
  const limiter = consumeRateLimit(
    `recovery-request:${parsed.value.identifier}:${ip}`,
    7,
    10 * 60 * 1000,
    15 * 60 * 1000,
  );
  if (!limiter.allowed) {
    return {
      status: 429,
      body: errorEnvelope(
        ERROR_CODES.TOO_MANY_ATTEMPTS,
        "Too many account recovery attempts. Try again later.",
        { retryAfterSeconds: limiter.retryAfterSeconds },
      ),
    };
  }

  const result = await requestBuyerAccountRecovery(parsed.value);
  if (!result.ok) {
    return {
      status: result.code === ERROR_CODES.CONFIGURATION_ERROR ? 500 : 400,
      body: errorEnvelope(result.code, result.message),
    };
  }

  return {
    status: 200,
    body: successEnvelope({
      recoveryRequested: true,
      message:
        "If the account exists, recovery instructions have been dispatched.",
    }),
  };
}

export async function handleRecoveryReset(payload, headers = {}) {
  const parsed = validateRecoveryResetInput(payload);
  if (!parsed.ok) {
    return {
      status: 400,
      body: errorEnvelope(parsed.code, parsed.message),
    };
  }

  const ip = readClientIp(headers);
  const limiter = consumeRateLimit(
    `recovery-reset:${parsed.value.userId}:${ip}`,
    8,
    10 * 60 * 1000,
    15 * 60 * 1000,
  );
  const accountLimiter = consumeRateLimit(
    `recovery-reset:${parsed.value.userId}`,
    5,
    15 * 60 * 1000,
    30 * 60 * 1000,
  );
  if (!limiter.allowed || !accountLimiter.allowed) {
    return {
      status: 429,
      body: errorEnvelope(
        ERROR_CODES.TOO_MANY_ATTEMPTS,
        "Too many recovery reset attempts. Try again later.",
        {
          retryAfterSeconds: Math.max(
            limiter.retryAfterSeconds,
            accountLimiter.retryAfterSeconds,
          ),
        },
      ),
    };
  }

  const result = await resetBuyerPassword(parsed.value);
  if (!result.ok) {
    const statusByCode = {
      [ERROR_CODES.EXPIRED_VERIFICATION]: 410,
      [ERROR_CODES.REPLAYED_VERIFICATION]: 409,
      [ERROR_CODES.INVALID_VERIFICATION]: 400,
      [ERROR_CODES.CONFIGURATION_ERROR]: 500,
    };
    return {
      status: statusByCode[result.code] ?? 400,
      body: errorEnvelope(result.code, result.message),
    };
  }

  return {
    status: 200,
    body: successEnvelope({
      userId: parsed.value.userId,
      recovered: true,
    }),
  };
}

export async function handleProtectedBuyerAccess(sessionToken) {
  const decoded = await readSessionToken(sessionToken);
  if (!decoded?.sub) {
    return {
      status: 401,
      body: errorEnvelope(
        ERROR_CODES.UNAUTHORIZED,
        "Authentication is required.",
      ),
    };
  }

  if ((decoded.role ?? "buyer") !== "buyer") {
    return {
      status: 403,
      body: errorEnvelope(
        ERROR_CODES.UNAUTHORIZED,
        "Buyer access is required.",
      ),
    };
  }

  const sessionState = await getBuyerSessionState({ userId: decoded.sub });
  if (!sessionState.ok) {
    return {
      status: 500,
      body: errorEnvelope(sessionState.code, sessionState.message),
    };
  }

  if (!sessionState.data?.userId || !sessionState.data.isVerified) {
    return {
      status: 401,
      body: errorEnvelope(
        ERROR_CODES.UNAUTHORIZED,
        "Authentication is required.",
      ),
    };
  }

  if ((sessionState.data.role ?? "buyer") !== "buyer") {
    return {
      status: 403,
      body: errorEnvelope(
        ERROR_CODES.UNAUTHORIZED,
        "Buyer access is required.",
      ),
    };
  }

  if (
    Number(decoded.sessionVersion ?? 0)
    !== Number(sessionState.data.sessionVersion ?? 0)
  ) {
    return {
      status: 401,
      body: errorEnvelope(
        ERROR_CODES.UNAUTHORIZED,
        "Authentication is required.",
      ),
    };
  }

  return {
    status: 200,
    body: successEnvelope({
      authenticated: true,
      userId: decoded.sub,
      role: decoded.role ?? "buyer",
    }),
  };
}
