# Business Requirements Document: "Through The Eye"

| | |
|---|---|
| Owner | Vishvajit Jadhav |
| Version | 1.1 |
| Date | 2026-12-17 |
| Status | Direction approved (cinematic prototype, Outfit) |

## 1. Purpose

A personal portfolio that tells Vishvajit's professional journey as a short cinematic story. A visitor dives into his eye, travels through a universe and meets his skills, experience, projects, education and leadership. The goal is to be remembered, and then to be contacted.

## 2. Business objectives

| ID | Objective | Measure |
|---|---|---|
| BO-1 | Stand out among AI/backend engineer candidates | A recruiter recalls the site after one visit |
| BO-2 | Communicate depth, not just skills | Each project page explains problem, architecture and impact |
| BO-3 | Turn visits into conversations | Contact or resume action reached in under 3 clicks from anywhere |
| BO-4 | Prove engineering quality | Lighthouse Performance ≥ 85 desktop / ≥ 70 mobile, Accessibility ≥ 95 |

## 3. Target audience

| Persona | Needs | Time on site |
|---|---|---|
| Recruiter / talent partner | Role, experience, resume, contact. Fast. | 30 to 90 s |
| Hiring manager / tech lead | Project depth, architecture, trade-offs | 3 to 8 min |
| Peer / collaborator | Interesting work, contact | 1 to 3 min |

## 4. Scope

### In scope
- Opening title sequence and a cinematic frame (letterbox, timecode, film grain)
- Landing: AI-generated portrait, name, role
- Scroll-driven zoom into one eye, through the iris, then a warp into space
- An immersive journey through five chapters, each a place: Origin (planet landing), Toolkit (skill objects), Journey (stations), Creations (project worlds), Impact (nebula)
- Project detail view with a "split open" exploded-architecture transition
- Contact epilogue with resume download
- Chapter navigation and "skip intro" for fast visitors
- Responsive (mobile, tablet, desktop) and reduced-motion support
- Deploy to Vercel (or GitHub Pages)

### Out of scope (v1)
- CMS or admin panel (content lives in typed files)
- Blog
- Multi-language
- Backend for the contact form (use a form service or mailto)

## 5. Functional requirements

| ID | Requirement | Priority |
|---|---|---|
| FR-0 | A short opening title sequence (≤ 4 s) plays on first load; any input skips it | Must |
| FR-1 | Landing shows portrait, name and role within 2 s on broadband, framed as a film (letterbox, timecode, scene label) | Must |
| FR-2 | Scrolling zooms the camera into the eye, through the iris, and warps into space | Must |
| FR-3 | A "Skip intro" control jumps straight to the journey | Must |
| FR-4 | Each chapter is a place the camera travels to (a planet surface, open space, stations, worlds, a nebula), not a flat section | Must |
| FR-5 | Skills appear as 3D objects grouped by domain, with a plain HTML list for accessibility | Must |
| FR-6 | Experience appears as stations passed in time order | Must |
| FR-7 | Each project appears as a world; clicking opens its detail view | Must |
| FR-8 | Project detail opens with a split/exploded transition and shows problem, solution, architecture layers, stack, challenges, impact, links | Must |
| FR-9 | Project detail has its own URL (`/projects/:slug`) and can be shared | Must |
| FR-10 | Chapter navigation shows where the visitor is and lets them jump | Should |
| FR-11 | Resume download is available at all times | Must |
| FR-12 | Contact epilogue with email, LinkedIn, GitHub | Must |
| FR-13 | Ending zooms back out of the eye to the portrait (bookend) | Could |
| FR-14 | Subtle ambient sound, off by default, toggled from the top bar (never a blocking gate) | Could |
| FR-16 | After the eye, space feels real: nebula volume, dust with depth of field, bloom, a flying camera with speed ramps | Must |
| FR-17 | Custom cursor (dot and ring) that reacts to interactive elements and disturbs nearby dust in 3D; system cursor on touch and reduced motion | Should |

## 6. Non-functional requirements

| ID | Requirement |
|---|---|
| NFR-1 | 60 fps on a mid-range laptop; no scroll jank |
| NFR-2 | Initial JS ≤ 250 KB gzip; 3D scene lazy-loaded |
| NFR-3 | `prefers-reduced-motion` gives a calm, fully readable version |
| NFR-4 | WCAG 2.1 AA contrast; keyboard navigable; real text (not baked into images or canvas) |
| NFR-5 | Works in the latest Chrome, Edge, Safari and Firefox; graceful fallback without WebGL |
| NFR-6 | SEO: titles, meta, Open Graph image, semantic HTML |
| NFR-7 | Code: TypeScript strict, feature-based folders, ESLint and Prettier clean |

## 7. Experience principles

1. **A film, not a page.** Every chapter is a scene in a place, with one idea and one signature effect.
2. **Calm, not crowded.** Lots of black space and one accent (red). Motion serves meaning.
3. **Respect time.** A recruiter can get everything in 60 seconds via skip and nav.
4. **Depth on demand.** The surface is simple; the details live in project pages.

## 8. Assumptions and dependencies

- Vishvajit supplies a portrait photo for AI stylization (prompts in `prompts/portrait-image-prompts.md`)
- Project detail content (architecture, links) is supplied by Vishvajit
- Hosting on Vercel free tier or GitHub Pages

## 9. Risks

| Risk | Mitigation |
|---|---|
| Heavy 3D slows mobile | Lazy-load, cap pixel ratio, lighter mobile scene, static fallback |
| Intro too long annoys recruiters | Skip intro, short scroll distance, persistent nav |
| AI portrait looks uncanny | Use the real photo as reference, add subtle grading, review before use |
| Scope creep from too many effects | One signature effect per chapter (see design decisions) |

## 10. Acceptance

v1 is accepted when every "Must" FR is met, all NFR targets pass, and Vishvajit signs off on content and visuals.
