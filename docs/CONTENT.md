# Content Source of Truth

Merged from the resume (PDF) and the live portfolio. In code this becomes typed data under `src/content/`.

## Identity

- **Name:** Vishvajit Ajit Jadhav
- **Role (hero):** AI Software Engineer
- **Sub-line:** Java · Spring Boot · LLM & RAG Systems
- **Location:** Pune, India
- **Links:** linkedin.com/in/vishvajit09 · github.com/Vishvajitjadhav · x.com/Vishvajit1009

## Story hook

> Engineer by craft, storyteller by nature. I write and perform in theater, and I build backend systems and AI that hold up in production.

## About

Software Engineer working at the intersection of Java/Spring Boot backends and production AI. Currently an AI Developer at Speed IT Innovations, building LLM-powered features and RAG pipelines for real users. Cares about correctness under load: concurrency-safe transactional services, clean architecture, APIs that hold up in production. Theater storyteller, which sharpened collaboration, clarity and calm under pressure.

## Skills (constellations)

| Constellation | Stars |
|---|---|
| AI Engineering | LLM Integration, RAG Pipelines, Embeddings & Vector Search, Prompt Engineering, Guardrails & Output Validation, LLM Evaluation, Claude |
| Backend | Java, Spring Boot, Spring Security (JWT), REST APIs, Microservices, JPA/Hibernate, Node.js, .NET Core, FastAPI, Keycloak |
| Languages | Java, Python, SQL, JavaScript, TypeScript, C# |
| Data | PostgreSQL, MySQL, Redis, Indexing, Query Optimization |
| Frontend | React, Next.js, HTML, CSS |
| Cloud & Tools | AWS (EC2, S3), Docker, Git, Jenkins, Maven, JUnit, Postman |
| Foundations | DSA, System Design, OOP, Design Patterns, Multithreading, Agile/Scrum |

## Experience (waypoints)

1. **Software Engineer Intern**, Elite Softwares, Pune (Jan 2023 to Dec 2023)
   - RESTful APIs in Java/Spring Boot; relational schema design
   - Optimized SQL for CRUD, validation and performance
2. **Software Engineer**, Consultadd Inc., Pune (May 2025 to Oct 2025)
   - Concurrency-safe transactional services in Java/Spring Boot for US SMB clients
   - SQL and data-access optimization on large datasets
   - Turned client requirements into working prototypes and APIs (Python, Streamlit, Java)
3. **Independent AI Engineering**, self-directed (Nov 2025 to Apr 2026)
   - GenAI and full-stack Java sprint; shipped three applications
   - RAG, LLM integration, payments, concurrency-safe design
4. **AI Developer**, Speed IT Innovations, Pune (May 2026 to present)
   - Gurucool AI: production AI teacher-education platform (Python, Node.js, React)
   - LLM guardrails, input/output validation, response evaluation, RAG
   - Lower LLM latency through prompt optimization, streaming and caching; Docker
   - ERP modules (React, .NET, Keycloak auth and access control)

## Projects (worlds)

| Slug | Name | One-liner | Stack | Date |
|---|---|---|---|---|
| `ai-interview-copilot` | AI Interview Copilot (Live) | Personalized interview-prep roadmap from resume, target role, company and prep time | React, Spring Boot, Spring Security, PostgreSQL, Groq LLM | Mar 2026 |
| `yatrik` | Yatrik Hotel Booking | Airbnb-style backend with concurrency-safe availability, dynamic pricing and Stripe payments | Java, Spring Boot, PostgreSQL, Stripe | Jan 2026 |
| `rag-file-search` | RAG File Search | Offline semantic search across local files with grounded LLM answers | Python, Embeddings, Vector Search, LLM | Dec 2025 |
| `meeting-summary` | Smart Meeting Summary Generator | LLM summarizer with schema-validated structured output, multi-provider | Python, Streamlit, LLM | Feb 2026 |

Detail-page fields per project: problem, solution, architecture layers (frontend / API / AI / data), key decisions, challenges, impact, links. **Needs input from Vishvajit** (see open questions).

## Education

- **B.E. Computer Engineering**, Savitribai Phule Pune University (PVPIT), 2020 to 2024, CGPA 8.49/10

## Leadership & Impact

- Led theater teams at state-level competitions; writer and performer
- Shipped 3 full-stack GenAI applications end to end
- Certified: Generative AI with LLMs (DeepLearning.AI, 2026)
- In progress: AWS Certified Developer Associate (target Sep 2026)

## Project sources (2026-12-18)

Project details in `src/content/projects.ts` come from each GitHub repo's README and source code, and links from the old portfolio's `Projects.jsx`. Where a README promised more than the code does, the site describes the code:
- RAG File Search: the LLM answer step was removed in code, so it is presented as semantic file retrieval with trust scores.
- Smart Meeting Summary: only Groq is implemented; "multi-provider" is presented as "provider isolated so it can be swapped".

Images: the AI Interview Copilot image is a real screenshot. Yatrik and Meeting Summary images from the old portfolio are AI concept art and are flagged `illustration: true`. ERP screenshots come from staging with the client logo and user name blurred (needs employer approval before going public). Gurucool has no image yet (prompt in `prompts/project-image-prompts.md`).

## Open questions

1. Consultadd title: resume says **Trainee Engineer**, portfolio says **Software Engineer**. Which one is correct?
2. AWS cert target was Sep 2026, which has passed. Is it done, or is there a new date?
3. Do any impact numbers exist (latency cut by X%, users served, response accuracy)? Numbers make the Impact chapter land.
4. Theater: name of the play or competition, and any award?
5. For each project: problem, architecture notes, live and GitHub links, screenshots.
