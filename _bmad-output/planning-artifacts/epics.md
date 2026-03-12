---
stepsCompleted:
  - step-01-validate-prerequisites
  - step-02-design-epics
  - step-03-create-stories
  - step-04-final-validation
inputDocuments:
  - /Users/akibshaikh/project/stone/_bmad-output/planning-artifacts/prd.md
  - /Users/akibshaikh/project/stone/_bmad-output/planning-artifacts/architecture.md
  - /Users/akibshaikh/project/stone/_bmad-output/planning-artifacts/product-brief-stone-2026-03-12.md
---

# stone - Epic Breakdown

## Overview

This document provides the complete epic and story breakdown for stone, decomposing the requirements from the PRD, UX Design if it exists, and Architecture requirements into implementable stories.

## Requirements Inventory

### Functional Requirements

FR1: Buyers can create an account using email or phone-based verification.
FR2: Buyers can sign in and sign out securely.
FR3: Buyers can recover account access through a password reset or equivalent recovery flow.
FR4: Buyers can view and update their profile and default shipping details.
FR5: Buyers can browse Akik products by category.
FR6: Buyers can search products using keyword queries.
FR7: Buyers can filter products by price, weight, type, and use case.
FR8: Buyers can sort product listings by relevance and price.
FR9: Buyers can view a product detail page for each listing.
FR10: Buyers can view seller verification status on product listings.
FR11: Buyers can view stone verification/certification context on product listings.
FR12: Buyers can view structured trust metadata including type, weight, grade, and origin (when available).
FR13: Buyers can view transparent pricing context tied to product attributes.
FR14: Buyers can access trust-related guidance content that helps evaluate listing authenticity signals.
FR15: Buyers can add products to cart from listing and detail pages.
FR16: Buyers can update quantity or remove products from cart before checkout.
FR17: Buyers can complete checkout with shipping details and selected payment method.
FR18: Buyers can pay using supported payment options (UPI/card and optional COD if enabled).
FR19: Buyers can receive order confirmation after successful checkout.
FR20: Buyers can view order history and order details from their account.
FR21: Buyers can track shipment status for placed orders.
FR22: Buyers can raise support requests for mismatch or authenticity concerns.
FR23: Buyers can request return/replacement/refund according to policy.
FR24: Buyers can submit post-purchase ratings/reviews on completed orders.
FR25: Sellers can register and create a seller account.
FR26: Sellers can submit identity/business verification information.
FR27: Sellers can create product listings with required structured fields.
FR28: Sellers can upload multiple product images per listing.
FR29: Sellers can manage inventory quantity per listing.
FR30: Sellers can view and manage incoming orders.
FR31: Sellers can receive order status notifications.
FR32: Admin/operations users can review listing completeness before publication.
FR33: Admin/operations users can approve, reject, or return listings for correction.
FR34: Admin/operations users can enforce trust-quality policies for non-compliant sellers.
FR35: Admin/operations users can monitor trust-critical indicators (verified ratio, authenticity complaints, mismatch returns).
FR36: Support agents can access order, listing, and verification context for reported issues.
FR37: Support agents can record and manage dispute cases through defined status stages.
FR38: Support agents can execute policy-aligned resolutions (explanation/replacement/refund).
FR39: Support agents can communicate case outcomes to buyers and sellers.
FR40: Buyers can share product links externally for referral/influence workflows.
FR41: The platform can attribute new buyer sessions/orders to referral sources when available.
FR42: Advisor/influencer user journeys can be supported through public, trust-rich listing pages without requiring advisor account dependency.

### NonFunctional Requirements

NFR1: Public catalog and product detail pages must achieve p95 page-load time <= 3.0 seconds on typical mobile 4G conditions.
NFR2: Core browse/filter interactions must return results at p95 <= 1.5 seconds under expected MVP traffic.
NFR3: Checkout flow service response for critical actions (address submit, payment initiation, order confirmation) must complete at p95 <= 2.0 seconds excluding third-party payment network latency.
NFR4: The system must maintain stable user experience under expected concurrent MVP usage without functional degradation of trust-critical flows (listing view, checkout, tracking).
NFR5: All user and seller authentication data must be protected in transit and at rest using industry-standard encryption.
NFR6: Role-based access control must enforce separation of buyer, seller, support, and admin capabilities.
NFR7: Payment processing must be handled through compliant external payment providers; the platform must not store raw payment card data.
NFR8: Trust-critical actions (listing approval/rejection, dispute resolution decisions, seller verification changes) must produce auditable event logs.
NFR9: Sensitive personal and order data must only be accessible to authorized roles with least-privilege principles.
NFR10: System architecture must support growth from MVP traffic to at least 10x order volume without full platform re-architecture.
NFR11: Catalog read paths must be horizontally scalable to handle traffic spikes from SEO-driven discovery.
NFR12: Background processing for order updates, notifications, and moderation workflows must be decoupled from user-facing request latency.
NFR13: Core buyer and seller flows (discovery, product detail, cart, checkout, login, listing management) must conform to WCAG 2.1 AA.
NFR14: All core interactions must be keyboard navigable with visible focus states.
NFR15: Product/trust imagery must include meaningful alternative text where applicable.
NFR16: Forms must provide accessible labels, validation feedback, and error recovery guidance.
NFR17: External integrations (payment gateway, shipping/tracking providers) must include retry, timeout, and fallback handling for transient failures.
NFR18: Integration failures must be surfaced with user-safe messaging and internal observability signals for support follow-up.
NFR19: Product structured data outputs for SEO must remain machine-readable and standards-compliant across release cycles.
NFR20: Notification and status synchronization across storefront, seller dashboard, and support tooling must preserve eventual consistency for order state.

### Additional Requirements

- Starter template requirement: initialize implementation with official Next.js App Router starter (`create-next-app`) as the first implementation story.
- Technology baseline: TypeScript + Node.js runtime (Node.js 22.2+), Next.js App Router SSR/hybrid rendering model.
- Data/auth stack: Neon PostgreSQL + Prisma (Prisma Migrate workflow) + Auth.js (NextAuth) with Prisma adapter and role-based access control.
- Hosting/deployment baseline: Vercel for app hosting with environment separation (dev/preview/prod) and Neon managed Postgres.
- External integrations for MVP: Razorpay (payment lifecycle + webhooks) and Shiprocket (shipping/tracking + webhooks).
- API architecture constraint: internal REST-style Next.js route handlers under `/api/*` with standardized response/error envelopes.
- Reliability constraints: idempotency for payment/order critical flows; retry/timeout/fallback behavior for third-party integrations.
- Auditability constraint: trust-critical actions (listing moderation, seller verification, dispute decisions) must emit auditable logs/events.
- SEO architecture constraints: server-rendered home/category/product pages, metadata + canonical URLs + product structured data.
- Accessibility baseline: WCAG 2.1 AA on discovery, auth, cart/checkout, listing management, and key forms/navigation.
- Browser support baseline: modern evergreen browsers (latest two major versions of Chrome, Edge, Safari, Firefox); legacy browsers out of scope.
- Real-time scope constraint (MVP): inventory status updates, order status updates, seller order notifications only (no live chat/bidding/auctions).
- Project structure and boundaries must follow architecture conventions (`app`, `features`, `lib`, `server`, typed contracts, provider adapters).
- Testing/quality gates: lint + typecheck + tests in CI/CD, migration safety checks, contract tests for API envelope consistency, integration tests for webhook idempotency and order-state transitions.
- Product Brief alignment constraints: trust-first verification UX, transparent listing standards (type/weight/grade/origin/verification), low mismatch returns, and MVP focus on verified listings + secure checkout + tracking + basic seller dashboard.

### FR Coverage Map

FR1: Epic 1 - Buyer account creation
FR2: Epic 1 - Secure sign in and sign out
FR3: Epic 1 - Account recovery
FR4: Epic 1 - Profile and default shipping management
FR5: Epic 2 - Category browsing
FR6: Epic 2 - Keyword search
FR7: Epic 2 - Filter by price, weight, type, and use case
FR8: Epic 2 - Sort listings
FR9: Epic 2 - Product detail pages
FR10: Epic 2 - Seller verification visibility
FR11: Epic 2 - Stone verification/certification context
FR12: Epic 2 - Trust metadata visibility
FR13: Epic 2 - Transparent pricing context
FR14: Epic 2 - Trust guidance content
FR15: Epic 3 - Add products to cart
FR16: Epic 3 - Update/remove items in cart
FR17: Epic 3 - Complete checkout flow
FR18: Epic 3 - Supported payment methods
FR19: Epic 3 - Order confirmation
FR20: Epic 3 - Buyer order history/detail
FR21: Epic 4 - Shipment tracking
FR22: Epic 4 - Support request initiation
FR23: Epic 4 - Return/replacement/refund request
FR24: Epic 4 - Ratings and reviews
FR25: Epic 5 - Seller registration
FR26: Epic 5 - Seller verification submission
FR27: Epic 5 - Structured listing creation
FR28: Epic 5 - Multi-image listing upload
FR29: Epic 5 - Inventory management
FR30: Epic 5 - Seller order management
FR31: Epic 5 - Seller order notifications
FR32: Epic 6 - Listing completeness review
FR33: Epic 6 - Listing approval/rejection/correction loop
FR34: Epic 6 - Trust policy enforcement
FR35: Epic 6 - Trust KPI monitoring
FR36: Epic 6 - Support access to order/listing/verification context
FR37: Epic 6 - Dispute case lifecycle management
FR38: Epic 6 - Policy-aligned resolutions
FR39: Epic 6 - Outcome communication to buyer and seller
FR40: Epic 7 - Product sharing flows
FR41: Epic 7 - Referral attribution
FR42: Epic 2 - Public trust-rich listing experiences for advisors/influencers

## Epic List

### Epic 1: Buyer Identity and Account Confidence
Buyers can create and secure accounts, recover access, and manage profile/shipping details so they can transact confidently.
**FRs covered:** FR1, FR2, FR3, FR4

### Epic 2: Verified Discovery and Trust-First Product Decisions
Buyers can discover Akik products and evaluate authenticity/quality transparently before purchase.
**FRs covered:** FR5, FR6, FR7, FR8, FR9, FR10, FR11, FR12, FR13, FR14, FR42

### Epic 3: Cart, Checkout, and Order Visibility
Buyers can complete purchases securely and view their order details/history with clear confirmation.
**FRs covered:** FR15, FR16, FR17, FR18, FR19, FR20

### Epic 4: Post-Purchase Confidence and Issue Initiation
Buyers can track shipments, raise authenticity/mismatch concerns, request policy-based returns, and leave reviews.
**FRs covered:** FR21, FR22, FR23, FR24

### Epic 5: Seller Onboarding and Listing Operations
Sellers can join the platform, become verified, publish compliant listings, manage inventory, and handle orders.
**FRs covered:** FR25, FR26, FR27, FR28, FR29, FR30, FR31

### Epic 6: Trust Governance and Dispute Resolution
Ops/support teams can moderate listings, enforce trust policy, monitor trust KPIs, and resolve disputes with auditable outcomes.
**FRs covered:** FR32, FR33, FR34, FR35, FR36, FR37, FR38, FR39

### Epic 7: Referral and Influence Growth Loop
Buyers and influencers can share trusted listings and the platform can attribute referral-driven sessions/orders.
**FRs covered:** FR40, FR41

## Epic 1: Buyer Identity and Account Confidence

Deliver secure buyer authentication, account recovery, and profile management to support trusted commerce journeys.

### Story 1.1: Initialize Project from Approved Starter Template

As a development team,
I want the project initialized from the approved Next.js starter with core stack baseline,
So that implementation starts on a consistent, architecture-compliant foundation.

**Acceptance Criteria:**

**Given** the repository does not yet contain the runtime scaffold
**When** the project is initialized using the approved `create-next-app` command and baseline configs
**Then** the codebase runs with TypeScript, App Router, Tailwind, and lint/type scripts
**And** Node.js runtime, package manager choice, and initial environment templates align with architecture decisions.

### Story 1.2: Buyer Registration with Verified Contact

As a buyer,
I want to create an account with verified email or phone,
So that my identity is validated before I transact.

**Acceptance Criteria:**

**Given** a new buyer submits registration details
**When** the buyer completes verification
**Then** an active buyer account is created
**And** an auditable event is recorded for account creation.

### Story 1.3: Buyer Sign In and Sign Out

As a buyer,
I want to securely sign in and sign out,
So that only I can access my account and orders.

**Acceptance Criteria:**

**Given** a registered buyer with valid credentials
**When** the buyer signs in
**Then** a secure session is established using Auth.js
**And** sign out invalidates the session and protected pages require login again.

### Story 1.4: Buyer Account Recovery

As a buyer,
I want to recover my account access when I forget credentials,
So that I can continue purchases without support dependency.

**Acceptance Criteria:**

**Given** a buyer requests account recovery
**When** the buyer completes the reset flow
**Then** credentials are updated securely
**And** previous reset tokens are invalidated after use or expiry.

### Story 1.5: Buyer Profile and Default Shipping Management

As a buyer,
I want to manage my profile and default shipping details,
So that checkout is faster and accurate.

**Acceptance Criteria:**

**Given** an authenticated buyer on account settings
**When** profile or shipping fields are updated
**Then** changes are validated and saved
**And** subsequent checkout pre-fills default shipping details.

## Epic 2: Verified Discovery and Trust-First Product Decisions

Deliver searchable, filterable, SEO-friendly product discovery with transparent trust metadata that supports confident purchase decisions.

### Story 2.1: SEO-Ready Category and Product Detail Pages

As a buyer or advisor,
I want category and product pages to load with SEO-ready metadata,
So that I can discover trust-rich listings from search and social links.

**Acceptance Criteria:**

**Given** a user opens a category or product URL
**When** the page is rendered
**Then** core content is server-rendered with canonical metadata
**And** product structured data is emitted in machine-readable format.

### Story 2.2: Catalog Search, Filter, and Sort

As a buyer,
I want to search, filter, and sort listings,
So that I can quickly find relevant Akik options.

**Acceptance Criteria:**

**Given** a populated listing catalog
**When** a buyer applies keyword, price, weight, type, or use-case filters and sort options
**Then** the results reflect selected criteria
**And** p95 response targets for browse/filter are met under MVP load assumptions.

### Story 2.3: Trust Metadata and Verification Visibility

As a buyer,
I want to see clear verification and trust metadata on listings,
So that I can evaluate authenticity before checkout.

**Acceptance Criteria:**

**Given** a listing detail page
**When** trust information is displayed
**Then** seller verification status and stone verification/certification context are shown
**And** structured attributes (type, weight, grade, origin when available) are present.

### Story 2.4: Transparent Pricing and Trust Guidance Content

As a buyer,
I want pricing rationale and trust guidance content on listing pages,
So that I understand price-quality alignment and authenticity signals.

**Acceptance Criteria:**

**Given** a buyer reviewing a listing
**When** pricing and guidance sections are viewed
**Then** price context is linked to listing attributes
**And** trust guidance content is accessible without requiring authentication.

## Epic 3: Cart, Checkout, and Order Visibility

Deliver a secure, low-friction checkout path from cart to payment confirmation and order history visibility.

### Story 3.1: Cart Management from Listing and Detail Pages

As a buyer,
I want to add, update, and remove cart items,
So that I can prepare an order before payment.

**Acceptance Criteria:**

**Given** a buyer browses listings
**When** the buyer adds items and updates quantities
**Then** cart state is persisted for the active session/account
**And** invalid quantity states are blocked with clear feedback.

### Story 3.2: Checkout with Address and Payment Method Selection

As a buyer,
I want to submit shipping details and choose payment method,
So that I can place an order confidently.

**Acceptance Criteria:**

**Given** a cart with valid items
**When** the buyer submits checkout details
**Then** address and payment inputs are validated accessibly
**And** a pending order is created with idempotent submission protection.

### Story 3.3: Razorpay Payment Integration and Order Confirmation

As a buyer,
I want to complete payment through supported options,
So that my order is confirmed securely.

**Acceptance Criteria:**

**Given** a buyer initiates payment
**When** payment succeeds or fails
**Then** order state is updated consistently via webhook-safe processing
**And** successful payment shows confirmation with order reference.

### Story 3.4: Buyer Order History and Order Details

As a buyer,
I want to view my order history and individual order details,
So that I can track and manage past purchases.

**Acceptance Criteria:**

**Given** an authenticated buyer with orders
**When** the buyer opens order history and an order detail page
**Then** order states, totals, and timeline details are visible
**And** only the authorized buyer can access those orders.

## Epic 4: Post-Purchase Confidence and Issue Initiation

Deliver post-purchase tracking, issue initiation, policy-aligned return requests, and review submission.

### Story 4.1: Shipment Tracking Synchronization

As a buyer,
I want shipment status updates for my placed orders,
So that I stay informed after purchase.

**Acceptance Criteria:**

**Given** an order with shipment created
**When** Shiprocket status updates are received
**Then** storefront order tracking reflects current status
**And** status synchronization is eventually consistent across buyer and seller views.

### Story 4.2: Support Request Creation for Mismatch or Authenticity Concerns

As a buyer,
I want to raise a support request from an order,
So that I can get help for trust-related issues.

**Acceptance Criteria:**

**Given** a delivered or active order
**When** the buyer submits a concern with reason and evidence
**Then** a support case is created with linked order/listing context
**And** the buyer receives case confirmation and status visibility.

### Story 4.3: Return, Replacement, or Refund Request Flow

As a buyer,
I want to submit return/replacement/refund requests according to policy,
So that resolution paths are clear and fair.

**Acceptance Criteria:**

**Given** an order eligible under policy rules
**When** the buyer requests a resolution type
**Then** eligibility is validated and request state is recorded
**And** ineligible requests return clear policy-based messaging.

### Story 4.4: Verified Post-Purchase Ratings and Reviews

As a buyer,
I want to leave a review for completed orders,
So that future buyers can benefit from trust feedback.

**Acceptance Criteria:**

**Given** a completed order item
**When** the buyer submits a rating and review
**Then** the review is linked to verified purchase context
**And** moderation-safe display rules are applied for publication.

## Epic 5: Seller Onboarding and Listing Operations

Deliver seller onboarding and operational tooling for compliant listing management and order handling.

### Story 5.1: Seller Account Registration and Role Provisioning

As a seller,
I want to create a seller account,
So that I can start listing products on the marketplace.

**Acceptance Criteria:**

**Given** a new seller registration request
**When** required account information is submitted
**Then** a seller account is created with seller role permissions
**And** seller-only routes are protected by RBAC.

### Story 5.2: Seller Verification Submission Workflow

As a seller,
I want to submit identity/business verification details,
So that I can become a trusted verified seller.

**Acceptance Criteria:**

**Given** an authenticated seller
**When** verification information is submitted
**Then** submission status is tracked for ops review
**And** incomplete or invalid submissions are rejected with actionable errors.

### Story 5.3: Structured Listing Creation with Image Uploads

As a seller,
I want to create listings with required trust fields and images,
So that buyers can evaluate products transparently.

**Acceptance Criteria:**

**Given** a seller creating a listing
**When** required fields and images are submitted
**Then** listing data is validated for mandatory trust metadata
**And** listing remains unpublished until moderation decision.

### Story 5.4: Inventory Management and Seller Order Workspace

As a seller,
I want to manage inventory and process incoming orders,
So that I can operate reliably and avoid stock mismatches.

**Acceptance Criteria:**

**Given** seller listings and orders
**When** inventory or order status actions are performed
**Then** stock quantities and order states are updated consistently
**And** sellers can view current order pipeline in dashboard views.

### Story 5.5: Seller Order Notifications

As a seller,
I want notifications for order events,
So that I can act quickly on new and updated orders.

**Acceptance Criteria:**

**Given** a new order or relevant status change
**When** the event is processed
**Then** seller notification records are generated
**And** notification failures are retried with observable error logging.

## Epic 6: Trust Governance and Dispute Resolution

Deliver ops and support capabilities to maintain trust quality, resolve disputes, and enforce policies with full auditability.

### Story 6.1: Listing Moderation Queue and Completeness Review

As an operations reviewer,
I want to review listing completeness and trust fields before publish,
So that only compliant listings are visible to buyers.

**Acceptance Criteria:**

**Given** seller-submitted listings awaiting moderation
**When** an ops user reviews listing data
**Then** missing/invalid trust fields are flagged before publication
**And** moderation actions are restricted to authorized roles.

### Story 6.2: Approve, Reject, or Return Listing Decision Workflow

As an operations reviewer,
I want to approve, reject, or return listings for correction,
So that catalog quality remains consistent.

**Acceptance Criteria:**

**Given** a listing under review
**When** an ops decision is submitted
**Then** listing publication state updates according to decision
**And** seller receives decision outcome with correction notes when applicable.

### Story 6.3: Trust KPI Monitoring and Policy Enforcement

As an admin user,
I want dashboards for trust indicators and enforcement actions,
So that I can proactively manage trust risk.

**Acceptance Criteria:**

**Given** trust-related operational data
**When** admin views trust dashboards
**Then** verified ratio, authenticity complaints, and mismatch-return indicators are visible
**And** policy enforcement actions are logged with actor/time context.

### Story 6.4: Support Case Management and Resolution Execution

As a support agent,
I want to manage dispute cases through statuses and policy outcomes,
So that buyer and seller issues are resolved consistently.

**Acceptance Criteria:**

**Given** an active support case
**When** support updates status or resolution type
**Then** the case lifecycle is persisted with timestamped history
**And** policy-aligned outcomes (explanation/replacement/refund) are enforceable in workflow.

### Story 6.5: Case Outcome Communication and Audit Trail

As a support/ops team member,
I want buyer/seller communications and audit logs for trust-critical actions,
So that decisions are transparent and defensible.

**Acceptance Criteria:**

**Given** a moderation or dispute decision
**When** outcome is finalized
**Then** buyer and/or seller notifications are sent with clear status context
**And** audit logs capture actor, action, entity, and reason details.

## Epic 7: Referral and Influence Growth Loop

Deliver simple referral and attribution capabilities that reinforce trusted discovery growth.

### Story 7.1: Shareable Trust-Rich Product Links

As a buyer or advisor,
I want to share listing links externally,
So that others can discover verified Akik products with trust context.

**Acceptance Criteria:**

**Given** a public product page
**When** a user shares the listing link
**Then** the destination page remains public and trust-rich
**And** metadata previews support social sharing readability.

### Story 7.2: Referral Attribution for Sessions and Orders

As a marketplace operator,
I want to attribute sessions/orders to referral sources when available,
So that growth channels can be measured.

**Acceptance Criteria:**

**Given** a visitor arrives through a referral parameter/link
**When** the visitor creates a session and places an order
**Then** referral attribution is persisted to relevant analytics/order records
**And** attribution logic remains privacy-safe and resilient to partial data.
