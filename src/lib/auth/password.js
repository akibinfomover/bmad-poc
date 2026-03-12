import crypto from "node:crypto";

const SCRYPT_KEYLEN = 64;

export function hashPassword(rawPassword) {
  const salt = crypto.randomBytes(16).toString("hex");
  const hash = crypto
    .scryptSync(rawPassword, salt, SCRYPT_KEYLEN)
    .toString("hex");
  return `${salt}:${hash}`;
}

export function verifyPassword(rawPassword, passwordHash) {
  const [salt, hash] = passwordHash.split(":");
  if (!salt || !hash) {
    return false;
  }

  const calculated = crypto
    .scryptSync(rawPassword, salt, SCRYPT_KEYLEN)
    .toString("hex");

  const hashBuffer = Buffer.from(hash, "hex");
  const calculatedBuffer = Buffer.from(calculated, "hex");
  if (hashBuffer.length !== calculatedBuffer.length) {
    return false;
  }

  return crypto.timingSafeEqual(hashBuffer, calculatedBuffer);
}
