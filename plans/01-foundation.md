# Phase 1: Foundation

**Goal:** a clean, typed project that every later phase builds on.

## Tasks

1. Scaffold Vite + React + TypeScript (strict) at the repo root
2. Add ESLint (flat config), Prettier, Vitest; wire npm scripts from SETUP.md
3. Create the folder structure from ARCHITECTURE.md
4. `styles/tokens.css`: colors, type scale, spacing, motion tokens from DESIGN_DECISIONS.md
5. `styles/global.css`: reset, base typography, focus ring, selection color
6. Install and register fonts (@fontsource): Outfit, Inter, JetBrains Mono
7. `types/content.ts`: `Profile`, `SkillGroup`, `Experience`, `Project`, `Education`, `Achievement`
8. `content/*.ts`: fill from docs/CONTENT.md
9. `lib/gsap.ts` (register ScrollTrigger) and `lib/lenis.ts` (Lenis + ScrollTrigger sync)
10. `app/router.tsx`: `/` and `/projects/:slug` (placeholder pages)
11. Initialize git, `.gitignore`, first commit
12. Spike: eye zoom, iris, warp and planet landing are done in `prototypes/landing-concept.html`. Split-open spike still to do before Phase 5.

## Acceptance

- [ ] `npm run dev` shows a black page with the name in Outfit
- [ ] Tokens visible in DevTools on `:root`
- [ ] Content test: every project has a unique slug and required fields
- [ ] Lint, build and test pass
