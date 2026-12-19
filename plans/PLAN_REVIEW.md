# Plan Review

A critical pass over the plan before implementation, with the changes it caused.

## What holds up

- The story order (portrait, eye, space, chapters, projects, bookend) matches the brief and the Ramayana inspiration.
- Text stays HTML over one canvas, which protects accessibility, SEO and performance at the same time.
- "One signature effect per chapter" directly answers "should not look overwhelming".

## Issues found and adjustments

| # | Issue | Adjustment |
|---|---|---|
| 1 | A long cinematic scroll can feel slow to recruiters | Cap the total journey at about 10 to 12 viewport heights. Skip intro + chapter nav are Must, not Should. |
| 2 | The two riskiest effects (eye zoom, split-open) come late, in Phases 2 and 5 | Add a throwaway **spike** at the end of Phase 1: rough eye zoom and rough split-open on placeholders, checked in Safari and on mobile, before building polish on top |
| 3 | GSAP and Motion could fight over the same element | Rule in ADR-1: GSAP owns scroll-driven elements, Motion owns mount/unmount and layout. Never both on one node. |
| 4 | Project detail content doesn't exist yet and blocks Phase 5 | Collect it now, in parallel with Phases 1 to 4 (template in CONTENT.md) |
| 5 | Opening an overlay while ScrollTrigger pins are active can jump the scroll | Stop Lenis and freeze ScrollTrigger while the overlay is open; restore on close |
| 6 | The eye position differs between desktop and mobile crops | Store eye coordinates per crop in `content/profile.ts`; pick by media query |
| 7 | An AI portrait can look uncanny and hurt trust | Review gate at M1: if it looks off, use the real photo with color grading instead |
| 8 | Phases 2 and 3 have no dependency on each other | They can be built in either order; the space scene can start while the portrait is being generated |

## Review after the prototype (2026-12-17)

Vishvajit's feedback on the first sketch: the landing felt basic next to the journey, the journey felt linear, and it should feel like a cinematic Marvel-style film with more animation and 3D. The prototype answered this, and the plan changed:

| Change | Where |
|---|---|
| Added a cinematic frame (letterbox, timecode, grain, chapter rail) as app shell | DESIGN_DECISIONS, ADR-8, Phase 2 |
| Added an opening title sequence | FR-0, US-1.0, Phase 2 |
| Chapters became places (planet surface, skill objects, stations, worlds, nebula) | FR-4 to FR-6, Phase 4 |
| Display font changed from Instrument Serif to Cinzel, then to Outfit (light, relaxed; chosen from eight samples) | DESIGN_DECISIONS |
| Recorded GSAP pitfalls found while prototyping | ADR-10 |
| The eye-zoom spike is done; the split-open spike remains | Phase 1 |

## Remaining open decisions (need Vishvajit)

1. ~~Approve the palette and fonts~~ Approved: crimson on void, Outfit + Inter + JetBrains Mono
2. Contact form service or mailto only
3. Domain name (for example vishvajitjadhav.dev) or a Vercel subdomain
4. Answers to the open questions in CONTENT.md
