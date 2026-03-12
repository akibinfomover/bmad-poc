import test from "node:test";
import assert from "node:assert/strict";

import {
  buildVerificationExpiry,
  generateVerificationCode,
  hashVerificationCode,
  isVerificationExpired,
} from "../../src/lib/auth/verification.js";

test("generateVerificationCode returns 6-digit numeric code", () => {
  const code = generateVerificationCode();
  assert.match(code, /^\d{6}$/);
});

test("hashVerificationCode is deterministic for same input", () => {
  const a = hashVerificationCode("123456");
  const b = hashVerificationCode("123456");
  const c = hashVerificationCode("654321");

  assert.equal(a, b);
  assert.notEqual(a, c);
});

test("buildVerificationExpiry and isVerificationExpired work together", () => {
  const now = new Date("2026-03-12T10:00:00.000Z");
  const expiry = buildVerificationExpiry(now);

  assert.equal(expiry.toISOString(), "2026-03-12T10:10:00.000Z");
  assert.equal(isVerificationExpired(expiry, new Date("2026-03-12T10:09:59.000Z")), false);
  assert.equal(isVerificationExpired(expiry, new Date("2026-03-12T10:10:00.000Z")), true);
});
