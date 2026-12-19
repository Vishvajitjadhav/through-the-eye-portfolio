# Phase 3: Real Space, Warp, Camera and Cursor

**Goal:** after the pupil opens, space must feel *real*, like a shot from a Marvel trailer, and the cursor must feel alive. Informed by [docs/research/ysuria-analysis.md](../docs/research/ysuria-analysis.md).

## New dependencies

`three`, `@react-three/fiber`, `@react-three/drei`, `@react-three/postprocessing` (with `postprocessing`), `@types/three`

## Tasks

### A. Scene and camera
1. `features/space/SpaceCanvas.tsx`: fixed full-screen R3F `<Canvas>`, lazy-loaded; the Phase 2 2D starfield stays as the fallback (no WebGL, reduced motion)
2. `CameraRig`: camera flies a `CatmullRomCurve3` through chapter anchors. Story progress drives position; slow near each chapter, fast between (speed ramps); slight banking on curves and a tiny handheld drift
3. `Warp`: stars stretch into streaks, FOV kicks wider, short radial streaks; ends with a deceleration "landing"

### B. What makes space feel real
4. `Starfield`: instanced points with size attenuation, color variance (warm white, a few crimson) and shader twinkle; three depth layers
5. `Nebula`: noise (fbm) volume in oxblood and crimson across a few large layered planes, so light has something to glow through
6. `GlowLights`: one or two light sources inside the nebula (a distant star, later a planet rim)
7. `Dust`: particles close to the lens, drifting; these become bokeh under depth of field
8. Post-processing (`@react-three/postprocessing`): `Bloom` (stars, rims), `DepthOfField` focused on the current chapter's subject, subtle `ChromaticAberration` driven by cursor speed, ACES tone mapping. Grain and vignette stay in the DOM frame.

### C. Cursor
9. `features/cursor/Cursor.tsx`: custom cursor, a crimson dot inside a thin off-white ring; the ring trails with damping, grows over interactive elements and can show a label ("Open", "Skip"); hidden on touch devices and with reduced motion (system cursor returns)
10. 3D cursor: cast the pointer as a ray into the scene; dust near the ray is pushed aside and brightens; cursor speed ("energy") adds a little glow and chromatic shift; mouse also nudges the camera's look-at for parallax

### D. Performance and fallbacks
11. `dpr={[1, 1.5]}`, `PerformanceMonitor` lowers particle counts and turns off depth of field on slow devices
12. Mobile: no depth of field, half the particles, no 3D cursor
13. Optional ambient sound: off by default, a "Sound" toggle in the top bar, never a blocking gate (decision needed from Vishvajit)

## Status (2026-12-17)

Built: flight plan with speed ramps (tested), stars, warp streaks with FOV kick, nebula, beacons, dust with in-shader bokeh and cursor push, bloom, cursor-driven chromatic fringe, ACES tone mapping, custom DOM cursor, "The journey begins" title. The 3D code is a lazy chunk (~289 KB gzip); the 2D starfield covers loading, no WebGL and reduced motion.

Decided while building: depth of field is done **inside the dust shader** (size and softness from distance to focus) instead of a full `DepthOfField` pass. Same bokeh look, a fraction of the cost, and it works on mobile. This mirrors Ysuria's own `uFocus`/`uBokeh` approach.

Open: real-device testing, a frame-rate check with the pane visible, and the sound decision (task 13).

## Acceptance

- [ ] After the pupil opens, the space has visible depth: fog/nebula volume, near dust in soft bokeh, a bright light source with bloom
- [ ] Scrolling flies the camera along a path with speed ramps; scrolling up reverses it smoothly
- [ ] The custom cursor feels responsive (no lag on the dot), and dust visibly reacts to the cursor
- [ ] 60 fps on a mid-range laptop; 30+ fps on a mid-range phone with the mobile profile
- [ ] Hero renders before the three.js chunk loads
