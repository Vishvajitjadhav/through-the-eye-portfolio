# Implementation Plan: Overview

Build order follows the story, but foundations come first so each phase can be previewed on its own.

| Phase | Plan | Delivers | Depends on |
|---|---|---|---|
| 1 | [01-foundation.md](01-foundation.md) | Project scaffold, tokens, fonts, content data, routing shell | none |
| 2 | [02-prologue-and-eye.md](02-prologue-and-eye.md) | Cinematic frame, opening sequence, portrait hero, zoom into the eye | 1 (placeholder portrait until assets arrive) |
| 3 | [03-space-scene.md](03-space-scene.md) | Real-feeling space (nebula, dust, depth of field, bloom), warp, flying camera, custom cursor | 2 |
| 4 | [04-chapters.md](04-chapters.md) | Origin (planet landing), Toolkit (skill objects), Journey (stations), Impact (nebula) | 3 |
| 5 | [05-projects.md](05-projects.md) | Project worlds, split-open transition, detail pages | 3, project content |
| 6 | [06-epilogue.md](06-epilogue.md) | Contact, resume, pull-back bookend | 2, 4 |
| 7 | [07-polish-and-launch.md](07-polish-and-launch.md) | Reduced motion, mobile, performance, SEO, deploy | all |

Self-review of this plan: [PLAN_REVIEW.md](PLAN_REVIEW.md)

## Milestones

| Milestone | After phase | What Vishvajit reviews |
|---|---|---|
| M1: First impression | 2 | Portrait + eye zoom feel |
| M2: The journey | 4 | Pacing of travel, readability of chapters |
| M3: Depth | 5 | Project split-open effect and detail layout |
| M4: Launch | 7 | Full site on a live URL |

## Definition of done (every phase)

- Meets the acceptance criteria in its plan
- `npm run lint`, `npm run build` and `npm run test` pass
- Works on desktop Chrome and a mobile viewport
- Reduced-motion path checked
- No unused code, no commented-out code
