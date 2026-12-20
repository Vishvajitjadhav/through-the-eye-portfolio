# Through The Eye

**The portfolio of Vishvajit Jadhav, AI Engineer.**
_Built to think. Engineered to scale. Shipped to last._

A cinematic, scroll-driven portfolio. You start at a portrait, dive into the eye, and fly through space past Earth, a field of skill logos, an asteroid belt, a ringed planet and floating project windows, until the story closes back into the eye.

![Landing: the portrait under a spotlight, the name behind the head](docs/screenshots/01-landing.jpg)

## The story

|                                                                                                                                                                      |                                                                                                                  |
| -------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------- |
| ![Into space](docs/screenshots/02-into-space.jpg)                                                                                                                    | ![About, beside Earth](docs/screenshots/03-about-earth.jpg)                                                      |
| **The dive.** One scroll carries you slowly through the eye: a drawn iris locks onto the real one, then the pupil opens onto space. Scroll up and it plays back out. | **About.** A procedural Earth with oceans, climate-coloured land, clouds, city lights and atmosphere.            |
| ![Skills](docs/screenshots/04-skills.jpg)                                                                                                                            | ![Experience](docs/screenshots/05-experience.jpg)                                                                |
| **Skills.** Real logos float in space, one cluster per discipline; hovering a discipline lights its cluster.                                                         | **Experience.** Every role on a dated timeline, the current one highlighted, with details for the selected role. |
| ![Projects](docs/screenshots/06-projects.jpg)                                                                                                                        | ![Contact](docs/screenshots/07-contact.jpg)                                                                      |
| **Projects.** Each project floats as an app window showing its screenshot; click one to open its case study.                                                         | **Contact.** Email with one-click copy, links and résumé.                                                        |

![Ending: space closes into a pupil and pulls back to the portrait](docs/screenshots/08-ending.jpg)

## Features

- **One continuous film.** A single scroll track drives every scene: GSAP ScrollTrigger timelines on the page, a camera flight through a Three.js scene behind it, Lenis for smooth scrolling.
- **Guided scrolling.** Every wheel flick, swipe or arrow key glides calmly to the next stop: each chapter, and each role in Experience. Scrolling fast never skips content, and the eye dive always plays in full.
- **The eye dive.** The portrait zooms toward the eye while the name and text glide away. A drawn iris is pinned to the real eye every frame, painted once and only moved on the GPU, so it stays smooth.
- **Space that stays fast on laptops.** The Milky Way and nebula clouds are painted once into textures instead of being computed every frame. Every shader is compiled and drawn once during the landing, so nothing freezes the scroll later. Integrated laptop GPUs render the 3D at 80% resolution, and phones get less detail.
- **Depth on the landing.** A cut-out portrait leans toward the cursor while the name and spotlight drift at different depths; the résumé card tilts and catches a glare.
- **Accessible.** Reduced-motion users get simple fades and a 2D starfield. Content is real HTML, keyboard reachable, with visible focus.

## Tech stack

React 19, TypeScript, Vite · Three.js with React Three Fiber, Drei and postprocessing · GSAP with ScrollTrigger · Lenis · Motion · Vitest · ESLint and Prettier

Logos from [Simple Icons](https://simpleicons.org) (CC0). Fonts: Outfit, Inter and JetBrains Mono, self-hosted.

## Getting started

Requires Node.js 22 or newer.

```bash
npm install
npm run dev        # http://localhost:5173
```

| Command           | What it does                                     |
| ----------------- | ------------------------------------------------ |
| `npm run build`   | Type-check and build for production into `dist/` |
| `npm run preview` | Serve the production build                       |
| `npm run test`    | Run the unit tests (Vitest)                      |
| `npm run lint`    | ESLint                                           |
| `npm run format`  | Prettier                                         |

### Updating content

Everything you read on the site lives in [`src/content`](src/content): profile, skills, experience, projects, impact and achievements. The résumé served by the Download CV buttons is [`public/resume.pdf`](public/resume.pdf).

### Regenerating assets

- **Portrait cut-out:** `python scripts/make-cutout.py src/assets/portrait-hd.webp src/assets/portrait-cutout.webp` (needs Pillow and NumPy).
- **README screenshots:** run `npm run build && npm run preview`, then `node scripts/screenshots.mjs` (uses your installed Edge or Chrome).

## Project structure

```
src/
  app/            routes and the film page
  content/        all text and data shown on the site
  features/
    prologue/     the landing card
    eye-transition/  the dive into the eye, and the automatic dive in/out
    space/        the WebGL universe: camera flight, Earth, Milky Way, asteroids, planets
    chapters/     About, Skills, Experience, Projects, Impact (text + their 3D pieces)
    epilogue/     Contact and the closing end card
    project-detail/  case-study overlay for each project
    frame/        top bar, chapter rail, film frame
    story/        the scroll track and scene timings
docs/             requirements, design decisions, architecture, screenshots
plans/            the phased implementation plan
scripts/          asset tools (portrait cut-out, screenshots)
```

More detail: [design decisions](docs/DESIGN_DECISIONS.md) · [architecture](docs/ARCHITECTURE.md) · [setup and dependencies](SETUP.md) · [implementation plan](plans/00-overview.md)
