---
stepsCompleted: [1, 2, 3, 4, 5, 6, 7, 8]
inputDocuments:
  - /Users/akibshaikh/project/stone/_bmad-output/planning-artifacts/prd.md
  - /Users/akibshaikh/project/stone/_bmad-output/planning-artifacts/product-brief-stone-2026-03-12.md
workflowType: 'architecture'
project_name: 'stone'
user_name: 'Akibshaikh'
date: '2026-03-12'
lastStep: 8
status: 'complete'
completedAt: '2026-03-12'
---

# Architecture Decision Document

_This document builds collaboratively through step-by-step discovery. Sections are appended as we work through each architectural decision together._

## Project Context Analysis

### Requirements Overview

**Functional Requirements:**
The product defines 42 functional requirements spanning buyer identity, catalog discovery, trust verification, cart/checkout, post-purchase handling, seller onboarding, trust governance, support dispute workflows, and referral loops. Architecturally, this implies a multi-surface system with strict role boundaries and shared domain models for listings, verification artifacts, orders, users, and cases.

**Non-Functional Requirements:**
The architecture must satisfy strong user-facing quality constraints: SEO-compatible page delivery, responsive browse/filter/checkout interactions, secure role-based access, auditable trust-critical operations, scalable catalog reads, resilient third-party integrations, and WCAG 2.1 AA support across core flows.

**Scale & Complexity:**
Project scale is medium due to breadth of user roles, trust-governed marketplace operations, and cross-cutting reliability/security needs.

- Primary domain: full-stack web marketplace
- Complexity level: medium
- Estimated architectural components: 10-14 core components/services (identity, catalog, trust/verification, search/filter, checkout/payment orchestration, order lifecycle, seller management, moderation, support/disputes, notifications, analytics/observability, integration adapters)

### Technical Constraints & Dependencies

- SEO-first web architecture with server-rendered discovery surfaces and interactive client flows.
- Modern browser baseline only; no legacy browser compatibility burden.
- Payments delegated to compliant external providers; no raw card storage.
- Shipping/tracking provider dependencies require timeout/retry/fallback behavior.
- Trust metadata completeness is mandatory for publishable listings.
- Accessibility expectations (WCAG 2.1 AA) apply to discovery, checkout, auth, and seller workflows.

### Cross-Cutting Concerns Identified

- Authorization model across buyer/seller/support/admin personas
- Audit logging for trust-critical decisions and dispute outcomes
- Data quality governance for listing and verification attributes
- Event/state consistency across storefront, seller dashboard, and support tooling
- Performance observability for SEO and conversion-critical paths
- Error-handling and recovery patterns for integration failures

## Starter Template Evaluation

### Primary Technology Domain

Full-stack web marketplace (SSR-first discovery + interactive commerce workflows) based on project requirements analysis.

### Starter Options Considered

1. Official `create-next-app` (Next.js App Router)
- Best-maintained and version-current foundation
- Aligns directly with SSR/hybrid SEO requirements
- Minimal framework lock-in, clean for custom marketplace architecture

2. `create-t3-app`
- Strong batteries-included developer stack
- Prisma/Auth.js-friendly path
- Adds opinionated layers (e.g., tRPC-centric patterns) that are not required by current PRD scope

### Selected Starter: Official Next.js App Router Starter (`create-next-app`)

**Rationale for Selection:**
- Matches confirmed stack decisions (TypeScript + Next.js App Router + Prisma + Auth.js)
- Keeps architecture explicit and traceable to PRD, without unnecessary framework coupling
- Best fit for SEO-first product/category/detail page strategy
- Strong deployment compatibility with Vercel + Neon

**Runtime Baseline:**
- Node.js 22.2+ (to satisfy Razorpay Node SDK prerequisite while exceeding Next.js minimum)

**Initialization Command:**

```bash
pnpm create next-app@latest stone \
  --ts \
  --eslint \
  --tailwind \
  --app \
  --use-pnpm \
  --import-alias "@/*"
```

**Architectural Decisions Provided by Starter:**

**Language & Runtime:**
- TypeScript-first project structure
- Node runtime compatible with Next.js server and route handlers

**Styling Solution:**
- Tailwind CSS baseline included for rapid, consistent UI delivery

**Build Tooling:**
- Next.js App Router build pipeline
- Modern bundling/dev defaults from current Next.js CLI

**Testing Framework:**
- No full test harness pre-wired by default
- Architecture remains free to choose test stack (unit/integration/e2e) in later decisions

**Code Organization:**
- App Router conventions for route segments, layouts, server/client boundaries
- Clean foundation for separating storefront and ops surfaces

**Development Experience:**
- Standard lint/type/build workflow
- Fast local dev and production-aligned build behavior

**Planned Immediate Integrations (post-init):**
- Prisma + PostgreSQL (Neon)
- Auth.js (NextAuth) with Prisma adapter
- Razorpay payment integration
- Shiprocket shipping/tracking integration

**Note:** Project initialization using this command should be the first implementation story.

## Core Architectural Decisions

### Decision Priority Analysis

**Critical Decisions (Block Implementation):**
- Runtime baseline: Node.js 22.2+
- Framework foundation: Next.js App Router (SSR/hybrid)
- Primary datastore: PostgreSQL on Neon
- ORM + migration strategy: Prisma (current stable major, pinned in lockfile)
- Auth layer: Auth.js (NextAuth) with Prisma adapter
- Payment provider: Razorpay
- Shipping/tracking provider: Shiprocket
- API pattern: Internal REST-style route handlers in Next.js

**Important Decisions (Shape Architecture):**
- RBAC model across buyer/seller/admin/support roles
- Trust-governance workflow boundaries (listing moderation + auditability)
- Caching strategy for SEO + catalog/filter paths
- Background processing model for notifications/status sync
- Observability baseline for trust-critical workflows

**Deferred Decisions (Post-MVP):**
- Dedicated search engine (e.g., Meilisearch/Elastic) if Postgres search limits are reached
- Event bus/queue platform hardening beyond initial async jobs
- Advanced personalization/recommendation layer

### Data Architecture

- **Primary Database:** Neon PostgreSQL
- **ORM:** Prisma (current stable major; lock exact version at project init)
- **Modeling approach:** normalized core entities with explicit audit/event records for trust-critical operations
- **Migration strategy:** Prisma Migrate (`migrate dev` locally, `migrate deploy` in CI/CD)
- **Validation strategy:** schema-level constraints + application-level validation at API boundary
- **Caching strategy (MVP):**
  - Next.js cache/revalidation for public discovery pages
  - Query-level optimization for catalog/filter endpoints
  - External cache (Redis/Upstash) introduced only if p95 targets regress

### Authentication & Security

- **Authentication:** Auth.js session-based auth with Prisma adapter
- **Authorization:** role-based access control (buyer, seller, support, admin)
- **Session model:** secure HTTP-only cookies with strict production settings
- **Security controls:**
  - TLS in transit, encrypted managed storage at rest
  - least-privilege access for operational tooling
  - auditable logs for listing approvals, seller verification, dispute outcomes
- **Payment security boundary:** Razorpay handles sensitive payment data; platform stores only payment references/status

### API & Communication Patterns

- **Primary API style:** RESTful route handlers in Next.js (`/api/*`)
- **Error handling:** standardized error envelope with traceable error codes
- **Idempotency:** required for payment and order-confirmation critical paths
- **Rate limiting:** applied on auth, checkout, and operationally sensitive endpoints
- **Integration adapters:**
  - Razorpay adapter for order/payment lifecycle
  - Shiprocket adapter for shipment creation and tracking sync
- **Event/state consistency:** asynchronous status propagation for order/shipping updates across buyer/seller/support views

### Frontend Architecture

- **Rendering model:** server components by default, client components for interactive islands
- **SEO-first pages:** home/category/product pages server-rendered
- **State strategy:**
  - server data via App Router patterns
  - local UI state in component scope
  - shared client state introduced only where required (cart/session UX continuity)
- **Component architecture:** domain-oriented UI modules aligned to buyer/seller/admin/support surfaces
- **Accessibility baseline:** WCAG 2.1 AA adherence for all core flows

### Infrastructure & Deployment

- **Hosting:** Vercel for web/app runtime
- **Database hosting:** Neon managed Postgres
- **Environment strategy:** strict env separation (dev/preview/prod) with secrets per environment
- **CI/CD baseline:**
  - lint + typecheck + test gates
  - migration safety checks before deploy
- **Monitoring/logging:**
  - request/error telemetry
  - payment/shipping webhook observability
  - trust-operation audit event visibility
- **Scalability approach:** scale read-heavy discovery paths first; protect transaction-critical paths (checkout/order state)

### Decision Impact Analysis

**Implementation Sequence:**
1. Initialize Next.js starter and runtime baseline
2. Set up Prisma + Neon + initial schema/migrations
3. Implement Auth.js + RBAC skeleton
4. Build catalog/trust metadata read paths
5. Build checkout/payment integration (Razorpay)
6. Build shipping/tracking sync (Shiprocket)
7. Add moderation/support/audit capabilities

**Cross-Component Dependencies:**
- RBAC influences all API and UI surfaces
- trust metadata model influences catalog, moderation, and support flows
- payment/order idempotency influences checkout and webhook handlers
- shipping status sync influences buyer, seller, and support experiences

## Implementation Patterns & Consistency Rules

### Pattern Categories Defined

**Critical Conflict Points Identified:**
12 areas where AI agents could make incompatible choices if conventions are not fixed (naming, route shape, error envelopes, auth boundaries, event naming, state/update semantics, and file organization).

### Naming Patterns

**Database Naming Conventions:**
- Tables: `snake_case`, plural (e.g., `users`, `product_listings`, `seller_verifications`)
- Columns: `snake_case` (e.g., `user_id`, `created_at`, `updated_at`)
- Foreign keys: `<entity>_id` (e.g., `order_id`, `seller_id`)
- Join tables: `<left>_<right>` in alphabetical order (e.g., `listing_tags`)

**API Naming Conventions:**
- Route groups: lowercase plural nouns (e.g., `/api/listings`, `/api/orders`)
- Route params: `[id]` in file system, `id` in handler logic
- Query params: `camelCase` for client-facing API filters (mapped internally as needed)
- Webhook endpoints: `/api/webhooks/<provider>` (e.g., `/api/webhooks/razorpay`)

**Code Naming Conventions:**
- Components: `PascalCase` (`ListingCard.tsx`)
- Hooks/utils/functions: `camelCase` (`useCartState`, `mapShiprocketStatus`)
- Constants/env keys: `SCREAMING_SNAKE_CASE`
- Feature folders: `kebab-case` or stable domain names; avoid mixed patterns

### Structure Patterns

**Project Organization:**
- `app/` for routes/layouts (Next.js App Router)
- `features/` for domain modules (listings, checkout, seller, moderation, support)
- `lib/` for shared infrastructure utilities (db, auth, logging, validation, integrations)
- `server/` optional for server-only orchestration/services if separation needed
- `types/` for shared DTO/domain type contracts

**File Structure Patterns:**
- API handlers in `app/api/**/route.ts`
- Feature-local tests co-located (`*.test.ts`) or mirrored under `tests/` by domain; choose one and enforce (recommended: co-located for MVP speed)
- Validation schemas next to domain modules (e.g., `features/listings/schema.ts`)
- Integration adapters in `lib/integrations/<provider>/`

### Format Patterns

**API Response Formats:**
- Success:
  - `{ "data": <payload>, "meta": { ...optional } }`
- Error:
  - `{ "error": { "code": "STRING_CODE", "message": "Human-readable", "details": {...optional} } }`
- Never mix raw payload and wrapped payload styles across endpoints.

**Data Exchange Formats:**
- Timestamps: ISO 8601 UTC strings over API boundaries
- Currency: integer minor units at API boundary where precision-critical (document clearly per endpoint)
- IDs: stable string UUID/ULID style across client-server contracts
- Nullability: explicit `null` only when semantically meaningful; otherwise omit optional fields consistently

### Communication Patterns

**Event System Patterns:**
- Event names: `domain.entity.action` (e.g., `order.status.updated`, `listing.verification.approved`)
- Event payload minimum contract:
  - `eventId`, `eventName`, `occurredAt`, `entityId`, `actorType`, `actorId`, `data`
- Versioning: `eventVersion` field for non-backward-compatible payload changes.

**State Management Patterns:**
- Server state fetched via server components/route handlers
- Client state limited to interaction-local needs (cart UI, temporary filter state)
- Do not duplicate canonical server state in multiple client stores without explicit synchronization strategy
- Mutations return normalized response envelope and trigger deterministic UI invalidation/revalidation

### Process Patterns

**Error Handling Patterns:**
- Map provider errors (Razorpay/Shiprocket) into platform error codes before returning to clients
- Never leak raw third-party error internals to UI
- Log structured errors with correlation/request IDs
- Distinguish user-facing validation errors vs operational failures

**Loading State Patterns:**
- Use explicit loading states per action scope (`isSubmittingOrder`, `isRefreshingTracking`)
- Disable duplicate submission paths on critical actions (checkout, dispute submit)
- Provide optimistic UI only where rollback is clearly defined
- Skeletons for discovery pages; deterministic pending states for transactional flows

### Enforcement Guidelines

**All AI Agents MUST:**
- Follow the naming/response/event conventions exactly
- Use shared validation and integration adapters instead of ad-hoc endpoint logic
- Keep role boundaries explicit in every route/service touching privileged operations

**Pattern Enforcement:**
- PR checks: lint/type/tests + architecture convention checklist
- Contract tests for API envelope and error format consistency
- Integration tests for webhook idempotency and order-state transitions
- Audit checks for trust-critical action logging coverage

### Pattern Examples

**Good Examples:**
- `POST /api/orders` returns `{ data: { orderId, status }, meta: { requestId } }`
- `POST /api/webhooks/razorpay` validates signature, enforces idempotency key, emits `payment.status.updated`
- `features/moderation/actions/approveListing.ts` writes audit event with `actorId`

**Anti-Patterns:**
- Returning raw provider payload from some endpoints and wrapped payload from others
- Mixing `snake_case` and `camelCase` fields in same API response
- Writing payment logic directly inside UI components
- Creating role checks ad-hoc per route without shared guard utilities

## Project Structure & Boundaries

### Complete Project Directory Structure

```text
stone/
├── README.md
├── package.json
├── pnpm-lock.yaml
├── next.config.ts
├── tsconfig.json
├── eslint.config.js
├── postcss.config.js
├── tailwind.config.ts
├── .env.example
├── .env.local
├── .gitignore
├── .github/
│   └── workflows/
│       ├── ci.yml
│       └── deploy.yml
├── prisma/
│   ├── schema.prisma
│   ├── migrations/
│   └── seed.ts
├── public/
│   ├── images/
│   ├── icons/
│   └── placeholders/
├── src/
│   ├── app/
│   │   ├── (storefront)/
│   │   │   ├── page.tsx
│   │   │   ├── listings/
│   │   │   │   ├── page.tsx
│   │   │   │   └── [slug]/page.tsx
│   │   │   ├── cart/page.tsx
│   │   │   ├── checkout/page.tsx
│   │   │   └── account/
│   │   │       ├── page.tsx
│   │   │       └── orders/[id]/page.tsx
│   │   ├── (seller)/
│   │   │   └── seller/
│   │   │       ├── dashboard/page.tsx
│   │   │       ├── listings/page.tsx
│   │   │       └── orders/page.tsx
│   │   ├── (ops)/
│   │   │   └── ops/
│   │   │       ├── moderation/page.tsx
│   │   │       └── support/page.tsx
│   │   ├── api/
│   │   │   ├── auth/[...nextauth]/route.ts
│   │   │   ├── listings/route.ts
│   │   │   ├── listings/[id]/route.ts
│   │   │   ├── cart/route.ts
│   │   │   ├── checkout/route.ts
│   │   │   ├── orders/route.ts
│   │   │   ├── orders/[id]/route.ts
│   │   │   ├── seller/listings/route.ts
│   │   │   ├── seller/orders/route.ts
│   │   │   ├── ops/moderation/route.ts
│   │   │   ├── support/cases/route.ts
│   │   │   ├── webhooks/razorpay/route.ts
│   │   │   └── webhooks/shiprocket/route.ts
│   │   ├── layout.tsx
│   │   ├── not-found.tsx
│   │   └── globals.css
│   ├── features/
│   │   ├── auth/
│   │   ├── listings/
│   │   ├── trust/
│   │   ├── cart/
│   │   ├── checkout/
│   │   ├── orders/
│   │   ├── seller/
│   │   ├── moderation/
│   │   ├── support/
│   │   └── referrals/
│   ├── lib/
│   │   ├── db/
│   │   │   ├── client.ts
│   │   │   └── transactions.ts
│   │   ├── auth/
│   │   │   ├── config.ts
│   │   │   ├── session.ts
│   │   │   └── rbac.ts
│   │   ├── validations/
│   │   ├── errors/
│   │   │   ├── codes.ts
│   │   │   └── envelope.ts
│   │   ├── logging/
│   │   │   ├── logger.ts
│   │   │   └── audit.ts
│   │   ├── integrations/
│   │   │   ├── razorpay/
│   │   │   │   ├── client.ts
│   │   │   │   ├── mapper.ts
│   │   │   │   └── webhook.ts
│   │   │   └── shiprocket/
│   │   │       ├── client.ts
│   │   │       ├── mapper.ts
│   │   │       └── webhook.ts
│   │   ├── cache/
│   │   └── utils/
│   ├── server/
│   │   ├── services/
│   │   │   ├── listing-service.ts
│   │   │   ├── verification-service.ts
│   │   │   ├── checkout-service.ts
│   │   │   ├── order-service.ts
│   │   │   ├── moderation-service.ts
│   │   │   └── support-service.ts
│   │   ├── events/
│   │   │   ├── bus.ts
│   │   │   ├── names.ts
│   │   │   └── handlers/
│   │   └── jobs/
│   │       ├── order-status-sync.ts
│   │       └── shipment-status-sync.ts
│   ├── components/
│   │   ├── ui/
│   │   ├── forms/
│   │   └── feature/
│   ├── types/
│   │   ├── api.ts
│   │   ├── domain.ts
│   │   └── events.ts
│   └── middleware.ts
├── tests/
│   ├── integration/
│   │   ├── api/
│   │   └── webhooks/
│   ├── e2e/
│   ├── contracts/
│   └── fixtures/
└── docs/
    ├── api/
    ├── runbooks/
    └── architecture/
```

### Architectural Boundaries

**API Boundaries:**
- Public storefront APIs: listing discovery, product detail, cart, checkout initiation, order viewing
- Seller APIs: listing CRUD, inventory updates, order handling
- Ops APIs: moderation actions, support case workflows
- Webhook boundaries: isolated provider ingress endpoints for Razorpay and Shiprocket

**Component Boundaries:**
- Storefront, Seller, and Ops surfaces are separated by route groups and RBAC gates
- Shared UI primitives live in `components/ui`, domain interactions in `features/*`
- Server-only orchestration is isolated under `server/services` and never imported into client components

**Service Boundaries:**
- Domain services in `server/services/*` own business workflows
- Provider adapters in `lib/integrations/*` own third-party protocol details
- Shared platform concerns (`auth`, `errors`, `logging`, `validation`) are centralized under `lib/`

**Data Boundaries:**
- Prisma models are the canonical persistence contract
- Route handlers and services interact through domain DTOs/types
- Event payload contracts are typed and versioned for async consistency

### Requirements to Structure Mapping

**Feature/FR Mapping:**
- Buyer identity/access (FR1-FR4) -> `features/auth`, `app/api/auth`, `lib/auth`
- Catalog/discovery + trust (FR5-FR14) -> `features/listings`, `features/trust`, `app/(storefront)/listings`, `app/api/listings`
- Cart/checkout/orders (FR15-FR24) -> `features/cart`, `features/checkout`, `features/orders`, matching `app/api/*`
- Seller operations (FR25-FR31) -> `features/seller`, `app/(seller)/seller/*`, `app/api/seller/*`
- Governance/support (FR32-FR39) -> `features/moderation`, `features/support`, `app/(ops)/ops/*`, `app/api/ops/*`, `app/api/support/*`
- Referral loop (FR40-FR42) -> `features/referrals`, storefront pages + attribution utilities

**Cross-Cutting Concerns:**
- RBAC enforcement -> `lib/auth/rbac.ts`, `middleware.ts`, guarded route handlers
- Auditability -> `lib/logging/audit.ts`, event handlers, moderation/support services
- Error envelope consistency -> `lib/errors/*`, contract tests in `tests/contracts`

### Integration Points

**Internal Communication:**
- Route handlers -> domain services -> data/integration adapters
- Domain services emit typed events for async follow-up work (status sync, notifications)

**External Integrations:**
- Razorpay via `lib/integrations/razorpay/*` + webhook endpoint
- Shiprocket via `lib/integrations/shiprocket/*` + webhook endpoint
- Neon Postgres via Prisma client in `lib/db/client.ts`

**Data Flow:**
- Discovery flow: DB -> listing service -> SSR page/API envelope
- Transaction flow: checkout API -> payment adapter -> order state -> webhook reconciliation
- Fulfillment flow: order service -> shipping adapter -> status events -> buyer/seller/support views

### File Organization Patterns

**Configuration Files:**
- Root-level toolchain configs (`next`, `ts`, `eslint`, `tailwind`, env templates)
- Domain and integration config localized in `lib/*` modules where possible

**Source Organization:**
- App Router for delivery surfaces
- `features/*` for domain behavior
- `lib/*` for shared technical capabilities
- `server/*` for orchestration and async processing

**Test Organization:**
- Integration tests for API and webhook correctness
- Contract tests for response envelope/event/schema consistency
- E2E tests for critical trust and checkout paths

**Asset Organization:**
- Public static assets under `public/`
- Feature-owned UI assets kept near feature modules when component-specific

### Development Workflow Integration

**Development Server Structure:**
- Local app runtime + Prisma migrations + seeded data support
- Provider integration points mocked/stubbed in local and test environments

**Build Process Structure:**
- Lint/type/test gates enforce consistency patterns before deployment
- Migration checks integrated in CI/CD

**Deployment Structure:**
- Vercel app deployment + Neon DB migrations
- Environment-specific secrets and webhook endpoints per stage

## Architecture Validation Results

### Coherence Validation ✅

**Decision Compatibility:**
All major choices are compatible and coherent:
- Next.js App Router + TypeScript + Node 22.2+
- Prisma + Neon PostgreSQL
- Auth.js session model with RBAC
- Razorpay + Shiprocket adapter isolation
No contradictory technical choices detected.

**Pattern Consistency:**
Implementation patterns align with architecture:
- Naming conventions are consistent across DB/API/code
- Error/response contracts are enforceable via contract tests
- Event/process patterns support async order + shipping workflows
- Security and audit patterns align with trust-governance needs

**Structure Alignment:**
Project structure supports decisions:
- Route groups separate storefront/seller/ops cleanly
- `features`, `lib`, `server` boundaries are explicit
- Integration adapters are isolated from domain services
- Test layout supports API/webhook/contract/e2e validation

### Requirements Coverage Validation ✅

**Epic/Feature Coverage:**
No epics file is currently loaded, but all FR categories are mapped to architecture modules.

**Functional Requirements Coverage:**
FR1-FR42 categories are represented across auth, listings/trust, checkout/orders, seller operations, moderation/support, and referral capabilities.

**Non-Functional Requirements Coverage:**
NFR coverage is present for:
- Performance (SSR/caching/API response patterns)
- Security (RBAC/session/audit/provider boundaries)
- Scalability (read scaling + async processing)
- Accessibility (WCAG 2.1 AA baseline)
- Integration resilience (timeouts/retries/fallback handling)

### Implementation Readiness Validation ✅

**Decision Completeness:**
Critical and important decisions are documented with rationale and sequencing.

**Structure Completeness:**
Directory and boundary definitions are concrete and implementation-oriented.

**Pattern Completeness:**
High-risk conflict areas are covered with explicit rules and anti-patterns.

### Gap Analysis Results

**Critical Gaps:**
- None in architecture document itself.

**Important Gaps:**
- UX spec still missing (for interaction-level validation)
- Epics/stories still missing (for implementation sequencing traceability)

**Nice-to-Have Gaps:**
- Search-layer and queue hardening remain deferred until post-MVP scaling triggers.

### Validation Issues Addressed

- Stack ambiguity resolved (runtime/framework/data/auth/hosting/integrations)
- Agent-conflict risks reduced through strict consistency rules
- Boundary ambiguity resolved through explicit structure + mapping

### Architecture Completeness Checklist

**✅ Requirements Analysis**
- [x] Project context analyzed
- [x] Scale/complexity assessed
- [x] Constraints identified
- [x] Cross-cutting concerns mapped

**✅ Architectural Decisions**
- [x] Critical decisions documented
- [x] Stack specified
- [x] Integration patterns defined
- [x] Performance/security/scalability considerations addressed

**✅ Implementation Patterns**
- [x] Naming conventions
- [x] Structure patterns
- [x] Communication/process patterns
- [x] Enforcement guidance

**✅ Project Structure**
- [x] Complete project tree
- [x] Boundaries defined
- [x] Integration points mapped
- [x] FR-category mapping completed

### Architecture Readiness Assessment

**Overall Status:** READY FOR IMPLEMENTATION PLANNING
**Confidence Level:** High

**Key Strengths:**
- Coherent trust-first architecture aligned to product needs
- Strong cross-cutting controls for reliability and consistency
- Clear AI-agent implementation contract

**Areas for Future Enhancement:**
- UX architecture sync once UX artifact exists
- Search/async platform upgrades as scale increases

### Implementation Handoff

**AI Agent Guidelines:**
- Follow architectural decisions and consistency rules exactly
- Respect boundaries and project structure
- Use shared adapters/utilities only
- Maintain API/event/error contracts consistently

**First Implementation Priority:**
Initialize with selected starter command, then establish Prisma/Neon/Auth.js skeleton before feature implementation.
