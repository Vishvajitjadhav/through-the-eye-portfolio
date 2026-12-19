# User Stories

Format: *As a [persona], I want [goal], so that [benefit].* Each story maps to BRD requirements.

## Epic 1: First impression

**US-1.0: Feel like a film is starting** (FR-0)
As a visitor, I want a short opening title sequence, so that I know at once this is a story and not a résumé page.
- [ ] A red slit of light splits the black screen and the letterbox opens
- [ ] The name rises line by line; the frame chrome fades in
- [ ] Finishes in ≤ 4 s; any click, scroll, key or touch completes it instantly
- [ ] Skipped entirely with reduced motion

**US-1.1: See who he is instantly** (FR-1)
As a recruiter, I want to see his face, name and role the moment the page loads, so that I know whose site this is.
- [ ] Portrait, name and role are visible above the fold
- [ ] Text is real HTML, not part of the image
- [ ] Largest Contentful Paint < 2.5 s

**US-1.2: Be drawn in** (FR-2)
As a visitor, I want scrolling to pull me into his eye, so that the site feels like the start of a story.
- [ ] Scroll progress drives the zoom (scrubbed, reversible)
- [ ] Zoom centers on the eye, the iris fills the screen, the pupil opens, and stars warp
- [ ] A scroll cue tells me to scroll

**US-1.3: Skip the show** (FR-3)
As a busy recruiter, I want to skip the intro, so that I get to the facts.
- [ ] "Skip intro" is visible on the landing and works with the keyboard
- [ ] Skipping lands at the start of Chapter I

## Epic 2: The journey

**US-2.1: Know where I am** (FR-10)
As a visitor, I want a chapter indicator, so that I don't feel lost in space.
- [ ] Current chapter is highlighted
- [ ] Clicking a chapter flies there smoothly

**US-2.2: Understand his origin**
As a hiring manager, I want a short "who I am" chapter, so that I understand his background and what drives him.
- [ ] The camera lands on a planet and walks forward over its ridges
- [ ] About, education and the storyteller hook appear together

**US-2.3: Scan his skills** (FR-5)
As a recruiter, I want skills shown as objects grouped by domain, so that I can match them to the role quickly.
- [ ] 7 domains, each a labeled cluster of 3D objects
- [ ] Skill names are readable HTML labels, also listed in a plain fallback

**US-2.4: Follow his career** (FR-6)
As a hiring manager, I want experience in time order with key outcomes, so that I see growth.
- [ ] Each job is a station the camera flies past, oldest to newest
- [ ] Each station shows role, company, dates, 2 to 3 outcomes, stack tags

**US-2.5: See his impact and leadership**
As a hiring manager, I want evidence of leadership and impact, so that I see more than code.
- [ ] Theater leadership, certifications and shipped products shown

## Epic 3: Projects in depth

**US-3.1: Browse projects** (FR-7)
As a tech lead, I want each project shown as a distinct world with a one-line summary, so that I can pick what interests me.

**US-3.2: Open a project** (FR-8)
As a tech lead, I want clicking a project to split it open into its layers, so that I can explore how it's built.
- [ ] Transition: the card splits and layers separate (UI, API, AI, data)
- [ ] The page shows problem, solution, architecture, stack, challenges, impact, links
- [ ] Close or Back returns me to the same place in the journey

**US-3.3: Share a project** (FR-9)
As a recruiter, I want a direct link to a project, so that I can send it to the hiring manager.
- [ ] `/projects/:slug` loads the detail view directly

## Epic 4: Connect

**US-4.1: Get the resume** (FR-11)
As a recruiter, I want to download the resume from anywhere, so that I can add it to the pipeline.

**US-4.2: Reach out** (FR-12)
As a recruiter, I want email and LinkedIn in one place at the end, so that I can contact him.

**US-4.3: Return to the portrait** (FR-13)
As a visitor, I want the story to end by pulling back out of the eye, so that it feels complete.

## Epic 5: Inclusive and fast

**US-5.1: Reduced motion** (NFR-3)
As a motion-sensitive visitor, I want a calm version, so that I can read without discomfort.
- [ ] With `prefers-reduced-motion`, zoom becomes a fade and travel becomes simple scroll sections

**US-5.2: Mobile** (NFR-1, NFR-5)
As a mobile visitor, I want the story to work on my phone, so that I get the same impression.
- [ ] Touch scroll works, the scene is lighter, text stays readable at 360 px width

**US-5.3: Keyboard and screen reader** (NFR-4)
As a keyboard or screen-reader user, I want all content and actions reachable, so that I can use the site fully.
