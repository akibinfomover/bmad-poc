# Story 1.4: Buyer Account Recovery

Status: done

<!-- Note: Validation is optional. Run validate-create-story for quality check before dev-story. -->

## Story

As a buyer,
I want to recover my account access when I forget credentials,
so that I can continue purchases without support dependency.

## Acceptance Criteria

1. Given a buyer requests account recovery, when the buyer completes the reset flow, then credentials are updated securely.
2. Given a used or expired reset artifact, when a reset attempt is made, then reset is rejected and the artifact cannot be reused.
3. Given repeated recovery or reset abuse attempts, when request thresholds are exceeded, then the API returns a throttled standardized error envelope.
4. Given successful password reset, when the buyer tries old credentials, then authentication fails and only the new password works.
5. Given successful password reset, when prior active session tokens are presented to protected buyer APIs, then access is denied and re-authentication is required.

## Tasks / Subtasks

- [x] Implement recovery request endpoint using existing auth modules and envelope patterns (AC: 1,3)
  - [x] Add `POST /api/auth/recovery/request` route handler in `src/app/api/auth/recovery/request/route.js`.
  - [x] Extend `src/lib/validations/auth.js` with a request validator for recovery identifier input (email or phone).
  - [x] Add rate limiting keyed by identifier + IP reusing `src/lib/auth/rate-limit.js`.
  - [x] Avoid account enumeration in response body (same success envelope for existing/non-existing identities).
- [x] Implement recovery reset endpoint with single-use artifact semantics (AC: 1,2,4)
  - [x] Add `POST /api/auth/recovery/reset` route handler in `src/app/api/auth/recovery/reset/route.js`.
  - [x] Extend auth service layer in `src/features/auth/service.js` with recovery artifact issuance and password-reset execution.
  - [x] Hash and compare reset codes using existing verification hashing utility (`src/lib/auth/verification.js`), never store plaintext codes.
  - [x] Mark reset artifact `usedAt` on success and reject replay/expired/reset-invalid attempts with standardized error mapping.
- [x] Extend auth persistence for reset artifact type without regressing verification flow (AC: 1,2)
  - [x] Add artifact typing support (`verification` vs `password_reset`) in Prisma and memory store paths.
  - [x] Update `prisma/schema.prisma` and create migration to support filtering artifacts by purpose.
  - [x] Update `src/lib/auth/store.js` so test-mode artifact lookup supports selecting latest by user + artifact type.
- [x] Revoke active sessions on password reset completion (AC: 5)
  - [x] Extend `src/lib/auth/session.js` to support user-level token invalidation in addition to token-level revocation.
  - [x] Trigger user session invalidation from recovery reset completion path.
  - [x] Preserve sign-in/sign-out behavior from Story 1.3 while adding this revocation path.
- [x] Add auditability and regression-safe tests (AC: 1,2,3,4,5)
  - [x] Emit an audit event for password reset completion in `src/lib/logging/audit.js` usage path.
  - [x] Add integration tests in `tests/integration/auth-routes.test.mjs` (or split into recovery-focused test file) for request, reset, replay, expiry, throttling, old-password rejection, and session invalidation.
  - [x] Ensure all new endpoints maintain standard envelopes from `src/lib/errors/envelope.js`.
  - [x] Run `npm run test`, `npm run lint`, and `npm run typecheck`.

### Review Follow-ups (AI)

- [x] [AI-Review][High] Enforce revoked/recovered session rejection in middleware-protected account pages by validating tokens through shared session revocation logic instead of `getToken` alone (`src/middleware.ts:14`).
- [x] [AI-Review][High] Replace in-memory user-session revocation map with a persistent/shared revocation strategy so password reset invalidation survives process restarts and multi-instance deployments (`src/lib/auth/session.js:5`, `src/lib/auth/session.js:82`).
- [x] [AI-Review][Medium] Handle non-test datastore misconfiguration/outage in recovery request path explicitly; current implementation returns a success-dispatch message when no datastore exists, causing false-positive recovery acknowledgements (`src/features/auth/service.js:426`).
- [x] [AI-Review][Medium] Strengthen reset anti-bruteforce controls beyond `userId+IP` throttling (account-scoped lockout and/or stricter token semantics), since current limiter can be bypassed via IP rotation (`src/features/auth/http.js:257`).

## Dev Notes

### Story Foundation

- Source story definition: Epic 1 Story 1.4.
- Business objective: restore buyer access self-serve, reducing support dependency and trust friction.
- Scope: recovery request and reset APIs + token/session invalidation mechanics for buyer auth.
- Out of scope: profile/default shipping management (Story 1.5), seller/admin recovery variants.

### Technical Requirements

- Reuse existing auth stack and conventions already in place:
  - Next.js App Router route handlers under `src/app/api/auth/*`
  - Shared auth orchestration in `src/features/auth/http.js` and `src/features/auth/service.js`
  - Validation in `src/lib/validations/auth.js`
  - Error codes/envelopes in `src/lib/errors/*`
  - Rate limiter in `src/lib/auth/rate-limit.js`
- FR/NFR alignment in scope:
  - FR3 account recovery flow
  - NFR5 secure auth handling
  - NFR6 role-safe access boundaries
  - NFR9 least-privilege access to sensitive account operations
- Never expose whether an account exists via request endpoint response body.

### Architecture Compliance

- Keep API responses standardized:
  - Success: `{ data: ... }`
  - Error: `{ error: { code, message, details? } }`
- Keep auth business logic in feature/lib layers; route handlers stay thin.
- Follow existing path conventions:
  - API route files in `src/app/api/**/route.js`
  - Shared auth logic in `src/features/auth/*` and `src/lib/auth/*`
  - Tests in `tests/integration/*`

### Library and Framework Requirements

- Continue with Auth.js + Next.js route handler integration style already used in Story 1.3.
- Use current password hashing utility (`src/lib/auth/password.js`) for credential updates.
- Reuse verification utility hashing/expiry primitives where safe (`src/lib/auth/verification.js`) instead of introducing parallel token cryptography logic.
- Keep Prisma schema and migration workflow consistent with project baseline (`prisma/schema.prisma` + Prisma Migrate).

### File Structure Requirements

Expected touched areas (indicative):

- `src/app/api/auth/recovery/request/route.js`
- `src/app/api/auth/recovery/reset/route.js`
- `src/features/auth/http.js`
- `src/features/auth/service.js`
- `src/lib/validations/auth.js`
- `src/lib/auth/store.js`
- `src/lib/auth/session.js`
- `src/lib/auth/verification.js` (only if utility extension is needed)
- `src/lib/errors/codes.js` (if new recovery-specific codes are added)
- `prisma/schema.prisma`
- `prisma/migrations/*`
- `tests/integration/auth-routes.test.mjs` and/or `tests/integration/account-recovery.test.mjs`

### Testing Requirements

Minimum test matrix:

- Recovery request:
  - valid known identifier returns success envelope
  - unknown identifier returns same success envelope shape/message (anti-enumeration)
  - rate-limit behavior returns 429 envelope with retry metadata
- Recovery reset:
  - valid artifact + new password updates password hash
  - replay attempt after successful reset fails
  - expired artifact fails
  - invalid artifact fails
- Auth regression:
  - old password rejected after reset
  - new password accepted after reset
  - pre-reset session token no longer authorizes protected buyer access
  - existing sign-in/sign-out tests from Story 1.3 continue to pass

### Previous Story Intelligence

From Story 1.3 (completed):

- Existing authentication lifecycle is implemented and tested with:
  - `handleSignIn`, `handleSignOutWithToken`, `handleProtectedBuyerAccess` in `src/features/auth/http.js`
  - session token issuance/read/revocation in `src/lib/auth/session.js`
  - sign-in/sign-out route handlers in `src/app/api/auth/sign-in/route.js` and `src/app/api/auth/sign-out/route.js`
  - middleware protection for `/account/*` and `/api/account/*` in `src/middleware.ts`
- Reuse this path instead of introducing a parallel recovery-only auth subsystem.
- Keep error semantics and role checks consistent with existing `UNAUTHORIZED`, `INVALID_CREDENTIALS`, `TOO_MANY_ATTEMPTS`, and `UNVERIFIED_ACCOUNT` behavior.

### Project Structure Notes

- No `project-context.md` was found in repository scan; rely on planning + implemented story context.
- Current repo has no `.git` metadata in workspace root, so git-intelligence requirements are unavailable for this story context.
- Continue extending current JavaScript route/module style (`.js`) where already established in auth flows.

### References

- [epics.md](/Users/akibshaikh/project/stone/_bmad-output/planning-artifacts/epics.md)
- [prd.md](/Users/akibshaikh/project/stone/_bmad-output/planning-artifacts/prd.md)
- [architecture.md](/Users/akibshaikh/project/stone/_bmad-output/planning-artifacts/architecture.md)
- [1-3-buyer-sign-in-and-sign-out.md](/Users/akibshaikh/project/stone/_bmad-output/implementation-artifacts/1-3-buyer-sign-in-and-sign-out.md)
- [schema.prisma](/Users/akibshaikh/project/stone/prisma/schema.prisma)
- [Auth.js Docs](https://authjs.dev/getting-started)
- [Next.js Route Handlers](https://nextjs.org/docs/app/building-your-application/routing/route-handlers)

## Dev Agent Record

### Agent Model Used

GPT-5 Codex

### Debug Log References

- Story targeted from explicit user input: `1-4-buyer-account-recovery`
- Context loaded from sprint status + Epic/PRD/Architecture artifacts + prior Story 1.3
- Git intelligence unavailable (`not a git repository` in workspace root)
- Red phase: `npm test -- tests/integration/auth-routes.test.mjs` (failed before implementation due missing recovery exports)
- Green/verification: `npm test -- tests/integration/auth-routes.test.mjs`
- Regression gates: `npm run test`
- Lint gate: `npm run lint`
- Typecheck gate: `npm run typecheck`

### Completion Notes List

- Created comprehensive implementation-ready story context focused on secure account recovery and anti-regression guardrails.
- Included explicit file-level guidance for route handlers, service layer, persistence adjustments, and test coverage.
- Defined acceptance criteria additions for throttling, password replacement verification, and session invalidation consistency.
- Implemented `POST /api/auth/recovery/request` and `POST /api/auth/recovery/reset` with standardized response envelopes and rate limits.
- Added recovery request/reset validation, anti-enumeration behavior, single-use recovery artifacts, expiry/replay safeguards, and password update flow.
- Added user-level session revocation versioning to invalidate pre-reset tokens while allowing fresh sign-ins.
- Added recovery audit event (`user.account.recovered`) and expanded integration test coverage for request/reset, throttle, replay, expiry, old/new password behavior, and token invalidation.
- Added Prisma schema + migration support for artifact typing (`verification`, `password_reset`).
- Addressed review finding: middleware now validates `/account/*` access by calling the protected API path, ensuring recovered/revoked sessions are rejected consistently.
- Addressed review finding: replaced process-local recovery revocation map with persistent `session_version` strategy on `users`, incremented on password reset and validated on protected access.
- Addressed review finding: recovery request now returns explicit `CONFIGURATION_ERROR` when non-test datastore is unavailable.
- Addressed review finding: added account-level reset rate limiting in addition to IP-scoped throttling.
- Added regression tests for config-error handling, account-level reset throttling across IP rotation, and session-version invalidation surviving in-memory token-state reset.

### File List

- _bmad-output/implementation-artifacts/1-4-buyer-account-recovery.md
- _bmad-output/implementation-artifacts/sprint-status.yaml
- prisma/migrations/20260312193000_story_1_4_account_recovery_artifact_type/migration.sql
- prisma/migrations/20260312203000_story_1_4_session_version_persistence/migration.sql
- prisma/schema.prisma
- src/app/api/auth/recovery/request/route.js
- src/app/api/auth/recovery/reset/route.js
- src/features/auth/http.js
- src/features/auth/service.js
- src/features/auth/testing.js
- src/lib/auth/session.js
- src/lib/auth/store.js
- src/lib/validations/auth.js
- src/middleware.ts
- tests/integration/auth-routes.test.mjs

## Change Log

- 2026-03-12: Implemented Story 1.4 account recovery request/reset flow with anti-enumeration, artifact typing, session invalidation, audit logging, and integration test coverage; status set to `review`.
- 2026-03-12: Senior code review requested changes; added AI review follow-up items for session revocation enforcement, revocation persistence, recovery reliability signaling, and brute-force hardening; status set to `in-progress`.
- 2026-03-12: Implemented all AI review follow-ups (middleware enforcement, persistent session versioning, config-error handling, stronger reset throttling) and returned status to `review`.

## Senior Developer Review (AI)

### Reviewer

GPT-5 Codex

### Date

2026-03-12

### Outcome

Approved

### Summary

All previously raised High/Medium findings were addressed and verified with regression tests. Story is ready for final review.

### Findings

- [x] [High] Middleware auth checks bypass recovery/session revocation logic for `/account/*`.
  Resolution: middleware now validates account pages via `/api/account/protected`, which enforces shared revocation and session-version checks (`src/middleware.ts`, `src/features/auth/http.js`).
- [x] [High] User-session revocation is process-local memory only.
  Resolution: introduced persistent `session_version` on `users`, incremented on recovery reset and validated for protected access (`prisma/schema.prisma`, `src/features/auth/service.js`, `src/features/auth/http.js`).
- [x] [Medium] Recovery request reports success-dispatch despite missing datastore.
  Resolution: `requestBuyerAccountRecovery` now returns `CONFIGURATION_ERROR` when datastore is unavailable in non-test mode; HTTP maps it to `500` (`src/features/auth/service.js`, `src/features/auth/http.js`).
- [x] [Medium] Reset throttle is insufficiently resilient to distributed guessing.
  Resolution: added account-scoped rate limiter in addition to `userId+IP` limiter (`src/features/auth/http.js`).

### Acceptance Criteria Coverage

- AC1: Implemented.
- AC2: Implemented.
- AC3: Implemented.
- AC4: Implemented.
- AC5: Implemented.
