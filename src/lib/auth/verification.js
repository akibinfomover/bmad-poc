import crypto from "node:crypto";

const OTP_EXPIRY_MINUTES = 10;

export function generateVerificationCode() {
  return `${crypto.randomInt(100000, 1000000)}`;
}

export function hashVerificationCode(code) {
  return crypto.createHash("sha256").update(code).digest("hex");
}

export function buildVerificationExpiry(now = new Date()) {
  return new Date(now.getTime() + OTP_EXPIRY_MINUTES * 60 * 1000);
}

export function isVerificationExpired(expiresAt, now = new Date()) {
  return expiresAt.getTime() <= now.getTime();
}
