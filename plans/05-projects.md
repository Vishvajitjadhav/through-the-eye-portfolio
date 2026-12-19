# Phase 5: Projects

**Goal:** projects as worlds, and a detail view that opens each app up like a watch.

## Status (2026-12-19): built

- **Creations chapter:** six lit planets (day/night terminator, banded surface, fresnel atmosphere, glow shell) in a staggered layout right of the text, each with a clickable ring marker. The pill list on the left is the accessible, keyboard path; hovering either lights the planet.
- **Overlay route:** `/projects/:slug` is a child of the film route, so the film stays mounted underneath and closing returns to the same scroll position. Deep links skip the opening sequence and park the film at Creations.
- **Split open:** a circle with the project name closes over the film and splits into two semicircles (Motion, about 1.1 s). Content rises in beneath.
- **Architecture:** concentric rings (UI, API, AI, Data) that lift apart in 3D when scrolled into view and settle flat, with a legend of notes per layer.
- **Content per project:** hero (label, title, tagline, link pills, stack pills), gallery (soft round frame, circular thumbnails, "Concept illustration" badge where relevant, emblem when no image), problem/solution, architecture, decisions, challenges, impact, next world.
- **Accessibility:** `role="dialog"`, `aria-modal`, focus moves to the close button and returns to the opener; the film behind is `inert`; Esc closes; `MotionConfig reducedMotion="user"`.
- The overlay is lazy-loaded (37 KB gzip) so it does not slow the landing page.

## Follow-ups

- Real screenshots for Yatrik and Smart Meeting Summary (current images are concept art and labelled as such).
- Gurucool concept illustration (prompt in `prompts/project-image-prompts.md`).
- Employer approval for ERP screenshots.
