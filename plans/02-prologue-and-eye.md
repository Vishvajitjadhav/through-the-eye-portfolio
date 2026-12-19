# Phase 2: Frame, Opening, Prologue and the Eye

**Goal:** the first 20% of the film, ported from the approved prototype into React.

Reference: [prototypes/landing-concept.html](../prototypes/landing-concept.html)

## Inputs needed

- `public/images/portrait.avif` (+ `.webp`) desktop 2560×1440, mobile 1080×1920
- Eye center coordinates (% of image) for both crops, saved in `content/profile.ts`
- Until then, the prototype's SVG silhouette is the placeholder

## Tasks

1. `features/frame/`: `Letterbox`, `TopBar` (monogram, resume), `BottomBar` (scene label, scroll cue, `Timecode`), `ChapterRail`, `FilmGrain`, `Vignette`
2. `hooks/useStoryProgress`: overall progress (0 to 1) and current chapter, consumed by the frame
3. `features/opening/OpeningSequence`: red slit, letterbox opens, portrait fades up, name rises; any input completes it; skipped with reduced motion; scroll locked (Lenis stopped) until done
4. `features/prologue/Prologue`: name (Outfit), role label, stack line, three credits, "Skip intro"; mouse parallax on the portrait; mobile layout with name over a bottom fade
5. `features/eye-transition/EyeTransition`: scrubbed timeline
   - hero copy and rim glow fade; catchlights fade before they enlarge
   - portrait translates the eye to screen center and scales to ~28×
   - CSS iris takes over (`--iris`, `--pupil` animated directly), rotates slightly
   - pupil opens past the screen corners, iris hides
6. Skip intro: Lenis `scrollTo` the start of Origin
7. Follow ADR-10 rules (`fromTo` only, CSS variables tweened directly, idempotent setup)

## Status (2026-12-17)

Built. Real portraits are in `src/assets/` (the desktop image is mirrored so the face sits on the left, with the name on the right). The zoom targets the eye on the rim-light side. The 2D starfield from the prototype sits behind the pupil until Phase 3. Still open: real-device mobile testing and a Lighthouse LCP run.

## Acceptance

- [ ] Opening plays once, ≤ 4 s, and is skippable by click, wheel, key or touch
- [ ] Zoom is smooth and fully reversible; the eye stays centered on desktop and mobile
- [ ] Resizing mid-scroll keeps every scene correct
- [ ] Timecode, scene label and rail update with scroll
- [ ] LCP < 2.5 s on simulated fast 4G
