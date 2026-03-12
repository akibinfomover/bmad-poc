---
stepsCompleted:
  - step-01-init
  - step-02-discovery
  - step-02b-vision
  - step-02c-executive-summary
  - step-03-success
  - step-04-journeys
  - step-05-domain
  - step-06-innovation
  - step-07-project-type
  - step-08-scoping
  - step-09-functional
  - step-10-nonfunctional
  - step-11-polish
inputDocuments:
  - /Users/akibshaikh/project/stone/_bmad-output/planning-artifacts/product-brief-stone-2026-03-12.md
documentCounts:
  briefs: 1
  research: 0
  brainstorming: 0
  projectDocs: 0
workflowType: 'prd'
classification:
  projectType: web_app
  domain: general
  complexity: low
  projectContext: greenfield
---

# Product Requirements Document - stone

**Author:** Akibshaikh
**Date:** 2026-03-12

## Executive Summary

stone is a trust-first web marketplace for authentic Akik (Agate) stones and related jewelry products. It is built for users who face high uncertainty when buying gemstones online, especially around authenticity, price-quality fairness, and listing reliability.

The product solves a confidence gap, not just a catalog gap: users currently depend on seller claims without consistent proof, which leads to purchase hesitation, returns, and trust erosion. stone addresses this through verification-first listing standards, transparent product metadata, and a purchase flow designed to reduce authenticity risk from discovery through delivery.

Primary value is delivered to individual spiritual/astrological buyers and jewelry/gift buyers who need authenticity assurance without gemological expertise. Secondary value extends to resellers and collectors through consistent quality signals and trusted sourcing context.

### What Makes This Special

stone differentiates by making authenticity verification a first-class product layer rather than a marketing claim. Each listing is designed to provide verifiable trust signals (seller verification, stone verification/cert context, quality attributes, and use-case guidance) before checkout, enabling informed decisions with lower perceived risk.

The core insight is that gemstone commerce conversion is constrained by trust friction. When users can validate authenticity and understand price-quality logic pre-purchase, they complete checkout with confidence and are more likely to repeat purchase and refer others.

## Project Classification

- Project Type: web_app
- Domain: general
- Complexity: low
- Project Context: greenfield

## Success Criteria

### User Success

stone is successful for users when trust friction is removed from gemstone buying and users can complete purchase decisions confidently.

Core user success criteria:
- Users can verify authenticity signals (seller verification, stone verification/cert context, quality attributes) before checkout.
- Users understand price-quality rationale from product metadata (type, weight, grade, origin/use context).
- Delivered product quality and appearance match listing expectations.
- Users complete purchase without requiring offline validation from third parties.

Primary user success indicators:
- Repeat purchase behavior from first-time buyers
- Positive trust-centered reviews (authenticity, transparency, match-to-listing)
- Referral behavior to family, peers, astrologers, and jewelers
- Low return/refund rate related to mismatch or authenticity concerns

### Business Success

3-month validation success:
- 100-300 successful orders
- 2%-4% visitor-to-buyer conversion
- <5% return rate
- >=10% repeat purchase rate
- CAC <30% of average product value
- 10-20 verified suppliers actively listed

12-month scale success:
- 5,000-10,000 annual orders
- INR 20L-50L monthly GMV
- 25%-35% repeat purchase rate
- 100+ verified suppliers
- 20,000+ registered users
- Recognized trust-first Akik marketplace positioning

### Technical Success

MVP technical reliability focuses on trust-critical commerce paths:

- Availability: >=99.5% monthly uptime
- Catalog and listing performance: key listing pages load in <=3.0s on typical mobile networks
- Search/filter responsiveness: <=1.5s p95 response for core browse/filter actions
- Checkout reliability: >=95% checkout completion for users who start checkout
- Order tracking reliability: shipment status updates visible and current for active orders
- Data quality integrity: verified listing metadata (type/weight/grade/pricing/verification fields) required and consistently structured

### Measurable Outcomes

Trust outcomes:
- Return rate due to quality mismatch/authenticity concern stays below 5%
- Majority of reviews on verified listings explicitly confirm trust in received product quality

Commerce outcomes:
- Conversion stays within 2%-4% in early stage and improves through trust UX refinements
- Repeat purchase reaches >=10% in early stage and >=25% at scale

Supply outcomes:
- Verified active supplier count reaches >=10 in MVP validation window and scales to 100+

## Product Scope

### MVP - Minimum Viable Product

- Verified stone listings with required metadata and trust fields
- Trust and verification layer (verified seller, verification proof/cert context)
- Catalog browsing and filtering (price, weight, type, use case)
- Secure checkout (cart, address, payment, confirmation)
- Order tracking with shipping visibility
- Basic seller dashboard (listing upload, inventory, order view)

### Growth Features (Post-MVP)

- Video authentication at listing level
- Lab certification integrations
- Verified buyer review enhancements
- Improved search precision and richer filters
- Trust UX optimizations from behavioral data

### Vision (Future)

- International supplier expansion
- Collector-oriented marketplace experiences
- Rare stone auction workflows
- Custom jewelry creation workflows
- Subscription offerings for astrologers/jewelers

## User Journeys

### Journey 1: Spiritual Seeker - Trust-First Purchase (Primary Success Path)

Aamir (38), a working professional, receives an astrologer recommendation to wear Akik. He has bought stones before and felt uncertain about authenticity. He opens stone with one goal: buy once, but buy right.

He lands on a curated Akik category page and immediately sees verification signals. He filters by use case (spiritual), weight range, and budget. On a product page, he reviews stone type, origin, grade, and verification/cert context. The trust checkpoint is clear: he understands why this stone costs what it does.

He checks out, tracks delivery, receives the product, and compares it with listing photos/specs. It matches. His anxiety turns into confidence. He later returns for a second purchase and refers the platform to a family member.

### Journey 2: Jewelry Buyer / Gift Shopper - Visual Confidence Path (Primary Edge Path)

Neha (29) wants a meaningful gift with aesthetic value. She is less technical about gemstones but highly sensitive to product mismatch risk.

She discovers stone via social content, browses jewelry-ready Akik products, and filters by style, price, and gifting use case. She compares multiple listings and focuses on image quality, authenticity tag, and return clarity.

At checkout, she hesitates once due to fear that the delivered item might look different. The platform's clear verification and expectations reduce uncertainty. She completes purchase. Delivery matches listing visuals and quality. She leaves a positive review centered on authenticity and listing accuracy.

### Journey 3: Small Jewelry Reseller - Reliable Supply Path (Secondary Commercial Path)

Rizwan (34), a local jewelry reseller, needs consistent access to genuine Akik inventory. His business risk is high: one fake batch can damage customer trust.

He joins as a repeat buyer, filters by stone type/grade, compares supplier credibility signals, and places recurring orders in manageable quantities. He values stable quality, predictable delivery, and transparent pricing logic more than discounts alone.

When one shipment appears delayed, he tracks status and contacts support. The issue is resolved quickly with clear updates. He continues purchasing, moving part of his sourcing from informal channels to stone due to reliability.

### Journey 4: Seller - Verified Listing Operations Path (Supply Enablement)

Farhan (41), a trusted stone seller, wants access to serious buyers but needs a straightforward way to list verified products.

He signs in to the seller dashboard, uploads listings, enters required structured fields (type, weight, grade, origin, verification details), and submits products for verification visibility. Incomplete listing fields are flagged before publish, reducing low-quality catalog entries.

Once listed, he monitors orders and inventory. As verified status and positive delivery outcomes improve trust, his conversion improves. He learns that transparency is not optional platform policy; it is the main driver of buyer confidence and repeat sales.

### Journey 5: Marketplace Admin / Operations - Trust Governance Path

Sara (operations lead) is responsible for marketplace trust quality. She reviews incoming listings for metadata completeness and verification standards.

She identifies weak listings (missing verification context, poor structured details) and routes them for correction before exposure. She monitors key trust indicators: mismatch-related returns, authenticity complaints, and verified-product ratio.

When a seller repeatedly fails listing quality requirements, she enforces corrective policy actions. Her work keeps the catalog trustworthy and protects brand credibility as the marketplace scales.

### Journey 6: Support / Dispute Agent - Confidence Recovery Path

Imran (support specialist) handles post-purchase issues where trust can break down quickly.

A buyer reports that delivered color tone seems different from expectation. Imran retrieves order details, listing metadata, and verification context, then compares fulfillment evidence and customer claim. He provides a clear resolution path (explanation, replacement, or return per policy).

The goal is not only issue closure but trust restoration. Fast, evidence-backed support prevents churn and preserves referral potential.

### Journey 7: Advisor / Astrologer Referrer - Influence Path

Maulana Yusuf (astrological advisor) influences gemstone buying decisions for many individuals.

He recommends stone to clients because listing trust signals are clear and product data is interpretable for non-experts. Clients can self-serve with confidence rather than repeatedly returning for basic validation questions.

As client outcomes remain consistent (authenticity confidence + delivery match), advisor trust in the platform increases, creating a referral loop that lowers acquisition friction.

### Journey Requirements Summary

These journeys reveal required capability areas:

- Trust Infrastructure:
  - Verified seller status, stone verification/cert context, required listing metadata, trust checkpoint before checkout
- Discovery & Decision Support:
  - Purpose-based and attribute-based filtering, high-quality product presentation, transparent price-quality context
- Commerce Core:
  - Secure checkout, clear order confirmation, reliable tracking, policy-backed returns/dispute handling
- Supply Operations:
  - Seller dashboard with structured data requirements, inventory/order management, listing quality gates
- Marketplace Governance:
  - Admin review workflows, quality enforcement, trust KPI monitoring, corrective seller actions
- Support Recovery:
  - Case tooling to compare claim vs listing/order evidence, resolution workflows for mismatch/authenticity concerns
- Growth Loop:
  - Review capture, referral signals, advisor influence pathways, repeat-purchase reinforcement

## Web App Specific Requirements

### Project-Type Overview

stone will use a hybrid web architecture (SEO-friendly MPA behavior with SPA-like interactions) to balance discoverability and user experience.
The implementation direction is Next.js (App Router) with server-rendered public discovery pages and client-side interactivity where needed for conversion-focused flows.

Primary page model:
- Home
- Category pages
- Stone detail pages
- Cart
- Checkout
- User account
- Seller dashboard

### Technical Architecture Considerations

Architecture model:
- SSR/hybrid rendering for discoverability and performance on public pages
- Client-side state and interactions for cart, filters, and account workflows
- Separation of buyer-facing storefront and authenticated seller/admin operational surfaces

Performance and reliability:
- Server-rendered product and category pages for SEO and first meaningful load
- Fast client interactions for browse/filter and checkout completion
- Real-time-lite updates for inventory and order status events (no heavy streaming required in MVP)

Browser strategy:
- Support modern evergreen browsers only:
  - Chrome: last 2 major versions
  - Edge: last 2 versions
  - Safari: last 2 versions
  - Firefox: last 2 versions
- Explicitly out of support:
  - Internet Explorer
  - very old Android browsers

### Browser Support Matrix

- Chrome: latest -1, latest
- Edge: latest -1, latest
- Safari: latest -1, latest
- Firefox: latest -1, latest
- Legacy browser fallback: graceful unsupported notice for non-target clients

### Responsive Design Requirements

- Mobile-first responsive layout for discovery and checkout flows
- Breakpoint behavior optimized for:
  - mobile browsing and filters
  - tablet product comparison
  - desktop detail exploration and seller operations
- Core conversion actions (add to cart, checkout CTA, trust indicators) must remain prominent across breakpoints

### Performance Targets

- Public discovery pages optimized for fast indexable load
- Product/category pages aligned to high SEO performance expectations
- Client interactions (filtering/cart updates) designed for low-latency perceived response
- Checkout flow tuned for minimal interaction friction and high completion reliability

### SEO Strategy

SEO priority level: HIGH.

Indexable priority pages:
- Homepage
- Category pages
- Stone detail pages
- (future) educational content pages

Technical SEO requirements:
- Server-rendered metadata
- Canonical URLs
- Product structured data
- Semantic headings/content hierarchy
- Clean crawlable navigation
- Performance optimization for search ranking signals

Keyword direction examples:
- original akik stone
- yemeni akik price
- sulemani akik benefits
- akik stone

### Accessibility Level

Target standard: WCAG 2.1 AA for core flows.

Mandatory accessibility coverage:
- Product browsing and filtering
- Cart and checkout
- Forms and validation states
- Global navigation and key CTAs

Baseline implementation requirements:
- Sufficient color contrast
- Full keyboard navigation for key actions
- Alt text for product/trust imagery
- Accessible labels, errors, and form controls
- Focus visibility and predictable interaction order

### Implementation Considerations

MVP real-time scope (basic only):
- Inventory status updates on sale
- Order status updates
- Seller order notifications

Explicitly out of MVP real-time scope:
- Live chat
- Live bidding
- Real-time auction mechanics

This project-type strategy directly supports stone's trust-first differentiator by maximizing discoverability (SEO), clarity (SSR metadata-rich pages), and conversion confidence (fast, accessible, reliable buyer flows).

## Project Scoping & Phased Development

### MVP Strategy & Philosophy

**MVP Approach:** Problem-solving MVP (trust validation first)
stone's MVP is designed to prove one core hypothesis quickly: if buyers can validate authenticity and understand price-quality clearly, they will complete purchases with confidence and return.

**Resource Requirements:** Lean cross-functional team
- 1 Frontend Engineer
- 1 Backend Engineer
- 1 Fullstack Engineer (shared QA automation support)
- 1 Product/UX Designer (shared or part-time)
- 1 Operations/Support Lead (part-time, trust and dispute workflows)

### MVP Feature Set (Phase 1)

**Core User Journeys Supported:**
- Spiritual buyer trust-first purchase flow
- Jewelry/gift buyer visual-confidence flow
- Seller listing and order management flow
- Admin trust governance flow
- Support dispute-resolution flow

**Must-Have Capabilities:**
- Verified listings with structured trust metadata
- Verification layer (seller badge, proof/cert context)
- Purpose and attribute-based browse/filter
- Secure checkout and order confirmation
- Order tracking updates
- Basic seller dashboard
- Admin moderation for listing quality control
- Support workflow for mismatch/authenticity claims

### Post-MVP Features

**Phase 2 (Post-MVP / Growth):**
- Listing-level video authentication
- Lab certification integrations
- Enhanced verified buyer review mechanisms
- Deeper search/filter capabilities
- Trust UX optimization based on behavior and funnel analytics

**Phase 3 (Expansion):**
- International supplier onboarding
- Collector marketplace experiences
- Rare-stone auction mechanics
- Custom jewelry workflows
- Subscription offerings for astrologers/jewelers and repeat professional buyers

### Risk Mitigation Strategy

**Technical Risks:** Verification data quality and listing consistency
- Mitigation:
  - Required metadata schema and publish-time validation gates
  - Admin moderation checks for trust-critical fields
  - Structured seller onboarding with quality SOPs
  - Ongoing data quality audits and exception dashboards

**Market Risks:** Trust claim credibility versus incumbent channels
- Mitigation:
  - Evidence-first listing presentation (not marketing-only claims)
  - Early review strategy centered on authenticity confidence
  - Strong return/dispute handling to protect first-purchase trust
  - Advisor/jeweler referral validation loops

**Resource Risks:** Supplier onboarding and operational overhead
- Mitigation:
  - Start with limited verified supplier cohort
  - Standardized onboarding templates and checklist automation
  - Prioritize core trust/commerce flows over non-essential features
  - Stage growth features only after MVP trust and conversion gates are met

## Functional Requirements

### Buyer Identity & Access

- FR1: Buyers can create an account using email or phone-based verification.
- FR2: Buyers can sign in and sign out securely.
- FR3: Buyers can recover account access through a password reset or equivalent recovery flow.
- FR4: Buyers can view and update their profile and default shipping details.

### Product Catalog & Discovery

- FR5: Buyers can browse Akik products by category.
- FR6: Buyers can search products using keyword queries.
- FR7: Buyers can filter products by price, weight, type, and use case.
- FR8: Buyers can sort product listings by relevance and price.
- FR9: Buyers can view a product detail page for each listing.

### Trust & Verification Experience

- FR10: Buyers can view seller verification status on product listings.
- FR11: Buyers can view stone verification/certification context on product listings.
- FR12: Buyers can view structured trust metadata including type, weight, grade, and origin (when available).
- FR13: Buyers can view transparent pricing context tied to product attributes.
- FR14: Buyers can access trust-related guidance content that helps evaluate listing authenticity signals.

### Cart & Checkout

- FR15: Buyers can add products to cart from listing and detail pages.
- FR16: Buyers can update quantity or remove products from cart before checkout.
- FR17: Buyers can complete checkout with shipping details and selected payment method.
- FR18: Buyers can pay using supported payment options (UPI/card and optional COD if enabled).
- FR19: Buyers can receive order confirmation after successful checkout.
- FR20: Buyers can view order history and order details from their account.

### Order Tracking & Post-Purchase

- FR21: Buyers can track shipment status for placed orders.
- FR22: Buyers can raise support requests for mismatch or authenticity concerns.
- FR23: Buyers can request return/replacement/refund according to policy.
- FR24: Buyers can submit post-purchase ratings/reviews on completed orders.

### Seller Onboarding & Listing Management

- FR25: Sellers can register and create a seller account.
- FR26: Sellers can submit identity/business verification information.
- FR27: Sellers can create product listings with required structured fields.
- FR28: Sellers can upload multiple product images per listing.
- FR29: Sellers can manage inventory quantity per listing.
- FR30: Sellers can view and manage incoming orders.
- FR31: Sellers can receive order status notifications.

### Trust Governance & Operations

- FR32: Admin/operations users can review listing completeness before publication.
- FR33: Admin/operations users can approve, reject, or return listings for correction.
- FR34: Admin/operations users can enforce trust-quality policies for non-compliant sellers.
- FR35: Admin/operations users can monitor trust-critical indicators (verified ratio, authenticity complaints, mismatch returns).

### Support & Dispute Resolution

- FR36: Support agents can access order, listing, and verification context for reported issues.
- FR37: Support agents can record and manage dispute cases through defined status stages.
- FR38: Support agents can execute policy-aligned resolutions (explanation/replacement/refund).
- FR39: Support agents can communicate case outcomes to buyers and sellers.

### Referral & Influence Loop

- FR40: Buyers can share product links externally for referral/influence workflows.
- FR41: The platform can attribute new buyer sessions/orders to referral sources when available.
- FR42: Advisor/influencer user journeys can be supported through public, trust-rich listing pages without requiring advisor account dependency.

## Non-Functional Requirements

### Performance

- NFR1: Public catalog and product detail pages must achieve p95 page-load time <= 3.0 seconds on typical mobile 4G conditions.
- NFR2: Core browse/filter interactions must return results at p95 <= 1.5 seconds under expected MVP traffic.
- NFR3: Checkout flow service response for critical actions (address submit, payment initiation, order confirmation) must complete at p95 <= 2.0 seconds excluding third-party payment network latency.
- NFR4: The system must maintain stable user experience under expected concurrent MVP usage without functional degradation of trust-critical flows (listing view, checkout, tracking).

### Security

- NFR5: All user and seller authentication data must be protected in transit and at rest using industry-standard encryption.
- NFR6: Role-based access control must enforce separation of buyer, seller, support, and admin capabilities.
- NFR7: Payment processing must be handled through compliant external payment providers; the platform must not store raw payment card data.
- NFR8: Trust-critical actions (listing approval/rejection, dispute resolution decisions, seller verification changes) must produce auditable event logs.
- NFR9: Sensitive personal and order data must only be accessible to authorized roles with least-privilege principles.

### Scalability

- NFR10: System architecture must support growth from MVP traffic to at least 10x order volume without full platform re-architecture.
- NFR11: Catalog read paths must be horizontally scalable to handle traffic spikes from SEO-driven discovery.
- NFR12: Background processing for order updates, notifications, and moderation workflows must be decoupled from user-facing request latency.

### Accessibility

- NFR13: Core buyer and seller flows (discovery, product detail, cart, checkout, login, listing management) must conform to WCAG 2.1 AA.
- NFR14: All core interactions must be keyboard navigable with visible focus states.
- NFR15: Product/trust imagery must include meaningful alternative text where applicable.
- NFR16: Forms must provide accessible labels, validation feedback, and error recovery guidance.

### Integration

- NFR17: External integrations (payment gateway, shipping/tracking providers) must include retry, timeout, and fallback handling for transient failures.
- NFR18: Integration failures must be surfaced with user-safe messaging and internal observability signals for support follow-up.
- NFR19: Product structured data outputs for SEO must remain machine-readable and standards-compliant across release cycles.
- NFR20: Notification and status synchronization across storefront, seller dashboard, and support tooling must preserve eventual consistency for order state.
