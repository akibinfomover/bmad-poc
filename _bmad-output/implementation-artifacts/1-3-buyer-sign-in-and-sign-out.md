# Story 1.3: Buyer Sign In and Sign Out

Status: done

<!-- Note: Validation is optional. Run validate-create-story for quality check before dev-story. -->

## Story

As a buyer,
I want to securely sign in and sign out,
so that only I can access my account and orders.

## Acceptance Criteria

1. Given a registered buyer with valid credentials, when the buyer signs in, then a secure session is established using Auth.js.
2. Given an active signed-in buyer session, when the buyer signs out, then the session is invalidated.
3. Given a signed-out user, when they request protected buyer pages or APIs, then access is denied until they sign in again.
4. Given invalid credentials or unverified account state, when sign-in is attempted, then authentication is rejected with standardized error responses and no session issuance.

## Tasks / Subtasks

- [x] Implement buyer sign-in endpoint using existing Auth.js credentials flow (AC: 1,4)
  - [x] Add/complete sign-in API route handler under `src/app/api/**/route.*` that delegates to Auth.js sign-in.
  - [x] Ensure successful sign-in returns/sets secure session state without leaking sensitive credential details.
  - [x] Ensure invalid credentials and unverified-account attempts fail deterministically with standardized error mapping.
- [x] Implement buyer sign-out endpoint and session invalidation (AC: 2)
  - [x] Add/complete sign-out route/action using Auth.js sign-out semantics.
  - [x] Verify session token/cookie is removed or invalidated after sign-out.
- [x] Implement protected-route/session guard behavior (AC: 3)
  - [x] Add buyer-protected route guard utility for storefront account/order surfaces.
  - [x] Ensure protected API handlers reject requests without valid buyer session.
  - [x] Return standardized envelope for unauthorized access (`error.code` pattern).
- [x] Harden auth flow for rate limiting and abuse prevention (AC: 1,4)
  - [x] Reuse current auth rate-limiter strategy for sign-in attempts per identity/IP.
  - [x] Ensure lockout/too-many-attempts responses are explicit and non-sensitive.
- [x] Add tests and quality gates for sign-in/sign-out lifecycle (AC: 1,2,3,4)
  - [x] Integration tests for valid sign-in creating a session.
  - [x] Integration tests for sign-out invalidating session and blocking subsequent protected access.
  - [x] Negative tests for invalid credentials, unverified account, and throttled sign-in attempts.
  - [x] Contract tests for success/error envelope consistency on auth endpoints.
  - [x] Run `npm run test`, `npm run lint`, and `npm run typecheck`.

### Review Follow-ups (AI)

- [x] [AI-Review][High] Align sign-in credential authorization with shared Auth.js credential authorization path to avoid auth drift (`src/lib/auth/authorize.js`, `src/lib/auth/config.js`, `src/features/auth/http.js`).
- [x] [AI-Review][High] Enforce buyer-role check in protected access guard instead of accepting any token subject (`src/features/auth/http.js`).
- [x] [AI-Review][High] Add broader protection surface for buyer account paths via middleware route matching (`src/middleware.ts`).
- [x] [AI-Review][Medium] Verify sign-out invalidates previously issued token (revocation path + regression test) rather than testing only empty-token denial (`src/lib/auth/session.js`, `tests/integration/auth-routes.test.mjs`).
- [x] [AI-Review][Medium] Reduce auth flow drift by sharing a single authorization function between NextAuth provider and HTTP sign-in handler (`src/lib/auth/authorize.js`, `src/lib/auth/config.js`).

## Dev Notes

### Story Foundation

- Source story definition: Epic 1 Story 1.3.
- Primary business objective: establish trusted buyer session lifecycle after Story 1.2 registration/verification.
- Scope is limited to buyer sign-in/sign-out and access control enforcement for authenticated surfaces.
- Explicitly out of scope: account recovery (Story 1.4), profile/shipping management (Story 1.5), seller/admin auth variants.

### Technical Requirements

- Use existing stack and conventions already established in Story 1.2:
  - Next.js App Router route handlers
  - Auth.js (`next-auth`) credentials provider
  - Prisma-backed auth persistence in non-test paths
  - Standardized API envelopes
- Security/NFRs directly in scope:
  - NFR5: protect auth/session data in transit and at rest
  - NFR6: RBAC separation (buyer path only)
  - NFR9: least-privilege access to sensitive account/order routes
- Ensure session creation and invalidation align with Auth.js best practices and secure cookie defaults.

### Architecture Compliance

- Keep auth/session orchestration in shared auth and feature modules; avoid embedding auth logic inside UI components.
- Preserve API envelope consistency:
  - Success: `{ data: ... }`
  - Error: `{ error: { code, message, details? } }`
- Keep route/file organization aligned with architecture conventions:
  - `src/app/api/auth/...`
  - shared auth utilities in `src/lib/auth/`
  - feature-level orchestration in `src/features/auth/`

### Library and Framework Requirements

- Auth.js (`next-auth`) credentials provider and session strategy.
- Prisma client for persistence reads in non-test runtime.
- Existing rate-limiting utility for auth abuse prevention.
- Latest technical references to apply while implementing:
  - Auth.js + Next.js integration docs
  - NextAuth client/session handling docs (`signIn`, `signOut`, protected routes)

### File Structure Requirements

Expected touched areas (indicative):

- `src/app/api/auth/[...nextauth]/route.ts`
- `src/app/api/auth/*signin*/route.*` and/or auth-action handlers
- `src/app/api/auth/*signout*/route.*` and/or auth-action handlers
- `src/features/auth/*`
- `src/lib/auth/*`
- `src/lib/errors/*`
- buyer-protected route/api guard files (if introduced)
- `tests/integration/*auth*`
- `tests/contracts/*auth*` (if project uses contract folder)

### Testing Requirements

Minimum test matrix:

- Happy path:
  - valid buyer credentials create an authenticated session
  - authenticated buyer can hit protected endpoint before sign-out
  - sign-out invalidates session
- Failure path:
  - invalid credentials rejected (no session)
  - unverified account rejected (no session)
  - throttled sign-in attempt returns explicit rate-limit error envelope
  - post-sign-out protected endpoint access rejected
- Consistency checks:
  - auth route responses follow platform error/success envelope contract
  - no sensitive credential/session internals exposed in error payloads

### Previous Story Intelligence

From Story 1.2 (completed):

- Auth registration and verification are already implemented with Prisma-backed runtime persistence for non-test paths.
- Auth.js route wiring and credentials configuration exist and should be extended, not rewritten.
- Current implementation includes:
  - reusable auth HTTP handlers (`src/features/auth/http.js`)
  - reusable auth rate limiter (`src/lib/auth/rate-limit.js`)
  - standardized error code/envelope utilities (`src/lib/errors/*`)
- Maintain the established anti-abuse and validation patterns; do not introduce parallel auth flow abstractions.

### Project Structure Notes

- Continue building within the existing `src/` baseline and Story 1.2 auth module structure.
- Prefer extending existing modules over introducing duplicate service layers.
- Keep sign-in/sign-out implementation cohesive with upcoming Story 1.4 recovery flow.

### References

- [epics.md](/Users/akibshaikh/project/stone/_bmad-output/planning-artifacts/epics.md#L207)
- [prd.md](/Users/akibshaikh/project/stone/_bmad-output/planning-artifacts/prd.md#L251)
- [architecture.md](/Users/akibshaikh/project/stone/_bmad-output/planning-artifacts/architecture.md#L131)
- [architecture.md](/Users/akibshaikh/project/stone/_bmad-output/planning-artifacts/architecture.md#L154)
- [architecture.md](/Users/akibshaikh/project/stone/_bmad-output/planning-artifacts/architecture.md#L216)
- [1-2-buyer-registration-with-verified-contact.md](/Users/akibshaikh/project/stone/_bmad-output/implementation-artifacts/1-2-buyer-registration-with-verified-contact.md)
- [Auth.js Docs](https://authjs.dev/getting-started)
- [NextAuth.js Configuration](https://next-auth.js.org/configuration/options)
- [NextAuth.js Client API (`signIn`/`signOut`)](https://next-auth.js.org/getting-started/client)
- [Next.js Route Handlers](https://nextjs.org/docs/app/building-your-application/routing/route-handlers)

## Dev Agent Record

### Agent Model Used

GPT-5 Codex

### Debug Log References

- Story targeted from explicit user input: `1-3-buyer-sign-in-and-sign-out`
- Context extraction from epics/prd/architecture and completed Story 1.2
- Repository git history unavailable in current working directory (`not a git repository`)
- `npm run test`
- `npm run lint`
- `npm run typecheck`
- Story implementation and sprint tracking update (`ready-for-dev` -> `in-progress` -> `review`)

### Completion Notes List

- Implemented sign-in/sign-out flows with Auth.js JWT session token creation/clearing and secure cookie options.
- Added buyer protected-access guard path and unauthorized envelope behavior for missing/invalid session token.
- Added sign-in throttling and explicit auth error mapping for invalid credentials and unverified accounts.
- Refactored credential verification into reusable service function consumed by both HTTP handlers and NextAuth credentials provider.
- Added route handlers for `sign-in`, `sign-out`, and protected buyer API checks.
- Added integration tests covering sign-in success, sign-out invalidation behavior, protected-route enforcement, unverified rejection, and throttle lockouts.
- Added middleware-level buyer account protection for `/account/*` and `/api/account/*` paths.
- Added session-token revocation support and tests to validate post-sign-out token invalidation behavior.
- Validation suite passing: tests, lint, typecheck.
- Story status set to `in-progress` per explicit instruction.

### File List

- src/app/api/account/protected/route.js
- src/app/api/auth/sign-in/route.js
- src/app/api/auth/sign-out/route.js
- src/features/auth/http.js
- src/features/auth/service.js
- src/lib/auth/authorize.js
- src/lib/auth/config.js
- src/lib/auth/session.js
- src/lib/errors/codes.js
- src/lib/validations/auth.js
- src/middleware.ts
- tests/integration/auth-routes.test.mjs
- _bmad-output/implementation-artifacts/1-3-buyer-sign-in-and-sign-out.md

## Change Log

- 2026-03-12: Implemented Story 1.3 buyer sign-in/sign-out, session guard enforcement, and auth lifecycle tests; set status to `review`.
- 2026-03-12: Addressed code-review findings (Auth.js flow alignment, buyer-role guard hardening, middleware protection, and sign-out token invalidation test); status kept `in-progress` by request.
- 2026-03-12: Story accepted as complete; status updated to `done`.
