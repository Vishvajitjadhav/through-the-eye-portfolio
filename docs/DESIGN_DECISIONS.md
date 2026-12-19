# Design Decisions

The visual system for "Through The Eye". These values live in code at `src/styles/tokens.css`; this file explains why. The approved look is in [prototypes/landing-concept.html](../prototypes/landing-concept.html).


> **Update (2026-12-19), hero v2 (chosen):** The landing is now a dark wine card (`#4A1A1F` to `#0D0A0B`) inside a 16 px cream border. A cut-out portrait (`src/assets/portrait-cutout.webp`) stands in the centre under a breathing red spotlight, with VISHVAJIT on one line in red Outfit 900 behind his head. The tagline reads "Built to think. Engineered to scale. Shipped to last.", and a résumé card sits bottom-right. A thin red rim light replaces the drop shadow. The scroll zooms straight into his eye from the centre. This replaces the arched-window layouts below.

> **Update (2026-12-19), landing redesign, Option 3:** The landing is now light: a cream page (`--color-cream #F5EFE3`), the portrait in an arched "eye window", and the name in Outfit 800 with the first name in red (`--color-red`) and the surname in ink (`--color-ink #1F1D1B`). Red belongs to the landing. Once the scroll passes into the eye, `html[data-tone="space"]` swaps the accent to starlight blue (`#4F8CFF`), and space uses real colors: black, deep navy, white and pale-blue stars. Chapter names are simple: Home, About, Skills, Experience, Projects, Impact, Contact. The site takes inspiration from sandipsarode.in's open, light feel without copying its fonts or layout.

## Mood

A film, not a website. Deep space, cinematic, mature, in the spirit of a Marvel title sequence. Mostly black, one restrained crimson accent, warm off-white text. The camera is always gently moving; the visitor is floating, never static.

## The cinematic frame

The whole site sits inside a film frame. It is part of the app shell and present on every scene.

| Element | Spec | Purpose |
|---|---|---|
| Letterbox bars | Black, 9vh desktop / 7vh mobile (min 48 px) | Instant "movie" read. They hold all UI chrome. |
| Top bar | Monogram `VJ` left, `Resume` right | Navigation stays out of the picture |
| Bottom bar | Scene label left (`01 · Origin`), scroll cue center, timecode right | Tells the visitor where they are in the story |
| Timecode | `HH:MM:SS:FF` at 24 fps, driven by scroll | Playful film detail, doubles as a progress meter |
| Film grain | Animated noise, 7% opacity | Texture; removes the flat digital look |
| Vignette | Radial darkening at the edges | Focuses the eye on the center |
| Chapter rail | Vertical dots on the right; active dot crimson with glow; label shows on the active one | Portrait on the left, name on the right, chapters at the far right |

## Color

| Token | Hex | Use |
|---|---|---|
| `--color-void` | `#07070A` | Page background, space |
| `--color-space` | `#0E0E13` | Raised surfaces |
| `--color-surface` | `#16161D` | Cards, panels |
| `--color-line` | `#2A2A33` | Borders, dividers |
| `--color-text` | `#EDE8E0` | Primary text (warm bone, softer than pure white) |
| `--color-text-muted` | `#9A958E` | Secondary text |
| `--color-accent` | `#C8323C` | Crimson: highlights, active states, rim light |
| `--color-accent-deep` | `#7A0F18` | Oxblood: glows, nebula, planet surfaces |
| `--color-accent-text` | `#E5484D` | Red for small text (AA on void) |

**Why off-white over pure white:** `#FFF` on black glares and feels clinical. Warm bone reads as cinematic and premium.

**Red rule:** red is light, not paint. It shows up as rim light, glow, a thin line or a small label. At most about 10% of any screen. Never use `--color-accent` for body text (3.8:1 contrast); use `--color-accent-text` (5.1:1) when red text is small.

Contrast: `--color-text` on `--color-void` is about 16:1, `--color-text-muted` about 6.9:1. Both pass AA.

## Typography

| Role | Font | Why |
|---|---|---|
| Display (name, chapter titles) | **Outfit** (variable, Light 300) | Relaxed, modern geometric sans. Set light, uppercase and widely tracked, it reads like a sci-fi film title (Interstellar-style credits) while staying professional and easy on the eye. Chosen by Vishvajit from a side-by-side of eight fonts, over Cinzel (too formal) and softer serifs. |
| Body and UI | **Inter** (variable) | Neutral, highly legible, great at small sizes |
| Labels, dates, timecode | **JetBrains Mono** | The engineer's voice. Used for HUD-like metadata. |

The same three fonts are used everywhere, in the same roles, so every scene feels like one film. All are self-hosted via `@fontsource`.

**Outfit rules:** titles are uppercase, weight 300, tracked at `0.12em`, line height 1.05. Light weight needs size to stay readable, so never use display styling below 24 px. Inter stays the body font; Outfit is only for the name and titles.

### Type scale (fluid, 360 px to 1440 px)

| Token | Size | Font | Use |
|---|---|---|---|
| `--text-xs` | 11 to 12 px | Mono | Labels, timecode, rail |
| `--text-sm` | 13 to 14 px | Inter | Tags, captions |
| `--text-base` | 15 to 17 px | Inter | Body |
| `--text-lg` | 18 to 22 px | Inter, light | Lead lines |
| `--text-xl` | 24 to 32 px | Inter | Card titles |
| `--text-2xl` | 28 to 40 px | Outfit | Section headings |
| `--text-3xl` | 36 to 80 px | Outfit | Chapter titles |
| `--text-display` | 40 to 104 px | Outfit | Hero name |

Implemented with `clamp()`. Body line height 1.7, max width 65ch. Mono labels uppercase with 0.2 to 0.28em tracking.

## Spacing and layout

- 4 px base: `--space-1` (4) through `--space-12` (192)
- Desktop: the portrait fills the frame with the face in the left half; hero copy starts at 52vw; the chapter rail sits 2.4vw from the right. Mobile: face in the top half, copy over a bottom fade
- Breakpoints: 760 (mobile layout), 1280

## Motion

| Token | Value | Use |
|---|---|---|
| `--ease-cinematic` | `cubic-bezier(0.16, 1, 0.3, 1)` | Reveals, arrivals (expo out) |
| `--ease-in-out` | `cubic-bezier(0.65, 0, 0.35, 1)` | Transitions between views |
| `--dur-fast` | 200 ms | Hover, focus |
| `--dur-base` | 400 ms | UI changes |
| `--dur-slow` | 800 ms | Content reveals |
| `--dur-scene` | 1200 ms | Scene and route transitions |

**Principles**
1. Scroll-driven scenes are *scrubbed*: they follow the scroll and reverse cleanly.
2. The camera never stops: stars drift forward even when the visitor is still.
3. Text reveals: masked rise for titles, fade plus 30 px rise for body, staggered. Never letter-by-letter on body text.
4. Hover is subtle: color, glow and a 2 to 4 px lift, never scale over 1.03.
5. Reduced motion: no opening sequence, zoom becomes a crossfade, warp is skipped, scenes become stacked sections over static stars.

## The story, scene by scene

One signature effect per scene keeps the film impressive without being overwhelming.

| Scene | Where you are | Signature effect |
|---|---|---|
| Opening | Black screen | A red slit of light splits the screen and the letterbox opens; the name rises line by line |
| Prologue | Portrait | Crimson rim light breathes, eyes catch the light, subtle mouse parallax |
| The Eye | Inside the eye | Scroll dives into one eye; the iris fills the screen and the pupil opens |
| Warp | Hyperspace | Stars stretch into streaks; "The journey begins" |
| I. Origin | On a red planet | The planet rises, the camera lands, and you walk forward over layered ridges |
| II. Toolkit | Open space | Skills as 3D objects, one cluster per domain, orbiting as the camera passes |
| III. Journey | A route of stations | Each job is a station the camera flies past, oldest to newest |
| IV. Creations | A system of worlds | Each project is a planet; click and it splits open into its layers |
| V. Impact | A nebula | A red nebula blooms while counters rise |
| Epilogue | Back at the eye | Space shrinks into a pupil and the camera pulls back out to the portrait |

## Imagery

- **Hero portrait:** AI-stylized from a real photo. Dark background, crimson rim light, eyes razor-sharp (prompts in `prompts/portrait-image-prompts.md`).
- **Iris:** generated with CSS (conic-gradient fibers), so it stays sharp at any zoom.
- **Space, warp, planets, skill objects:** rendered in WebGL; no large images.
- **Planet surfaces:** layered SVG ridges with lit edges (paper-craft depth), cheap and crisp.
- **Project visuals:** real screenshots inside device frames.

## Shape language: round only

Vishvajit's rule (2026-12-19): circles, semicircles, rings and pills. No squares or hard rectangles in the UI.

| Element | Shape |
|---|---|
| Buttons, links, tags, list rows | Pills (`--radius-pill`) |
| Icons, markers, numbers, thumbnails, close/next | Circles |
| Counters (Impact) | Numbers inside glowing rings |
| Project open transition | A circle that splits into two semicircles |
| Architecture diagram | Concentric rings, UI outside, data at the core |
| Bullets and list markers | Small glowing dots |
| Dividers | Lines that fade out at both ends |
| 3D objects | Planets, orbs, rings (no angular crystals or hexagons) |

**Intentional exceptions:** the letterbox bars (they are the film frame), and screenshots, which keep their natural shape inside soft round frames (`--radius-soft`) so nothing gets cropped away.

## Cursor

| Part | Spec |
|---|---|
| Dot | 6 px, `--color-accent`, follows the pointer exactly |
| Ring | 36 px, 1 px off-white at 40%, trails the dot with damping |
| Hover | Ring grows to 64 px and can show a mono label ("Open", "Skip") |
| In 3D | Nearby dust is pushed aside and brightens; fast movement adds a little glow |
| Off | Touch devices and reduced motion use the system cursor |

## Making space feel real

From the [Ysuria analysis](research/ysuria-analysis.md) and the UI review (2026-12-19): realism comes from **darkness**, atmosphere and the camera, not from more objects.

1. **Mostly black.** Real space is about 70% black. Nebula clouds are sparse, low-opacity (0.18–0.35), placed off the camera axis, with domain-warped filaments instead of smoke.
2. **Only light sources glow.** Bloom threshold 0.85, so stars, beacons and rims bloom but clouds do not.
3. **Pinpoint stars** with a tight hot core, realistic colours (blue-white, white, warm yellow) and almost no twinkle.
4. **Subtle lens:** dust bokeh up to 22 px at low alpha, never right at the lens; chromatic fringe only at the screen edges.
5. **One red.** Deep oxblood and crimson only; no pink or salmon haze competing with the crimson UI.
6. **Text always readable:** a dark gradient scrim sits behind chapter text once in space.
7. A camera that flies a path with speed ramps: slow at each chapter, fast between.

## Iconography

Lucide icons, 1.5 px stroke, `currentColor`.
