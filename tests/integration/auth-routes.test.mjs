import test from "node:test";
import assert from "node:assert/strict";

import {
  handleRecoveryRequest,
  handleRecoveryReset,
  handleProtectedBuyerAccess,
  handleRegister,
  handleSignOutWithToken,
  handleSignIn,
  handleSignOut,
  handleVerify,
} from "../../src/features/auth/http.js";
import { createSessionToken } from "../../src/lib/auth/session.js";
import { resetSessionTokenState } from "../../src/lib/auth/session.js";
import {
  getAuthAuditEvents,
  getLatestRecoveryCode,
  resetAuthTestState,
} from "../../src/features/auth/testing.js";
import { getAuthMemoryStore } from "../../src/lib/auth/store.js";

test.beforeEach(() => {
  process.env.NODE_ENV = "test";
  resetAuthTestState();
});

test("register route returns envelope and 201 on success", async () => {
  const response = await handleRegister(
    {
      email: "route-buyer@example.com",
      password: "StrongPass123",
    },
    { "x-forwarded-for": "1.1.1.1" },
  );
  const payload = response.body;

  assert.equal(response.status, 201);
  assert.ok(payload.data.userId);
  assert.ok(payload.data.verificationId);
  assert.equal(payload.error, undefined);
});

test("verify route returns 400 envelope for invalid token", async () => {
  const registerResponse = await handleRegister(
    {
      email: "verify-route@example.com",
      password: "StrongPass123",
    },
    { "x-forwarded-for": "2.2.2.2" },
  );
  const registerPayload = registerResponse.body;

  const verifyResponse = await handleVerify(
    {
      userId: registerPayload.data.userId,
      code: "999999",
    },
    { "x-forwarded-for": "2.2.2.2" },
  );
  const verifyPayload = verifyResponse.body;

  assert.equal(verifyResponse.status, 400);
  assert.equal(verifyPayload.error.code, "INVALID_VERIFICATION");
  assert.equal(verifyPayload.data, undefined);
});

test("register route enforces rate limit and returns 429 envelope", async () => {
  let lastResponse = null;
  for (let i = 0; i < 6; i += 1) {
    lastResponse = await handleRegister(
      {
        email: "limit@example.com",
        password: "StrongPass123",
      },
      { "x-forwarded-for": "3.3.3.3" },
    );
  }

  const payload = lastResponse.body;
  assert.equal(lastResponse.status, 429);
  assert.equal(payload.error.code, "TOO_MANY_ATTEMPTS");
  assert.ok(payload.error.details.retryAfterSeconds > 0);
});

test("sign-in issues session token and protected endpoint accepts it", async () => {
  const registration = await handleRegister(
    {
      email: "signin@example.com",
      password: "StrongPass123",
    },
    { "x-forwarded-for": "4.4.4.4" },
  );
  await handleVerify(
    {
      userId: registration.body.data.userId,
      code: registration.body.data.verificationCode,
    },
    { "x-forwarded-for": "4.4.4.4" },
  );

  const signIn = await handleSignIn(
    {
      identifier: "signin@example.com",
      password: "StrongPass123",
    },
    { "x-forwarded-for": "4.4.4.4" },
  );

  assert.equal(signIn.status, 200);
  assert.ok(signIn.sessionToken);
  assert.equal(signIn.body.data.signedIn, true);

  const protectedAccess = await handleProtectedBuyerAccess(signIn.sessionToken);
  assert.equal(protectedAccess.status, 200);
  assert.equal(protectedAccess.body.data.authenticated, true);
  assert.equal(protectedAccess.body.data.userId, registration.body.data.userId);
});

test("sign-out invalidates session access when cookie is cleared", async () => {
  const registration = await handleRegister(
    {
      email: "signout@example.com",
      password: "StrongPass123",
    },
    { "x-forwarded-for": "5.5.5.5" },
  );
  await handleVerify(
    {
      userId: registration.body.data.userId,
      code: registration.body.data.verificationCode,
    },
    { "x-forwarded-for": "5.5.5.5" },
  );
  const signIn = await handleSignIn(
    {
      identifier: "signout@example.com",
      password: "StrongPass123",
    },
    { "x-forwarded-for": "5.5.5.5" },
  );
  assert.equal(signIn.status, 200);

  const signOut = handleSignOut();
  assert.equal(signOut.status, 200);
  assert.equal(signOut.body.data.signedOut, true);
  assert.equal(signOut.clearSession, true);

  const revoked = handleSignOutWithToken(signIn.sessionToken);
  assert.equal(revoked.status, 200);
  const protectedAfterSignOut = await handleProtectedBuyerAccess(signIn.sessionToken);
  assert.equal(protectedAfterSignOut.status, 401);
  assert.equal(protectedAfterSignOut.body.error.code, "UNAUTHORIZED");
});

test("sign-in rejects unverified buyer with 403", async () => {
  await handleRegister(
    {
      email: "unverified@example.com",
      password: "StrongPass123",
    },
    { "x-forwarded-for": "6.6.6.6" },
  );

  const signIn = await handleSignIn(
    {
      identifier: "unverified@example.com",
      password: "StrongPass123",
    },
    { "x-forwarded-for": "6.6.6.6" },
  );

  assert.equal(signIn.status, 403);
  assert.equal(signIn.body.error.code, "UNVERIFIED_ACCOUNT");
});

test("sign-in rejects invalid credentials and enforces throttle", async () => {
  const registration = await handleRegister(
    {
      email: "throttle@example.com",
      password: "StrongPass123",
    },
    { "x-forwarded-for": "7.7.7.7" },
  );
  await handleVerify(
    {
      userId: registration.body.data.userId,
      code: registration.body.data.verificationCode,
    },
    { "x-forwarded-for": "7.7.7.7" },
  );

  let last = null;
  for (let i = 0; i < 9; i += 1) {
    last = await handleSignIn(
      {
        identifier: "throttle@example.com",
        password: "WrongPass123",
      },
      { "x-forwarded-for": "7.7.7.7" },
    );
  }

  assert.equal(last.status, 429);
  assert.equal(last.body.error.code, "TOO_MANY_ATTEMPTS");
});

test("protected buyer access rejects non-buyer role token", async () => {
  const sellerToken = await createSessionToken({
    sub: "seller-id",
    role: "seller",
  });
  const response = await handleProtectedBuyerAccess(sellerToken);
  assert.equal(response.status, 403);
  assert.equal(response.body.error.code, "UNAUTHORIZED");
});

test("recovery request uses anti-enumeration envelope for known and unknown identities", async () => {
  await handleRegister(
    {
      email: "recover-known@example.com",
      password: "StrongPass123",
    },
    { "x-forwarded-for": "8.8.8.8" },
  );

  const known = await handleRecoveryRequest(
    { identifier: "recover-known@example.com" },
    { "x-forwarded-for": "8.8.8.8" },
  );
  const unknown = await handleRecoveryRequest(
    { identifier: "no-such-user@example.com" },
    { "x-forwarded-for": "8.8.8.8" },
  );

  assert.equal(known.status, 200);
  assert.equal(unknown.status, 200);
  assert.deepEqual(known.body, unknown.body);
});

test("recovery request enforces throttle envelope", async () => {
  let last = null;
  for (let i = 0; i < 8; i += 1) {
    last = await handleRecoveryRequest(
      { identifier: "recover-throttle@example.com" },
      { "x-forwarded-for": "9.9.9.9" },
    );
  }

  assert.equal(last.status, 429);
  assert.equal(last.body.error.code, "TOO_MANY_ATTEMPTS");
});

test("recovery reset enforces account-level throttle across IP rotation", async () => {
  const registration = await handleRegister(
    {
      email: "recover-ip-rotation@example.com",
      password: "StrongPass123",
    },
    { "x-forwarded-for": "13.13.13.13" },
  );
  await handleVerify(
    {
      userId: registration.body.data.userId,
      code: registration.body.data.verificationCode,
    },
    { "x-forwarded-for": "13.13.13.13" },
  );

  let last = null;
  for (let i = 0; i < 6; i += 1) {
    last = await handleRecoveryReset(
      {
        userId: registration.body.data.userId,
        code: "000000",
        newPassword: "NewStrongPass123",
      },
      { "x-forwarded-for": `13.13.13.${i + 1}` },
    );
  }

  assert.equal(last.status, 429);
  assert.equal(last.body.error.code, "TOO_MANY_ATTEMPTS");
});

test("recovery reset updates password, revokes active session, and records audit event", async () => {
  const registration = await handleRegister(
    {
      email: "recover-reset@example.com",
      password: "StrongPass123",
    },
    { "x-forwarded-for": "10.10.10.10" },
  );
  await handleVerify(
    {
      userId: registration.body.data.userId,
      code: registration.body.data.verificationCode,
    },
    { "x-forwarded-for": "10.10.10.10" },
  );

  const signIn = await handleSignIn(
    {
      identifier: "recover-reset@example.com",
      password: "StrongPass123",
    },
    { "x-forwarded-for": "10.10.10.10" },
  );
  assert.equal(signIn.status, 200);

  const request = await handleRecoveryRequest(
    { identifier: "recover-reset@example.com" },
    { "x-forwarded-for": "10.10.10.10" },
  );
  assert.equal(request.status, 200);

  const recovery = getLatestRecoveryCode(registration.body.data.userId);
  assert.ok(recovery?.code);

  const reset = await handleRecoveryReset(
    {
      userId: registration.body.data.userId,
      code: recovery.code,
      newPassword: "NewStrongPass123",
    },
    { "x-forwarded-for": "10.10.10.10" },
  );
  assert.equal(reset.status, 200);

  const oldSignIn = await handleSignIn(
    {
      identifier: "recover-reset@example.com",
      password: "StrongPass123",
    },
    { "x-forwarded-for": "10.10.10.10" },
  );
  assert.equal(oldSignIn.status, 401);
  assert.equal(oldSignIn.body.error.code, "INVALID_CREDENTIALS");

  const newSignIn = await handleSignIn(
    {
      identifier: "recover-reset@example.com",
      password: "NewStrongPass123",
    },
    { "x-forwarded-for": "10.10.10.10" },
  );
  assert.equal(newSignIn.status, 200);

  const protectedAfterReset = await handleProtectedBuyerAccess(signIn.sessionToken);
  assert.equal(protectedAfterReset.status, 401);
  assert.equal(protectedAfterReset.body.error.code, "UNAUTHORIZED");

  resetSessionTokenState();
  const protectedAfterProcessReset = await handleProtectedBuyerAccess(signIn.sessionToken);
  assert.equal(protectedAfterProcessReset.status, 401);
  assert.equal(protectedAfterProcessReset.body.error.code, "UNAUTHORIZED");

  const events = getAuthAuditEvents().filter(
    (event) => event.eventName === "user.account.recovered",
  );
  assert.equal(events.length, 1);
  assert.equal(events[0].entityId, registration.body.data.userId);
});

test("recovery request returns configuration error when datastore is unavailable", async () => {
  process.env.NODE_ENV = "development";
  delete process.env.DATABASE_URL;

  const response = await handleRecoveryRequest(
    { identifier: "recover-config@example.com" },
    { "x-forwarded-for": "14.14.14.14" },
  );

  assert.equal(response.status, 500);
  assert.equal(response.body.error.code, "CONFIGURATION_ERROR");
});

test("recovery reset rejects replay and invalid artifacts", async () => {
  const registration = await handleRegister(
    {
      email: "recover-replay@example.com",
      password: "StrongPass123",
    },
    { "x-forwarded-for": "11.11.11.11" },
  );
  await handleVerify(
    {
      userId: registration.body.data.userId,
      code: registration.body.data.verificationCode,
    },
    { "x-forwarded-for": "11.11.11.11" },
  );

  await handleRecoveryRequest(
    { identifier: "recover-replay@example.com" },
    { "x-forwarded-for": "11.11.11.11" },
  );
  const recovery = getLatestRecoveryCode(registration.body.data.userId);

  const first = await handleRecoveryReset(
    {
      userId: registration.body.data.userId,
      code: recovery.code,
      newPassword: "NewStrongPass123",
    },
    { "x-forwarded-for": "11.11.11.11" },
  );
  assert.equal(first.status, 200);

  const replay = await handleRecoveryReset(
    {
      userId: registration.body.data.userId,
      code: recovery.code,
      newPassword: "AnotherPass123",
    },
    { "x-forwarded-for": "11.11.11.11" },
  );
  assert.equal(replay.status, 409);
  assert.equal(replay.body.error.code, "REPLAYED_VERIFICATION");

  const invalid = await handleRecoveryReset(
    {
      userId: registration.body.data.userId,
      code: "000000",
      newPassword: "AnotherPass123",
    },
    { "x-forwarded-for": "11.11.11.11" },
  );
  assert.equal(invalid.status, 400);
  assert.equal(invalid.body.error.code, "INVALID_VERIFICATION");
});

test("recovery reset rejects expired artifact", async () => {
  const registration = await handleRegister(
    {
      email: "recover-expired@example.com",
      password: "StrongPass123",
    },
    { "x-forwarded-for": "12.12.12.12" },
  );
  await handleVerify(
    {
      userId: registration.body.data.userId,
      code: registration.body.data.verificationCode,
    },
    { "x-forwarded-for": "12.12.12.12" },
  );

  await handleRecoveryRequest(
    { identifier: "recover-expired@example.com" },
    { "x-forwarded-for": "12.12.12.12" },
  );
  const recovery = getLatestRecoveryCode(registration.body.data.userId);
  const store = getAuthMemoryStore();
  store.artifacts.set(recovery.id, {
    ...store.artifacts.get(recovery.id),
    expiresAt: new Date(Date.now() - 60 * 1000),
  });

  const expired = await handleRecoveryReset(
    {
      userId: registration.body.data.userId,
      code: recovery.code,
      newPassword: "NewStrongPass123",
    },
    { "x-forwarded-for": "12.12.12.12" },
  );

  assert.equal(expired.status, 410);
  assert.equal(expired.body.error.code, "EXPIRED_VERIFICATION");
});
