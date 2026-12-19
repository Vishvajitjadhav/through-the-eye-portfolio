# Analysis: ysuriadesign.co

Studied 2026-12-17 in a browser, by reading the shipped bundle and watching the scroll journey. We take ideas, never code or assets.

## The feel in one line

A continuous camera flight through foggy, glowing 3D space where every scroll is a cut in a trailer: slow beats, then fast rushes with motion blur, with light, dust and depth of field doing most of the storytelling.

## What it is built with

| Layer | What they use | Evidence |
|---|---|---|
| Build | Vite, one ~1 MB JS bundle | `/assets/main-*.js` |
| 3D | **Vanilla three.js** (no React, no R3F) | `WebGLRenderer`, `PerspectiveCamera`, `ShaderMaterial`, `InstancedMesh`, `Points` |
| Post-processing | three.js `EffectComposer` → `RenderPass` → custom passes → `OutputPass` | Bloom, grain and vignette strings, custom bokeh uniforms |
| Models | GLTF with Draco and KTX2/Basis compression, lit by a PMREM environment map | `GLTFLoader`, `draco`, `basis`, `PMREM` |
| Shaders | Custom GLSL: simplex noise, fbm, SDFs, fog, nebula, dust, stars, warp | `snoise`, `fbm`, `nebula`, `dust`, `warp` in shader source |
| Animation | No GSAP, no Lenis. Native scroll is mapped to story progress (`scrollY / storyMax`) and smoothed with a damping function every frame. | `readScroll()`, `scrollTarget`, damp calls |
| Camera | Flies along a `CatmullRomCurve3` path (`getPointAt`) | Curve classes in the bundle |
| Sound | Web Audio API with an entry gate ("Best with headphones", Enter with sound / Enter muted) | `AudioContext` |
| Cursor | Custom DOM cursor (`body { cursor: none }`) and a 3D cursor: the mouse is cast as a ray into the scene | `.cursor` element; `uRayO`, `uRayD`, `uCursor`, `uCursorVel` uniforms |
| Type | Geist, tiny UI text | Computed fonts |

## Why it feels like a Marvel trailer

1. **Atmosphere, not emptiness.** A height fog shader with noise (`uFogDensity`, `uFogFalloff`, `uFogNoise`) fills the space, and two colored glow lights sit inside the fog (`uGlowPos`, `uGlowColor`). Light has something to scatter through, so the space reads as real volume.
2. **Depth of field that tracks a subject.** The focus distance follows a focus point every frame (`uFocus`), so near dust melts into big soft bokeh discs and far objects blur. This is the single biggest "real camera" cue.
3. **Dust and particles near the lens.** Out-of-focus specks drift past the camera, which sells scale and motion.
4. **Speed ramps.** The camera lingers on each beat, then rushes to the next with radial motion streaks and light ribbons. That slow-fast rhythm is what makes it feel like a trailer.
5. **Real lit objects.** Compressed 3D models (a glass orb, frames, a figure, project screens) lit by an environment map, so reflections and highlights look physical.
6. **Bloom and color.** Hot crimson highlights bloom into the fog; strong single-hue grading per chapter (red, then green, then red).
7. **Restrained UI.** Tiny text, a chapter list with a red progress line, a `02 / 06` counter. Nothing competes with the picture.
8. **Sound.** An optional score and effects, opt-in at the gate.

## The cursor

- A small ring cursor replaces the system cursor.
- The cursor also exists *in* the 3D scene: its screen position is turned into a ray, and shaders use the ray and the cursor's speed ("energy") to disturb and light particles near it. Moving the mouse fast makes the world react.

## What we take for our space (after the eye)

| Their technique | Our version |
|---|---|
| Fog with glow lights inside | Noise-based nebula volume in oxblood and crimson, with 1–2 glow lights (a distant star, a planet rim) |
| Tracked depth of field | `DepthOfField` focused on the current chapter's subject; dust near the lens becomes bokeh |
| Dust near the lens | A particle layer close to the camera, drifting, slightly out of focus |
| Spline camera with speed ramps | `CatmullRomCurve3` through chapter anchors; slow at each chapter, fast between, with an FOV kick and streaks during warp |
| Bloom + grain + vignette | Bloom on stars, rim light and planet atmospheres; we already have grain and vignette in the frame |
| Lit 3D objects | Planets with a fresnel atmosphere rim; low-poly crystals for skills; ring stations for jobs |
| Cursor ray in 3D | Cursor pushes and lights nearby dust; cursor speed adds a little glow and chromatic shift |
| Ring cursor | Our own cursor: a crimson dot inside a thin ring that grows and shows a label ("Open", "Drag") over interactive things |
| Sound gate | Optional ambient score, **off by default**, toggle in the top bar (not a blocking gate: recruiters must never be blocked) |

## Where we deliberately differ

- **We keep React + R3F, GSAP and Lenis.** Their vanilla stack suits a one-person art piece; ours has to stay readable and maintainable for any developer (see ARCHITECTURE.md). R3F with `@react-three/postprocessing` gives the same passes.
- **No blocking gate.** Our opening sequence already sets the mood, and any input skips it.
- **Text stays HTML** over the canvas, for accessibility and SEO.
- **Mobile gets a lighter film:** no depth of field, fewer particles, no 3D cursor.
