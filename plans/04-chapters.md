# Phase 4: Chapters as Places

**Goal:** each chapter is a place the camera arrives at, with one signature effect, and stays easy to read.

## Tasks

1. `components/ChapterHeading.tsx`: mono label ("Chapter II"), Outfit title, optional lead
2. `features/chapters/origin`: planet rises, camera descends and lands, layered SVG ridges walk forward (ADR-9); about, storyteller hook, education
3. `features/chapters/toolkit`: 7 domains as clusters of 3D objects (simple low-poly crystals with crimson edge light) orbiting slowly; HTML labels anchored to them; plain list for screen readers
4. `features/chapters/journey`: each job is a station (ring structure with a glowing core) the camera flies past in time order; a card per station with role, company, dates, outcomes, tags
5. `features/chapters/impact`: red nebula blooms; counters rise; theater leadership, certifications, shipped products
6. Warp or drift transitions between chapters (from Phase 3), never a hard cut
7. Shared reveal helper in `lib/` (masked title rise, body fade and rise)

## Status (2026-12-17)

Built:
- **Origin:** planet rises, camera lands, three SVG ridge layers walk forward and drop away on lift-off; bio, storyteller line, education.
- **Toolkit:** readable list of 7 disciplines (left) and 7 crystal clusters in 3D (dark faces, crimson edges that bloom). Hovering a discipline flares and spins its cluster. Labels are DOM elements that the 3D scene positions each frame through `toolkitBridge` (no drei `Html`, which created extra React roots and logged unmount errors under StrictMode).
- **Journey:** one crimson ring per role on the path; the camera flies through each ring while that role's card is shown. `stations.ts` is unit-tested so rings and cards stay in sync.
- **Impact:** counters (3 apps, 4 roles, 8.49 CGPA) count up with scroll while a red nebula blooms; leadership and certification listed.
- Shared `revealChapter()` with `enterAt` and `exitAt` timing.
- Checked on 1440×900, 375×812 and 375×667: every chapter fits above the bottom bar.

Open: Creations (projects) is Phase 5; screen readers only reach chapter text while its scene is on screen (Phase 7 accessibility pass).

## Acceptance

- [ ] Every chapter readable in under 15 s
- [ ] All text is real HTML
- [ ] Chapter rail jumps fly the camera to the chapter smoothly
- [ ] No two big effects run at the same moment
