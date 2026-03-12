# Story 1.1: Initialize Project from Approved Starter Template

Status: done

<!-- Note: Validation is optional. Run validate-create-story for quality check before dev-story. -->

## Story

As a development team,
I want the project initialized from the approved Next.js starter with core stack baseline,
so that implementation starts on a consistent, architecture-compliant foundation.

## Acceptance Criteria

1. Given the repository does not yet contain the runtime scaffold, when the project is initialized using the approved `create-next-app` command and baseline configs, then the codebase runs with TypeScript, App Router, Tailwind, and lint/type scripts.
2. Given the initialized project, when runtime and tooling are reviewed, then Node.js runtime baseline and package manager choice align with architecture decisions.
3. Given the initialized project, when baseline structure is verified, then starter files and folders align with architecture conventions and are ready for Prisma/Auth.js integration in subsequent stories.
4. Given this is a foundation story, when implementation is completed, then no unrelated domain features, tables, or integrations are prematurely implemented.

## Tasks / Subtasks

- [x] Initialize the app scaffold using architecture-approved command (AC: 1,2)
  - [x] Run starter generation in a clean temporary directory and copy scaffold into repository.
  - [x] Ensure generated app uses App Router and TypeScript by default.
- [x] Set runtime and toolchain baseline (AC: 2)
  - [x] Set Node.js baseline to `>=22.2.0` in project guidance (`README.md` and `.nvmrc`).
  - [x] Add scripts for `dev`, `build`, `lint`, and `typecheck` in `package.json`.
- [x] Align project structure with architecture conventions (AC: 3)
  - [x] Ensure `src/app` route structure exists and is compatible with route groups to be added later.
  - [x] Keep shared folders ready for later stories (`src/features`, `src/lib`, `src/server`, `src/types`) without implementing business logic now.
- [x] Add baseline environment and quality scaffolding (AC: 1,3)
  - [x] Add `.env.example` placeholders required for later Prisma/Auth.js/payment/shipping integration.
  - [x] Ensure lint config is present and executable.
- [x] Enforce scope boundaries for Story 1.1 (AC: 4)
  - [x] Do not implement auth flows, Prisma schema, checkout, or seller/admin functionality.
  - [x] Do not create application domain tables/entities in this story.
- [x] Validate startup and static checks (AC: 1,2)
  - [x] Run `npm install` (fallback because `pnpm` is unavailable in this environment).
  - [x] Run `npm run lint`.
  - [x] Run `npm run typecheck`.
  - [x] Run `npm run build`.
  - [x] Run `npm run dev -- --hostname 127.0.0.1 --port 3010` startup verification.

## Dev Notes

This story is strictly infrastructure initialization and baseline conformance.

- Build only the starter and baseline configuration required to unblock subsequent stories.
- Do not add domain behavior or API routes beyond starter defaults.
- Keep future architecture decisions intact (Prisma/Auth.js integrations are in later stories).

### Technical Requirements

- Framework: Next.js App Router with TypeScript.
- Runtime baseline: Node.js `22.2+`.
- Package manager: `pnpm`.
- Styling baseline: Tailwind CSS.
- Output must be deployable on Vercel and compatible with Neon Postgres in later setup.

### Architecture Compliance

- Follow architecture decision: Story 1.1 must initialize from official starter.
- Respect boundaries: no early implementation of domain services, integrations, or data models.
- Preserve naming and structure patterns that future stories depend on.

### Library and Framework Requirements

- Next.js starter via `create-next-app` with `--app --ts --tailwind --eslint --use-pnpm`.
- Keep Prisma/Auth.js as planned dependencies for upcoming stories (do not force implementation here).
- Use stable official docs for command flags and setup behavior.

### File Structure Requirements

Expected minimum scaffold after this story:

- `package.json`, `pnpm-lock.yaml`
- `next.config.*`, `tsconfig.json`, lint config
- `src/app/layout.tsx`, `src/app/page.tsx`, `src/app/globals.css`
- `.env.example`

Additional preparatory directories may be created if empty and intentional:

- `src/features/`
- `src/lib/`
- `src/server/`
- `src/types/`

### Testing Requirements

Minimum verification for this story:

- `pnpm lint` passes
- `pnpm build` passes
- App starts with `pnpm dev`

Document command outputs or failures in Debug Log References.

### Project Structure Notes

- This story defines the baseline only; all feature work remains in later stories.
- Any deviation from architecture folder conventions must be justified in completion notes.

### References

- [epics.md](/Users/akibshaikh/project/stone/_bmad-output/planning-artifacts/epics.md#L182)
- [architecture.md](/Users/akibshaikh/project/stone/_bmad-output/planning-artifacts/architecture.md#L72)
- [architecture.md](/Users/akibshaikh/project/stone/_bmad-output/planning-artifacts/architecture.md#L81)
- [architecture.md](/Users/akibshaikh/project/stone/_bmad-output/planning-artifacts/architecture.md#L216)
- [Next.js create-next-app docs](https://nextjs.org/docs/app/api-reference/create-next-app)
- [Next.js App Router docs](https://nextjs.org/docs/app)
- [Node.js release schedule](https://nodejs.org/en/about/releases/)
- [Prisma Migrate getting started](https://www.prisma.io/docs/orm/prisma-migrate/getting-started)

## Dev Agent Record

### Agent Model Used

GPT-5 Codex

### Debug Log References

- `npx create-next-app@latest /tmp/stone-bootstrap --ts --eslint --tailwind --app --use-npm --import-alias "@/*" --yes`
- `rsync -a --exclude='.git' --exclude='.next' --exclude='node_modules' /tmp/stone-bootstrap/ ./`
- `npm install`
- `npm run lint`
- `npm run typecheck`
- `npm run build`
- `npm run dev -- --hostname 127.0.0.1 --port 3010`

### Completion Notes List

- Scaffold completed from official Next.js starter in a clean temp directory and merged into repository root.
- Project aligned to `src/app` structure and architecture-ready directories were created (`src/features`, `src/lib`, `src/server`, `src/types`).
- Runtime/tooling baseline updated: Node engine gate (`>=22.2.0`), `.nvmrc`, lint/build/typecheck scripts, and `.env.example`.
- Build initially failed due remote Google Fonts fetch in restricted environment; switched to local/system font setup in `src/app/layout.tsx` and `src/app/globals.css`.
- Story scope preserved: no domain features, auth flows, Prisma schema, or business integrations were implemented.
- Code review follow-up fixes applied: generated `pnpm-lock.yaml`, added `packageManager` metadata, updated Node type package baseline, and corrected `.gitignore`/story consistency gaps.

### File List

- .env.example
- .nvmrc
- .gitignore
- README.md
- eslint.config.mjs
- next-env.d.ts
- next.config.ts
- package-lock.json
- pnpm-lock.yaml
- package.json
- postcss.config.mjs
- public/file.svg
- public/globe.svg
- public/next.svg
- public/vercel.svg
- public/window.svg
- src/app/favicon.ico
- src/app/globals.css
- src/app/layout.tsx
- src/app/page.tsx
- src/features/
- src/lib/
- src/server/
- src/types/
- tsconfig.json
- _bmad-output/implementation-artifacts/1-1-initialize-project-from-approved-starter-template.md

## Change Log

- 2026-03-12: Completed Story 1.1 starter implementation, baseline configuration, and validation runbook updates.
- 2026-03-12: Addressed code review findings (package manager metadata/lockfile, Node types alignment, and ignore-rule/story consistency fixes).

## Senior Developer Review (AI)

### Outcome

Approve

### Summary

- Fixed all identified High and Medium findings from adversarial review.
- Verified package-manager alignment by adding `packageManager` metadata and generating `pnpm-lock.yaml`.
- Updated `.gitignore` to avoid excluding `next-env.d.ts`.
- Aligned `@types/node` with the Node 22 runtime baseline.
- Revalidated with `npm run lint`, `npm run typecheck`, and `npm run build` (all passing).

### Action Items

- [x] Resolve lockfile/package-manager consistency.
- [x] Resolve Node type/runtime version alignment.
- [x] Remove problematic ignore rule for `next-env.d.ts`.
- [x] Revalidate full quality gates after fixes.
