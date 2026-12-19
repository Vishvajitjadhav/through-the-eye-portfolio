# Replit Prototype Prompt

Paste everything inside the block into Replit Agent. The goal is a quick visual exploration of the idea, not the production build.

```
Build a cinematic, story-driven personal portfolio website for Vishvajit Jadhav, an AI Software Engineer. Use React + TypeScript + Vite, GSAP with ScrollTrigger for scroll animations, Lenis for smooth scrolling, React Three Fiber (three.js) for a 3D space background, and Motion (Framer Motion) for UI transitions. Use CSS Modules, no UI kit.

CONCEPT: "Through The Eye". The visitor lands on a dramatic portrait. As they scroll, the camera zooms into one of his eyes, passes through the pupil, and enters a universe. They travel forward through space and meet chapters of his professional journey. Inspired by the film shot where the camera dives into a character's eye and finds a universe inside.

VISUAL STYLE
- Mood: deep space, cinematic, mature, premium. Calm, never cluttered. Lots of black negative space.
- Colors: background #07070A, surfaces #0E0E13 and #16161D, text warm off-white #EDE8E0, muted text #9A958E, single accent crimson #C8323C, deep oxblood #7A0F18 for glows and nebula tint. Red is only an accent (max ~10% of a screen).
- Fonts (Google Fonts): "Outfit" (Light 300, uppercase, letter-spacing 0.12em) for the name and chapter titles only, "Inter" for body, "JetBrains Mono" for small uppercase labels, dates, timecode and tags (letter-spacing 0.2em).
- Fluid type: hero name clamp(40px, 6vw, 104px); chapter titles clamp(36px, 5vw, 80px); body 15-17px, line-height 1.7, max width 65ch.
- CINEMATIC FRAME on every scene: black letterbox bars top and bottom (9vh). Top bar: "VJ" monogram left, outlined crimson "Resume" button right. Bottom bar: scene label left ("01 · Origin"), "Scroll to enter" cue center, a film timecode right (HH:MM:SS:FF, driven by scroll). Add subtle animated film grain (7% opacity) and an edge vignette.
- OPENING SEQUENCE on load (max 4s, any input skips it): black screen, a thin red horizontal slit of light grows across the center, then the letterbox bars open from the middle, the portrait fades up from darkness, and the name rises line by line from a mask.
- Motion: ease cubic-bezier(0.16,1,0.3,1). Text reveals = fade + 24px rise, staggered. One signature effect per section only.

SCENES (in scroll order)
1. PROLOGUE: Portrait on the LEFT, name on the RIGHT (use a placeholder dark portrait with a crimson rim light; eyes catch the light). Right side: small red mono label "AI SOFTWARE ENGINEER", large Outfit name "VISHVAJIT / JADHAV" on two lines, subline "Java · Spring Boot · LLM & RAG Systems", three small mono credits ("Based in / Pune, India", "Currently / Speed IT Innovations", "The story / Five chapters"), and an underlined "Skip intro →" link. Right edge: a vertical chapter rail of 7 dots (active dot crimson with glow and its label). Soft oxblood glow behind the portrait; slow-drifting stars everywhere; subtle mouse parallax.
2. THE EYE: Scroll scrubs the portrait so one eye moves to screen center and scales to ~28x (transform-origin on the eye). At peak zoom a CSS iris takes over (crimson repeating-conic-gradient fibers, dark limbal ring), rotating slightly; then the pupil (a radial mask) expands past the screen corners and reveals space. Fully reversible when scrolling up.
3. WARP: Stars stretch into hyperspace streaks, "THE JOURNEY BEGINS" fades in with widening letter-spacing, then the warp slows. One fixed full-screen canvas renders space for the rest of the film; the camera always drifts forward slowly. Cap pixel ratio at 1.5.
4. CHAPTER I · ORIGIN: A huge red-rimmed planet rises from the bottom, the camera descends, and we land on its surface: layered dark-crimson ridges with lit edges, a small glowing sun near the horizon, red atmospheric haze. As you scroll, the ridges scale toward the camera at different rates, like walking forward. Text in the sky: "Engineer by craft, storyteller by nature." Short bio: Software Engineer in Pune working where Java/Spring Boot backends meet production AI; cares about correctness under load; theater writer and performer. Education: B.E. Computer Engineering, Savitribai Phule Pune University, 2020-2024, CGPA 8.49.
5. CHAPTER II · TOOLKIT: Skills shown as 7 clusters of floating 3D objects (low-poly crystals with crimson edge light) slowly orbiting, each skill with an HTML label: AI Engineering (LLM Integration, RAG, Embeddings & Vector Search, Prompt Engineering, Guardrails, LLM Evaluation), Backend (Java, Spring Boot, Spring Security JWT, REST, Microservices, Hibernate, Node.js, .NET Core, FastAPI, Keycloak), Languages (Java, Python, SQL, JavaScript, TypeScript, C#), Data (PostgreSQL, MySQL, Redis), Frontend (React, Next.js), Cloud & Tools (AWS, Docker, Git, Jenkins, Postman), Foundations (DSA, System Design, OOP, Design Patterns, Multithreading).
6. CHAPTER III · JOURNEY: Experience as space stations (ring structures with glowing cores) the camera flies past, oldest to newest:
   - Software Engineer Intern, Elite Softwares, Jan 2023 - Dec 2023: REST APIs in Java/Spring Boot, schema design, optimized SQL.
   - Software Engineer, Consultadd Inc., May 2025 - Oct 2025: concurrency-safe transactional services for US SMB clients, SQL optimization, client prototypes.
   - Independent AI Engineering, Nov 2025 - Apr 2026: shipped three GenAI and full-stack Java applications.
   - AI Developer, Speed IT Innovations, May 2026 - Present: production LLM features with guardrails, RAG, response evaluation, lower latency via streaming and caching; Keycloak auth for ERP modules.
7. CHAPTER IV · CREATIONS: 4 projects shown as glowing planets/worlds with name, one-liner and tags:
   - AI Interview Copilot: personalized interview-prep roadmaps from a resume, role, company and timeline (React, Spring Boot, PostgreSQL, LLM).
   - Yatrik: Airbnb-style booking backend with concurrency-safe availability, dynamic pricing, Stripe (Java, Spring Boot, PostgreSQL).
   - RAG File Search: offline semantic search over local files with grounded LLM answers (Python, embeddings, vector search).
   - Smart Meeting Summary Generator: schema-validated structured summaries, multi-provider LLM (Python, Streamlit).
   Clicking a project opens /projects/:slug as an overlay with a "split open" transition inspired by a luxury watch opening into an exploded view: the planet morphs into a panel, the panel splits in half down the center, and four labeled layer plates (UI, API, AI, DATA) separate in 3D depth, then settle into a vertical architecture diagram. Below: Problem, Solution, Architecture, Tech stack, Key decisions, Challenges, Impact, Links. Esc or Close reverses the animation and returns to the same scroll position.
8. CHAPTER V · IMPACT: Led theater teams at state-level competitions; shipped 3 full-stack GenAI apps; Generative AI with LLMs certification (DeepLearning.AI). Counters animate in; a soft red nebula blooms.
9. EPILOGUE: "Let's build what's next." Links: LinkedIn (linkedin.com/in/vishvajit09), GitHub (github.com/Vishvajitjadhav), email placeholder, "Download resume". Then space shrinks into a pupil and the camera pulls back out to the portrait as a closing bookend.

UI CHROME
- A thin fixed chapter rail on the right with dots and labels; the active chapter is crimson; click to fly there.
- A small "Resume" button always visible top-right.

QUALITY
- All text is real HTML (not in the canvas). Respect prefers-reduced-motion: zoom becomes a fade and travel becomes plain stacked sections over static stars.
- Responsive down to 360px wide. Animate only transform, opacity and clip-path.
- Keep code clean: feature folders (prologue, eye-transition, space, chapters, project-detail, epilogue), content in typed data files, design tokens as CSS variables.
```
