# Architecture

## Stack

| Concern | Choice |
|---|---|
| Build | Vite |
| UI | React 19 + TypeScript (strict) |
| Routing | React Router |
| Scroll animation | GSAP + ScrollTrigger |
| Smooth scroll | Lenis |
| 3D (space, warp, planets, skill objects) | three.js via React Three Fiber + drei |
| Post-processing (bloom, depth of field) | @react-three/postprocessing |
| Component and route transitions | Motion (formerly Framer Motion) |
| Styling | CSS Modules + CSS custom properties (design tokens) |
| Fonts | @fontsource (self-hosted) |
| Icons | lucide-react |
| Quality | ESLint, Prettier, Vitest + Testing Library |
| Hosting | Vercel |

Full dependency list and commands: [SETUP.md](../SETUP.md).

## Folder structure

```
src/
├── app/                  # App shell, router, providers
├── content/              # Typed portfolio data (profile, skills, experience, projects, ...)
├── features/
│   ├── frame/            # Letterbox bars, top/bottom chrome, timecode, grain, chapter rail
│   ├── opening/          # Opening title sequence
│   ├── prologue/         # Portrait hero + skip intro
│   ├── eye-transition/   # Zoom into the eye, CSS iris, pupil reveal
│   ├── space/            # R3F canvas: flight plan, camera rig, stars, warp, nebula, dust, effects
│   ├── cursor/           # Custom cursor and shared pointer state
│   ├── chapters/         # origin, toolkit, journey, impact (+ creations in Phase 5); text and 3D per chapter
│   ├── project-detail/   # Split-open transition + detail page
│   └── epilogue/         # Contact + pull-back bookend
├── components/           # Shared UI primitives (Button, Tag, ChapterHeading, ...)
├── hooks/                # useReducedMotion, useMediaQuery, useStoryProgress
├── lib/                  # gsap and lenis setup, story timeline helpers
├── styles/               # tokens.css, global.css
└── types/                # Content types
```

Rules:
- A feature owns its components, styles and hooks. It is shared only when two features need it.
- Content is data, never hard-coded in components. Updating the portfolio means editing `src/content/`.
- One component per file, named exports, file name = component name.

## How the film is built

- **One stage.** A fixed full-screen stage holds every scene, layered by z-index: space canvas, scene layers (portrait, iris, planet, chapter content), then the frame (vignette, grain, letterbox, chrome).
- **One scroll track.** A tall empty element creates the scroll distance. Scroll progress (0 to 1) is the film's playhead.
- **One master timeline per scene.** Each scene registers a scrubbed GSAP timeline over its own slice of the track. The frame reads overall progress for the timecode, scene label and rail.
- **Text is always HTML** on top of the canvas: accessible, selectable, indexable.

## Scroll map

| Scroll % | Scene |
|---|---|
| (load) | Opening title sequence, about 4 s, skipped by any input |
| 0 to 18 | Prologue and The Eye: zoom starts on the first scroll; iris; pupil opens |
| 18 to 24 | Warp |
| 24 to 36 | I. Origin: planet landing and ridge walk |
| 36 to 48 | II. Toolkit |
| 48 to 63 | III. Journey |
| 63 to 80 | IV. Creations |
| 80 to 90 | V. Impact |
| 90 to 100 | Epilogue: contact, pull back to the portrait |

The source of truth is `SCENES` in `src/features/story/storyboard.ts`. The track is 14 viewport heights; the eye dive gets about 2.3 of them so it never feels rushed, and the rest stays tight so the film never feels slow.

## Story engine (Phase 2)

| Piece | File | Job |
|---|---|---|
| `StoryProvider` | `features/story/StoryProvider.tsx` | Renders the scroll track, owns Lenis, publishes progress, exposes `scrollToProgress` and `setScrollLocked` |
| Story store | `features/story/storyStore.ts` | Progress lives outside React; components subscribe with `useStoryValue(select)` and re-render only when the selected value changes |
| `sceneTrigger` | `features/story/sceneTrigger.ts` | Scrubbed ScrollTrigger settings for one scene's slice of the track |
| `data-anim` hooks | Prologue, frame | Stable selectors that the opening and eye timelines target across features |
| `eyeOnScreen` | `features/eye-transition/eyePosition.ts` | Pure math for where the eye lands under `object-fit: cover`, so the zoom stays centered at any screen size |

## Key decisions (ADR log)

### ADR-1: GSAP for scroll, Motion for UI transitions
GSAP ScrollTrigger is the most reliable tool for long, scrubbed scroll timelines (eye zoom, warp, landings). Motion is better at React-native enter/exit and shared-layout animations (project world to detail). Each library has one job, so they never animate the same element.

### ADR-2: One persistent 3D canvas behind DOM content
A single fixed `<Canvas>` renders space, warp streaks, planets and skill objects for the whole film. Scroll progress drives the camera. This keeps one WebGL context and lets the 3D code lazy-load after the hero renders.

### ADR-3: Eye zoom is DOM + CSS, not 3D
The portrait is an image. The zoom is a scrubbed `scale` with `transform-origin` on the eye (coordinates in `content/profile.ts`), plus a translate that brings the eye to screen center. At peak zoom a CSS iris (conic-gradient fibers) takes over, and a radial mask opens the pupil onto the canvas. Proven in the prototype: cheap, sharp at any zoom, easy to tune.

### ADR-4: Project detail as an overlay route
`/projects/:slug` renders over the film using React Router's background-location pattern. Closing returns to the exact scroll position; a direct link still works.

### ADR-5: "Split open" with CSS 3D + Motion
On click, the project planet morphs (shared `layoutId`) into a panel that splits down the center (`clip-path`). Four layer plates (UI, API, AI, Data) separate on the Z axis like an exploded watch, then settle into an architecture diagram.

### ADR-6: CSS Modules over Tailwind
The site is art-directed, bespoke styling over a small set of tokens. CSS Modules keep it scoped and readable.

### ADR-7: Vercel over GitHub Pages
Deep links need SPA rewrites. Vercel handles them in one config line and gives preview deploys per branch.

### ADR-8: The cinematic frame is app shell
Letterbox bars, chrome, timecode, grain and vignette live in `features/frame` and render once above every scene. Scenes never draw their own navigation.

### ADR-9: Planet surfaces are layered SVG, not 3D terrain
Ridges with lit edges, scaled at different rates, give a convincing "walking forward" depth for a fraction of the cost of 3D terrain, and stay crisp on any screen.

### ADR-10: Timeline rules learned from the prototype
- Use `fromTo()` in scrubbed timelines, never `from()`. With `invalidateOnRefresh`, a `from()` tween re-records its start offset as its end value after a resize.
- Animate CSS variables directly with GSAP instead of through `onUpdate` callbacks, so jumps in scroll always land on the right values.
- Make one-time setup idempotent (an intro's `onComplete` can fire again when it is force-completed).
- `gsap.matchMedia()` with a conditions object only runs when at least one condition matches, so always include a condition for the default case (we use `desktop`).
- Never pass a GSAP `scope` to a timeline that targets elements outside its own component.

### ADR-11: Space scene structure (Phase 3)
- `flightPlan.ts` is the single source of camera motion: scroll progress → position on a `CatmullRomCurve3` plus warp strength. Pure and unit-tested.
- `CameraRig` writes per-frame shared values (warp, cursor energy, cursor ray) into a `frameRef`; materials read them. Shared values are refs so the React Compiler lint (`react-hooks/immutability`) stays on; components reach their materials through mesh refs, never by mutating memoized objects.
- Bokeh is computed in the dust shader, not with a `DepthOfField` pass (see plans/03).
- `pointer.ts` holds pointer position and energy outside React, shared by the DOM cursor and the 3D scene.
- The canvas renders one warm-up frame on mount (`frameloop="demand"`) and runs every frame only once the dive reaches space.

### ADR-12: Chapters own their 3D pieces (Phase 4)
- Each chapter folder holds its DOM text and, where it has one, its 3D object (`SkillClusters`, `JourneyStations`, `ImpactBloom`). `SpaceCanvas` imports them, so they stay in the lazy 3D chunk.
- Objects are placed with `placeOnPath(curve, u, right, up)`, which offsets in the camera's own frame so they land where the camera looks, and with `readingU(chapter, t)`, the camera's position while a chapter is read.
- When DOM and WebGL must talk (hover focus, label positions), a small module-level bridge object is used instead of React state, because the two live in different React renderers and update every frame.
- Never put a GSAP-animated element under a changing React `key`; the remount drops it from the timeline. Key an inner wrapper instead.

### ADR-13: Project overlay as a child route (Phase 5)
- Routes: `/` renders `FilmPage`; `projects/:slug` is its child with `element: null`. `FilmPage` reads the match and renders `ProjectOverlay` inside `AnimatePresence`, so enter and exit animations both run and the film never unmounts.
- The overlay is lazy-loaded; Motion only ships with it.
- While open: Lenis is stopped through `setScrollLocked`, the film and frame get `inert`, and the overlay's own scroller has `data-lenis-prevent`.
- Gotcha: newer Chrome returns a Promise from `element.scrollTo()`. Never write `useEffect(() => el.scrollTo(...))`; React treats the return value as a cleanup and crashes. Use a block body.

### ADR-14: Chapter objects only exist near their chapter
Each chapter's 3D group sets `visible` from `isNearScene(range, progress)`, so later chapters' objects never appear as distant clutter in earlier scenes, and hidden groups cost nothing to draw.

## Performance budget

- Initial JS ≤ 250 KB gzip (three.js chunk loaded after first paint)
- Hero image: AVIF/WebP, ≤ 200 KB desktop, ≤ 120 KB mobile
- Device pixel ratio capped at 1.5; star count reduced on mobile
- Only `transform`, `opacity`, `clip-path` and CSS variables are animated

## Fallbacks

| Condition | Behavior |
|---|---|
| `prefers-reduced-motion` | No opening sequence; zoom becomes a crossfade; warp skipped; stacked sections over a static starfield |
| No WebGL | CSS starfield background, same content |
| Mobile | Portrait centered, name over a bottom fade, fewer particles, shorter scroll distances, tap targets ≥ 44 px |
