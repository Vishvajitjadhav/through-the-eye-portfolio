# Setup

## Prerequisites

- Node.js 22 LTS or newer
- npm 10+

## Commands

```bash
npm install        # install dependencies
npm run dev        # start dev server at http://localhost:5173
npm run build      # type-check and build for production
npm run preview    # preview the production build
npm run lint       # ESLint
npm run format     # Prettier
npm run test       # Vitest
```

## Dependencies

Packages are added in the phase that first uses them, so nothing sits unused. Exact versions are in `package.json`.

### Runtime

| Package | Why | Phase |
|---|---|---|
| `react`, `react-dom` | UI | 1 |
| `react-router` | Routes, including `/projects/:slug` | 1 |
| `gsap` | Scroll-driven timelines (ScrollTrigger) | 1 |
| `lenis` | Smooth scrolling, synced with ScrollTrigger | 1 |
| `@fontsource-variable/outfit`, `@fontsource-variable/inter`, `@fontsource-variable/jetbrains-mono` | Self-hosted fonts (display, body, mono) | 1 |
| `@gsap/react` | `useGSAP` hook with automatic cleanup | 2 |
| `lucide-react` | Icons | when the first icon is needed |
| `three`, `@react-three/fiber`, `@react-three/drei` | WebGL space, warp, planets, skill objects | 3 |
| `@react-three/postprocessing`, `postprocessing` | Bloom, depth of field, chromatic aberration | 3 |
| `motion` | Enter/exit and shared-layout transitions (project split-open) | 5 |

### Development

| Package | Why | Phase |
|---|---|---|
| `vite`, `@vitejs/plugin-react` | Build tool and dev server | 1 |
| `typescript`, `@types/react`, `@types/react-dom`, `@types/node` | Types | 1 |
| `eslint`, `@eslint/js`, `typescript-eslint`, `eslint-plugin-react-hooks`, `eslint-plugin-react-refresh`, `globals` | Linting | 1 |
| `prettier` | Formatting | 1 |
| `vitest` | Tests | 1 |
| `@types/three` | three.js types | 3 |
| `@testing-library/react`, `@testing-library/jest-dom`, `jsdom` | Component tests | when the first component test is written |

## Conventions

- Import from `src` with the `@/` alias (for example `@/content/profile`)
- Design tokens live in `src/styles/tokens.css`; components use tokens, never raw values
- Portfolio content lives in `src/content/`; components never hard-code it
- `prototypes/` holds throwaway HTML experiments and is excluded from lint and formatting

## Project docs

| Doc | Purpose |
|---|---|
| [docs/BRD.md](docs/BRD.md) | Business requirements |
| [docs/USER_STORIES.md](docs/USER_STORIES.md) | User stories and acceptance criteria |
| [docs/DESIGN_DECISIONS.md](docs/DESIGN_DECISIONS.md) | Theme, color, typography, motion, the cinematic frame |
| [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) | Stack, folder structure, ADRs |
| [docs/CONTENT.md](docs/CONTENT.md) | Portfolio content source |
| [docs/REFERENCES.md](docs/REFERENCES.md) | Inspiration sites |
| [plans/](plans/) | Phase-by-phase implementation plan |
| [prompts/](prompts/) | Image and prototype generation prompts |
| [prototypes/](prototypes/) | Approved landing prototype |
