import { decode, encode } from "next-auth/jwt";

const SESSION_MAX_AGE_SECONDS = 60 * 60 * 24 * 7;
const revokedSessionTokens = new Set();

export function getSessionCookieName() {
  return process.env.NODE_ENV === "production"
    ? "__Secure-next-auth.session-token"
    : "next-auth.session-token";
}

function resolveAuthSecret() {
  if (process.env.AUTH_SECRET) {
    return process.env.AUTH_SECRET;
  }

  if (process.env.NODE_ENV === "test") {
    return "test-auth-secret";
  }

  return null;
}

export async function createSessionToken(payload) {
  const secret = resolveAuthSecret();
  if (!secret) {
    return null;
  }

  const maxAge = SESSION_MAX_AGE_SECONDS;
  return encode({
    token: payload,
    secret,
    maxAge,
    salt: getSessionCookieName(),
  });
}

export async function readSessionToken(token) {
  const secret = resolveAuthSecret();
  if (!secret || !token) {
    return null;
  }

  if (revokedSessionTokens.has(token)) {
    return null;
  }

  const decoded = await decode({
    token,
    secret,
    salt: getSessionCookieName(),
  });

  return decoded;
}

export function revokeSessionToken(token) {
  if (token) {
    revokedSessionTokens.add(token);
  }
}

export function resetSessionTokenState() {
  revokedSessionTokens.clear();
}

export function getSessionCookieOptions() {
  return {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: SESSION_MAX_AGE_SECONDS,
  };
}
