# Story 1.2: Buyer Registration with Verified Contact

Status: done

<!-- Note: Validation is optional. Run validate-create-story for quality check before dev-story. -->

## Story

As a buyer,
I want to create an account with verified email or phone,
so that my identity is validated before I transact.

## Acceptance Criteria

1. Given a new buyer submits registration details, when the buyer completes verification, then an active buyer account is created.
2. Given account creation succeeds, when the registration flow completes, then an auditable event is recorded for account creation.
3. Given a registration identity that is already verified and active, when registration is retried, then duplicate account creation is blocked with standardized error response.
4. Given verification artifacts (token/OTP), when they are expired, invalid, or reused, then activation is denied and safe recovery guidance is returned.

## Tasks / Subtasks

- [x] Implement buyer registration API and schema validation (AC: 1,3)
  - [x] Add registration input schema in `src/lib/validations/` for email/phone, password (if credentials mode), and buyer role defaults.
  - [x] Add/extend route handler under `src/app/api/**/route.ts` for registration request intake.
  - [x] Return standardized response envelope for both success and validation failures.
- [x] Implement verification artifact lifecycle (AC: 1,4)
  - [x] Create verification artifact generation + persistence model (OTP/token, expiry, one-time use marker).
  - [x] Implement verification confirm endpoint that atomically validates artifact and activates buyer account.
  - [x] Enforce single-use and expiry checks before activation.
- [x] Wire Auth.js + Prisma adapter for post-verification login readiness (AC: 1)
  - [x] Keep Auth.js route in `src/app/api/auth/[...nextauth]/route.ts` aligned to architecture pattern.
  - [x] Ensure unverified accounts are blocked from normal authenticated session establishment.
  - [x] Keep role boundary as buyer-only for this story.
- [x] Add auditable account creation event emission (AC: 2)
  - [x] Emit `user.account.created` (or project-approved equivalent) after successful verification activation.
  - [x] Include `eventId`, `eventName`, `occurredAt`, `entityId`, `actorType`, `actorId`, and safe metadata.
  - [x] Write via shared audit/logger utility under `src/lib/logging/`.
- [x] Add Prisma schema + migration with architecture naming standards (AC: 1,3,4)
  - [x] Use `snake_case` columns and explicit FK fields in Prisma mappings.
  - [x] Add unique constraints on verified identity keys to prevent duplicates.
  - [x] Validate migration locally before story completion.
- [x] Add tests and quality gates (AC: 1,2,3,4)
  - [x] Unit tests: verification artifact generation, expiry, replay rejection.
  - [x] Integration tests: registration -> verification -> activation -> audit event.
  - [x] Negative integration tests: duplicate identity, invalid token/OTP, expired token/OTP, reused token/OTP.
  - [x] Run `npm run lint`, `npm run typecheck`, and test command used by repo standard.

### Review Follow-ups (AI)

- [x] [AI-Review][High] Replace runtime in-memory registration/verification persistence with Prisma-backed persistence in non-test execution paths (`src/features/auth/service.js`).
- [x] [AI-Review][High] Persist account-creation audit events in durable storage (`audit_events`) via Prisma transaction path (`src/features/auth/service.js`).
- [x] [AI-Review][High] Remove static fallback secret for Auth.js and require environment-provided secret (`src/lib/auth/config.ts`).
- [x] [AI-Review][High] Add anti-bruteforce controls on register/verify request paths via rate-limit enforcement (`src/features/auth/http.js`, `src/lib/auth/rate-limit.js`).
- [x] [AI-Review][Medium] Add API contract-level integration tests for register/verify envelopes and rate-limit behavior (`tests/integration/auth-routes.test.mjs`).
- [x] [AI-Review][Medium] Guard password hash verification against malformed hash length mismatches to avoid runtime throws (`src/lib/auth/password.js`).

## Dev Notes

### Story Foundation

- Source story definition: Epic 1 Story 1.2.
- This story only covers account creation with verified contact activation and audit logging.
- Explicitly out of scope: sign-in UX completion (Story 1.3), account recovery (Story 1.4), profile/shipping management (Story 1.5), and seller/admin flows.

### Technical Requirements

- Stack baseline: Next.js App Router + TypeScript + Prisma + PostgreSQL (Neon target) + Auth.js.
- API conventions: standardized success/error envelope from all registration/verification endpoints.
- Event conventions: `domain.entity.action` naming and required event payload fields.
- Security/NFRs in scope:
  - NFR5: Protect authentication data in transit and at rest.
  - NFR6: Enforce role boundaries (buyer account creation only).
  - NFR8: Emit auditable trust-critical account creation event.
  - NFR9: Least-privilege handling of personally identifiable registration data.

### Architecture Compliance

- Keep route handlers in `src/app/api/**/route.ts`.
- Keep shared concerns in `src/lib/`:
  - auth config/session/RBAC in `src/lib/auth/`
  - validation schemas in `src/lib/validations/`
  - API envelope and error mapping in `src/lib/errors/`
  - audit logging in `src/lib/logging/`
- Do not place provider/integration or persistence logic in UI components.
- Preserve naming conventions from architecture (`snake_case` DB; `camelCase` API query fields; `PascalCase` components).

### Library and Framework Requirements

- Auth.js with Next.js App Router handler pattern.
- Prisma ORM with Prisma Migrate workflow.
- Keep dependencies minimal; avoid adding auth/OTP libraries unless requirements cannot be met with current stack.
- Latest-knowledge notes for implementation:
  - Next.js 16 is available; project may still proceed on pinned starter version unless upgrade is explicitly planned.
  - Prisma ORM 7.x is available; pin an explicit version in `package.json` and lockfile during implementation.
  - Node.js v22 is maintenance LTS while v24 is active LTS; runtime floor from architecture (`>=22.2.0`) remains valid.

### File Structure Requirements

Expected touched areas (indicative):

- `prisma/schema.prisma`
- `prisma/migrations/*`
- `src/app/api/auth/[...nextauth]/route.ts`
- `src/app/api/*registration*` and/or `src/app/api/*verification*` route handlers
- `src/lib/auth/*`
- `src/lib/validations/*`
- `src/lib/errors/*`
- `src/lib/logging/audit.ts` (or equivalent shared audit utility)
- tests under project-standard locations

### Testing Requirements

Minimum test matrix:

- Happy path:
  - registration accepted
  - verification succeeds
  - buyer account activated
  - audit event emitted once
- Failure paths:
  - duplicate verified identity blocked
  - invalid verification artifact blocked
  - expired verification artifact blocked
  - reused verification artifact blocked
- Contract assertions:
  - success/error response envelopes match architecture format
  - protected auth/session behavior rejects unverified accounts

### Previous Story Intelligence

From Story 1.1:

- Project baseline is now stable (`src/app`, lint/typecheck/build pass, Node baseline documented).
- Package manager metadata and lockfile alignment issues were resolved; preserve package manager consistency.
- Keep implementation tightly scoped and avoid introducing non-registration domain entities.
- Build environment had restricted network behavior for remote font fetch; prefer local-safe defaults when possible in CI/sandbox runs.

### Project Structure Notes

- Build on existing `src/` layout from Story 1.1.
- Reuse existing shared libs first; do not create parallel auth/error/logging abstractions.
- Avoid premature introduction of seller/admin authentication variants in this buyer-focused story.

### References

- [epics.md](/Users/akibshaikh/project/stone/_bmad-output/planning-artifacts/epics.md#L195)
- [prd.md](/Users/akibshaikh/project/stone/_bmad-output/planning-artifacts/prd.md#L250)
- [prd.md](/Users/akibshaikh/project/stone/_bmad-output/planning-artifacts/prd.md#L318)
- [architecture.md](/Users/akibshaikh/project/stone/_bmad-output/planning-artifacts/architecture.md#L131)
- [architecture.md](/Users/akibshaikh/project/stone/_bmad-output/planning-artifacts/architecture.md#L154)
- [architecture.md](/Users/akibshaikh/project/stone/_bmad-output/planning-artifacts/architecture.md#L216)
- [1-1-initialize-project-from-approved-starter-template.md](/Users/akibshaikh/project/stone/_bmad-output/implementation-artifacts/1-1-initialize-project-from-approved-starter-template.md)
- [Auth.js](https://authjs.dev/)
- [Next.js 16 release notes](https://nextjs.org/blog/next-16)
- [Prisma ORM 7.2.0 release](https://www.prisma.io/blog/announcing-prisma-orm-7-2-0)
- [Node.js release archive v22.2.0](https://nodejs.org/en/download/archive/v22.2.0)

## Dev Agent Record

### Agent Model Used

GPT-5 Codex

### Debug Log References

- Story targeted from explicit user input: `1-2-buyer-registration-with-verified-contact`
- Context extraction from epics/prd/architecture and prior story file
- Git history unavailable in current workspace (`not a git repository`)
- `npm install next-auth @prisma/client && npm install -D prisma`
- `npm run test`
- `npm run lint`
- `npm run typecheck`
- `DATABASE_URL='postgresql://stone:stone@localhost:5432/stone?schema=public' npm run prisma:validate`
- Story implementation + sprint tracking status synchronization (`ready-for-dev` -> `in-progress` -> `review`)

### Completion Notes List

- Implemented buyer registration API with input validation and standardized success/error envelopes.
- Implemented verification lifecycle with hashed one-time verification code, expiry enforcement, and replay protection.
- Added Auth.js credentials route wiring for buyer-only authentication path with unverified-account blocking.
- Added auditable `user.account.created` event emission with required event payload fields.
- Added Prisma schema and SQL migration for `users`, `verification_artifacts`, and `audit_events` using architecture naming conventions.
- Added unit/integration tests covering happy path plus duplicate/invalid/expired/replayed verification flows.
- Validation suite passing: tests, lint, typecheck, Prisma schema validation.
- Addressed all High and Medium code-review findings and verified with green checks.
- Deep dive (persistence and audit durability): service now uses in-memory adapter only in test mode and Prisma-backed persistence for non-test runtime, with verification+activation+audit writes executed in one transaction (`src/features/auth/service.js`).
- Story status advanced to `done`.

### File List

- package.json
- package-lock.json
- prisma/schema.prisma
- prisma/migrations/20260312160000_story_1_2_buyer_registration/migration.sql
- src/app/api/auth/[...nextauth]/route.ts
- src/app/api/auth/register/route.js
- src/app/api/auth/verify/route.js
- src/features/auth/http.js
- src/features/auth/service.js
- src/features/auth/testing.js
- src/lib/auth/config.ts
- src/lib/auth/password.js
- src/lib/auth/rate-limit.js
- src/lib/auth/store.js
- src/lib/auth/verification.js
- src/lib/db/client.js
- src/lib/errors/codes.js
- src/lib/errors/envelope.js
- src/lib/logging/audit.js
- src/lib/validations/auth.js
- tests/integration/auth-routes.test.mjs
- tests/integration/registration-flow.test.mjs
- tests/unit/verification-utils.test.mjs
- _bmad-output/implementation-artifacts/1-2-buyer-registration-with-verified-contact.md

## Senior Developer Review (AI)

### Outcome

Approve

### Summary

- Verified all High/Medium findings from adversarial review are addressed in code.
- Confirmed runtime persistence path now uses Prisma for users, verification artifacts, and audit events outside tests.
- Confirmed static Auth.js secret fallback removed and rate-limiting controls added for register/verify flows.
- Confirmed API contract tests now assert envelope/status behavior at the request-handler boundary.

### Action Items

- [x] Replace non-durable runtime auth persistence path with Prisma-backed path.
- [x] Persist account creation audit events in durable storage.
- [x] Remove static secret fallback in authentication config.
- [x] Add verification/register anti-bruteforce request throttling.
- [x] Add API contract integration tests for route behaviors.
- [x] Harden password hash verification against malformed hashes.

## Change Log

- 2026-03-12: Implemented Story 1.2 buyer registration with verification, audit event logging, Prisma schema/migration baseline, and unit/integration test coverage; set status to `review`.
- 2026-03-12: Code review remediation pass completed; fixed all High/Medium findings, added review follow-up task tracking, and set status to `done`.
