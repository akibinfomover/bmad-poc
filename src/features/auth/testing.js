import { getAuthMemoryStore } from "../../lib/auth/store.js";
import { getAuditEvents, resetAuditEvents } from "../../lib/logging/audit.js";
import { resetRateLimits } from "../../lib/auth/rate-limit.js";
import { resetSessionTokenState } from "../../lib/auth/session.js";

export function resetAuthTestState() {
  getAuthMemoryStore().reset();
  resetAuditEvents();
  resetRateLimits();
  resetSessionTokenState();
}

export function getLatestVerificationCode(userId) {
  const artifact = getAuthMemoryStore().getLatestArtifactByUser(
    userId,
    "verification",
  );
  return artifact ?? null;
}

export function getLatestRecoveryCode(userId) {
  const artifact = getAuthMemoryStore().getLatestArtifactByUser(
    userId,
    "password_reset",
  );
  if (!artifact) {
    return null;
  }
  return {
    id: artifact.id,
    code: artifact.code,
    expiresAt: artifact.expiresAt,
  };
}

export function getAuthAuditEvents() {
  return getAuditEvents();
}
