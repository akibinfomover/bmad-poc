# Story 2.1: SEO-Ready Category and Product Detail Pages

Status: ready-for-dev

<!-- Note: Validation is optional. Run validate-create-story for quality check before dev-story. -->

## Story

As a buyer or advisor,
I want to discover and view product listings through SEO-optimized category and product pages,
So that I can find trust-rich Akik listings from search engines and social links.

## Acceptance Criteria

1. Given a user opens a category page URL, when the page loads, then core content is server-rendered with canonical metadata and product structured data.
2. Given a user opens a product detail page URL, when the page loads, then product information is server-rendered with rich metadata and structured data.
3. Given a product listing, when structured data is generated, then it follows schema.org Product standards and remains machine-readable.
4. Given a category or product page, when metadata is rendered, then title, description, and canonical URLs are present and standards-compliant.
5. Given a user shares a product link, when the link is previewed on social platforms, then rich previews with product images and descriptions are displayed.

## Tasks / Subtasks

- [ ] Create database schema for product catalog (AC: 1,2,3,4,5)
   - [ ] Define Prisma models for Category, Product, and related entities
   - [ ] Create migration for catalog schema evolution
   - [ ] Ensure models support required SEO metadata fields
- [ ] Implement server-rendered category page (AC: 1,4)
   - [ ] Create `/app/categories/[slug]/page.tsx` with server-side rendering
   - [ ] Implement category data fetching with `getServerSideProps` or equivalent
   - [ ] Add canonical metadata, title, and description rendering
   - [ ] Ensure page loads with core content server-rendered
- [ ] Implement server-rendered product detail page (AC: 2,3,4,5)
   - [ ] Create `/app/products/[slug]/page.tsx` with server-side rendering
   - [ ] Implement product data fetching with required fields for structured data
   - [ ] Add product structured data in JSON-LD format
   - [ ] Implement rich metadata for social sharing (Open Graph, Twitter Cards)
- [ ] Implement structured data generation (AC: 3)
   - [ ] Create utility functions for generating schema.org Product structured data
   - [ ] Ensure structured data includes required fields: name, description, image, offers, etc.
   - [ ] Validate structured data remains machine-readable across releases
- [ ] Add SEO metadata components (AC: 1,2,4,5)
   - [ ] Create reusable metadata components for title, description, canonical URLs
   - [ ] Implement Open Graph and Twitter Card meta tags
   - [ ] Ensure metadata is standards-compliant and consistent
- [ ] Add integration tests for SEO functionality (AC: 1,2,3,4,5)
   - [ ] Test server-side rendering of category and product pages
   - [ ] Verify structured data generation and format
   - [ ] Test metadata presence and correctness
   - [ ] Run `npm run test`, `npm run lint`, and `npm run typecheck`

## Dev Notes

### Story Foundation

- Source story definition: Epic 2 Story 2.1.
- Business objective: Enable SEO-driven discovery of trust-rich Akik listings for buyers and advisors.
- Scope: Server-rendered category and product pages with proper SEO metadata and structured data.
- Out of scope: Advanced filtering/sorting (Story 2.2), search functionality (Story 2.2), trust metadata display (Story 2.3).

### Technical Requirements

- Maintain existing stack/patterns:
   - Next.js App Router with server-side rendering
   - TypeScript for type safety
   - Prisma for database access
   - Tailwind CSS for styling
- FR/NFR alignment:
   - FR5 catalog browsing by category
   - FR9 product detail page access
   - NFR1 page-load performance targets
   - NFR19 structured data standards compliance
- Performance targets: p95 page-load time <= 3.0 seconds on mobile 4G
- SEO requirements: canonical URLs, structured data, social preview support

### Architecture Compliance

- Follow current project boundaries:
   - Pages in `src/app/*` using Next.js App Router
   - Database models in `prisma/schema.prisma`
   - Shared utilities in `src/lib/*`
   - Components in `src/components/*`
- Preserve existing patterns:
   - Server-side rendering for SEO-critical pages
   - Consistent metadata patterns
   - Error handling and validation
- Maintain separation of concerns between data fetching, rendering, and SEO

### Library and Framework Requirements

- Continue with existing Next.js App Router patterns
- Use Prisma for database access and migrations
- Implement structured data following schema.org standards
- Use existing styling approach (Tailwind CSS)
- Follow existing error handling and validation patterns

### File Structure Requirements

Expected touched areas (indicative):

- `prisma/schema.prisma` - Add Category and Product models
- `prisma/migrations/*` - Create migration for catalog schema
- `src/app/categories/[slug]/page.tsx` - Category page implementation
- `src/app/products/[slug]/page.tsx` - Product detail page implementation
- `src/lib/seo/` - SEO utilities and structured data generation
- `src/components/seo/` - Reusable SEO metadata components
- `tests/integration/*seo*` - Integration tests for SEO functionality

### Testing Requirements

Minimum test matrix:

- Positive path:
   - Category page server-side rendering with metadata
   - Product page server-side rendering with structured data
   - Structured data generation and format validation
   - Metadata presence and correctness
- Negative/security path:
   - Invalid category/product slugs return appropriate errors
   - Missing data handled gracefully
   - Structured data validation failures caught
- Performance checks:
   - Page load times meet targets
   - Server-side rendering performance acceptable
- Regression checks:
   - Existing auth and account functionality unaffected
   - lint + typecheck remain clean

### Previous Story Intelligence

From Epic 1 stories (all done):

- Authentication patterns established - ensure public pages don't require auth
- Database migration workflow established - follow same patterns
- Error handling patterns established - reuse for catalog errors
- Testing infrastructure established - extend for SEO tests

### Project Structure Notes

- No `project-context.md` file found in repository scan.
- Git repository metadata not available in workspace root; git-intelligence context unavailable.
- Existing codebase uses consistent patterns that should be extended for catalog functionality.

### References

- [epics.md](/Users/akibshaikh/project/stone/_bmad-output/planning-artifacts/epics.md)
- [prd.md](/Users/akibshaikh/project/stone/_bmad-output/planning-artifacts/prd.md)
- [architecture.md](/Users/akibshaikh/project/stone/_bmad-output/planning-artifacts/architecture.md)
- [schema.prisma](/Users/akibshaikh/project/stone/prisma/schema.prisma)

## Dev Agent Record

### Agent Model Used

GPT-5 Codex

### Debug Log References

- Story targeted from explicit user input: `2-1-seo-ready-category-and-product-detail-pages`
- Context loaded from sprint status + Epic/PRD/Architecture artifacts + completed Epic 1 stories
- Git intelligence unavailable (`not a git repository` in workspace root)
- `npm run test`
- `npm run lint`
- `npm run typecheck`

### Completion Notes List

- Generated implementation-ready story with SEO focus, server-rendering requirements, and structured data specifications.
- Added continuity constraints from Epic 1 patterns and established workflows.
- Included explicit acceptance criteria for server-side rendering, metadata, and structured data compliance.
- Defined database schema requirements for Category and Product models.
- Specified performance targets and SEO standards alignment.
- Outlined comprehensive testing strategy for SEO functionality.

### File List

- \_bmad-output/implementation-artifacts/2-1-seo-ready-category-and-product-detail-pages.md
- \_bmad-output/implementation-artifacts/sprint-status.yaml

## Change Log

- 2026-03-12: Created Story 2.1 with SEO-ready category and product detail page requirements; status set to `ready-for-dev`.

## Senior Developer Review (AI)

### Reviewer

GPT-5 Codex

### Date

2026-03-12

### Outcome

Ready for Development

### Summary

Story is well-defined with clear SEO requirements and technical specifications. Ready for implementation following established patterns from Epic 1.

### Findings

- [ ] [Low] Consider adding specific performance monitoring requirements for page load times.
- [ ] [Low] May need to define image optimization strategy for product images in structured data.
- [ ] [Low] Consider accessibility requirements for SEO content and structured data.

### Acceptance Criteria Coverage

- AC1: Well-defined for category page server-side rendering and metadata.
- AC2: Well-defined for product page server-side rendering and structured data.
- AC3: Clear requirements for schema.org compliance.
- AC4: Comprehensive metadata requirements specified.
- AC5: Social sharing preview requirements included.

### Recommendations

- Follow existing Next.js App Router patterns for server-side rendering
- Reuse established database migration and testing workflows
- Ensure structured data validation is part of CI/CD pipeline
- Consider implementing performance monitoring for SEO pages
