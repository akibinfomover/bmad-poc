import test from "node:test";
import assert from "node:assert/strict";

import { registerBuyer, verifyBuyerRegistration } from "../../src/features/auth/service.js";
import { ERROR_CODES } from "../../src/lib/errors/codes.js";
import { getAuthMemoryStore } from "../../src/lib/auth/store.js";
import {
  getAuthAuditEvents,
  getLatestVerificationCode,
  resetAuthTestState,
} from "../../src/features/auth/testing.js";

test.beforeEach(() => {
  process.env.NODE_ENV = "test";
  resetAuthTestState();
});

test("registration + verification activates buyer and emits audit event", async () => {
  const registration = await registerBuyer({
    email: "buyer@example.com",
    password: "StrongPass123",
  });

  assert.equal(registration.ok, true);
  assert.ok(registration.data.userId);
  assert.ok(registration.data.verificationCode);

  const verification = await verifyBuyerRegistration({
    userId: registration.data.userId,
    code: registration.data.verificationCode,
  });

  assert.equal(verification.ok, true);
  assert.equal(verification.data.accountStatus, "active");
  assert.equal(verification.data.eventName, "user.account.created");

  const auditEvents = getAuthAuditEvents();
  assert.equal(auditEvents.length, 1);
  assert.equal(auditEvents[0].eventName, "user.account.created");
  assert.equal(auditEvents[0].entityId, registration.data.userId);
});

test("duplicate verified identity is blocked", async () => {
  const first = await registerBuyer({
    email: "repeat@example.com",
    password: "StrongPass123",
  });
  await verifyBuyerRegistration({
    userId: first.data.userId,
    code: first.data.verificationCode,
  });

  const duplicate = await registerBuyer({
    email: "repeat@example.com",
    password: "AnotherStrongPass123",
  });

  assert.equal(duplicate.ok, false);
  assert.equal(duplicate.code, ERROR_CODES.DUPLICATE_IDENTITY);
});

test("expired verification code is rejected", async () => {
  const registration = await registerBuyer({
    phone: "+919876543210",
    password: "StrongPass123",
  });

  const store = getAuthMemoryStore();
  const artifact = getLatestVerificationCode(registration.data.userId);
  store.artifacts.set(artifact.id, {
    ...artifact,
    expiresAt: new Date(Date.now() - 60 * 1000),
  });

  const verification = await verifyBuyerRegistration({
    userId: registration.data.userId,
    code: registration.data.verificationCode,
  });

  assert.equal(verification.ok, false);
  assert.equal(verification.code, ERROR_CODES.EXPIRED_VERIFICATION);
});

test("replayed verification code is rejected", async () => {
  const registration = await registerBuyer({
    email: "replay@example.com",
    password: "StrongPass123",
  });

  const once = await verifyBuyerRegistration({
    userId: registration.data.userId,
    code: registration.data.verificationCode,
  });
  assert.equal(once.ok, true);

  const replay = await verifyBuyerRegistration({
    userId: registration.data.userId,
    code: registration.data.verificationCode,
  });

  assert.equal(replay.ok, false);
  assert.equal(replay.code, ERROR_CODES.REPLAYED_VERIFICATION);
});

test("invalid verification code is rejected", async () => {
  const registration = await registerBuyer({
    email: "invalid-code@example.com",
    password: "StrongPass123",
  });

  const verification = await verifyBuyerRegistration({
    userId: registration.data.userId,
    code: "000000",
  });

  assert.equal(verification.ok, false);
  assert.equal(verification.code, ERROR_CODES.INVALID_VERIFICATION);
});
