import copilotImage from '@/assets/projects/ai-interview-copilot.webp';
import erpApprovalMap from '@/assets/projects/erp-approval-map.webp';
import erpWorkflows from '@/assets/projects/erp-approval-workflows.webp';
import erpAssetDashboard from '@/assets/projects/erp-asset-dashboard.webp';
import erpAssetRegister from '@/assets/projects/erp-asset-register.webp';
import erpAssetTimeline from '@/assets/projects/erp-asset-timeline.webp';
import erpDepreciation from '@/assets/projects/erp-depreciation.webp';
import erpMaintenanceCalendar from '@/assets/projects/erp-maintenance-calendar.webp';
import erpMaintenanceOrders from '@/assets/projects/erp-maintenance-orders.webp';
import gurucoolChat from '@/assets/projects/gurucool-chat.webp';
import gurucoolConclusion from '@/assets/projects/gurucool-conclusion.webp';
import gurucoolDashboard from '@/assets/projects/gurucool-dashboard.webp';
import gurucoolExplainBack from '@/assets/projects/gurucool-explain-back.webp';
import gurucoolResult from '@/assets/projects/gurucool-result.webp';
import gurucoolAdminDashboard from '@/assets/projects/gurucool-admin-dashboard.webp';
import gurucoolLogin from '@/assets/projects/gurucool-login.webp';
import gurucoolPdAssignment from '@/assets/projects/gurucool-pd-assignment.webp';
import gurucoolTeacherDashboard from '@/assets/projects/gurucool-teacher-dashboard.webp';
import meetingImage from '@/assets/projects/meeting-summary.webp';
import yatrikImage from '@/assets/projects/yatrik.webp';
import type { Project } from '@/types/content';

const GITHUB = 'https://github.com/Vishvajitjadhav';
const driveVideo = (id: string) => `https://drive.google.com/file/d/${id}/view`;

export const projects: Project[] = [
  {
    slug: 'ai-interview-copilot',
    name: 'AI Interview Copilot',
    tagline:
      'Personalized interview-prep roadmaps from a resume, target role, company and prep time.',
    date: '2026-03',
    stack: ['React', 'TypeScript', 'Spring Boot', 'Spring Security', 'PostgreSQL', 'Groq LLM'],
    live: true,
    problem:
      'Interview advice is generic. Candidates need a plan that fits their own resume, the company and role they are targeting, and the time they actually have.',
    solution:
      'Upload a PDF resume, name the company, role and prep time. The backend extracts the resume, builds a grounded prompt, and an LLM returns a structured plan: company overview, hiring psychology, a phased roadmap, expected technical and behavioural questions, and focus areas. Sessions are saved so past plans can be reopened.',
    layers: [
      {
        name: 'UI',
        notes: [
          'React 18, TypeScript, Vite and Tailwind, deployed on Vercel',
          'Roadmap, questions, focus-area and company-insight views',
          'Protected routes with an auth context',
        ],
      },
      {
        name: 'API',
        notes: [
          'Spring Boot 3 on Java 17 with stateless JWT security and BCrypt',
          'Multipart analyze endpoint plus session history and detail endpoints',
          'Central exception handling; multi-stage Docker build',
        ],
      },
      {
        name: 'AI',
        notes: [
          'Groq Llama 3.3 70B in JSON mode with a schema-defined system prompt',
          'Responses normalized into typed DTOs, with markdown fences stripped',
          'Mock provider keeps the app usable when no key is set or the LLM fails',
        ],
      },
      {
        name: 'Data',
        notes: [
          'PostgreSQL via JPA: users, interview sessions and results',
          'Roadmap, questions and focus areas stored as JSON alongside the raw AI reply',
          'PDF text extracted with Apache PDFBox, capped to fit the model context',
        ],
      },
    ],
    decisions: [
      'Kept AI integration, business logic and API layers separate, so the model provider can change without touching the rest.',
      'Forced JSON-mode output against a fixed schema so every reply parses into the same structure.',
      'Stored results as JSON plus the raw AI response, so history re-renders without calling the model again.',
    ],
    challenges: [
      'Inconsistent LLM output: strict schema prompts, fence stripping and typed mapping make it reliable.',
      'Long resumes overflowing the context window: text is trimmed to a safe size before prompting.',
    ],
    impact: ['Deployed and live for anyone to try'],
    links: [
      { label: 'Live app', href: 'https://ai-interview-copilot-sooty.vercel.app' },
      { label: 'GitHub', href: `${GITHUB}/ai-interview-copilot` },
      { label: 'Demo video', href: driveVideo('11gO18mUmLRy-MPVTTWdJ_ef22SEtP7Ts') },
    ],
    images: [{ src: copilotImage, alt: 'AI Interview Copilot landing page' }],
  },
  {
    slug: 'gurucool-ai',
    name: 'Gurucool AI',
    tagline:
      'An AI coaching tutor for teachers that teaches from each school’s own training documents, stays on topic, and grades what the teacher actually understood.',
    date: '2026-05',
    stack: [
      'TypeScript',
      'Node.js',
      'Next.js',
      'OpenAI',
      'pgvector',
      'RAG',
      'LlamaParse',
      'DeepEval',
      'Vercel',
    ],
    live: true,
    work: { company: 'Speed IT Innovations' },
    role: {
      title: 'I owned the LLM layer, from retrieval to grading.',
      summary:
        'The wider team built the product screens and platform. My part was everything the AI does on a turn: what goes into the model, which model answers, how the answer is checked, and how the teacher is scored.',
      flow: [
        { label: 'Teacher chat', tech: 'Next.js 16 · React 19' },
        { label: 'Tutor API', tech: 'Node.js · Express · TypeScript' },
        { label: 'Guardrails', tech: 'Rules + gpt-4o-mini classifiers', mine: true },
        { label: 'RAG retrieval', tech: 'Embeddings · pgvector HNSW', mine: true },
        { label: 'Coaching model', tech: 'gpt-4o · JSON output', mine: true },
        { label: 'Checks & grading', tech: 'Output backstop · rubric evaluator', mine: true },
      ],
      contributions: [
        {
          title: 'RAG on each school’s own documents',
          detail:
            'Ingestion for PDF, Word, PowerPoint, Excel, CSV and scanned images (OCR), token-aware chunking, OpenAI embeddings and pgvector retrieval, so Guru teaches from the school’s material instead of the model’s memory.',
        },
        {
          title: 'Layered guardrails',
          detail:
            'Cheap deterministic rules first, then small-model classifiers for subject scope, relevance and “do my work for me” requests, and a second check on every reply. Each layer times out and fails open, so teachers are never blocked.',
        },
        {
          title: 'Rubric grading & evaluation',
          detail:
            'Rubric-based grading of school assessments and an answer-anchored evaluator that only scores turns where the teacher actually answered, producing the final verdict against the pass mark.',
        },
        {
          title: 'Cost-aware model choice',
          detail:
            'Matched each job to the cheapest model that does it well: gpt-4o-mini for classification and checks, gpt-4o only for the coaching reply, and a small embedding model for retrieval.',
        },
        {
          title: 'Evals for every guard',
          detail:
            'TypeScript fixture suites per guard plus a Python DeepEval harness that runs whole conversations and checks hallucination, phase adherence and repeated questions.',
        },
        {
          title: 'Latency',
          detail:
            'Found that slow pages were cross-region round-trips, not slow queries. Moving compute next to the database and batching queries took pages from 5–10 s to under 2 s.',
        },
      ],
    },
    problem:
      'Schools hand teachers professional-development material, but reading a PDF doesn’t prove anyone learned it. A generic chatbot drifts off topic, invents facts, or simply writes the lesson plan for the teacher. The platform needed a coach grounded in the school’s own documents, that refuses to do the teacher’s work, and that produces a fair score at the end.',
    solution:
      'I own the LLM layer of “Guru”, the platform’s PD tutor. Every turn runs through layered guardrails, retrieval from the school’s indexed documents, the main model, an output check, and an evaluator. The tutor is a phase machine: teach a concept, ask the teacher to explain it back in their own words, then assess against the school’s pass mark.',
    layers: [
      {
        name: 'UI',
        notes: [
          'Next.js 16 and React 19 chat that renders structured coaching cards with a closing question',
          'Result page with verdict, score against the pass mark, and an AI coach’s conclusion',
          'De-duplicated requests so one screen never asks the API twice',
        ],
      },
      {
        name: 'API',
        notes: [
          'Node.js, Express and TypeScript with Prisma, on Vercel serverless',
          'Tutor phase machine: teach → explain-back → assessment',
          'Per-request timing logs for database time and query count',
        ],
      },
      {
        name: 'AI',
        notes: [
          'Deterministic guardrail first, then cheap gpt-4o-mini classifiers for scope, intent and relevance',
          'Output backstop: a second model catches replies that do the work instead of coaching, regenerates once, then falls back to a safe reply',
          'Answer-anchored evaluator scores only turns where the teacher answered Guru’s last question',
          'Every model call has a timeout and fails open, so a slow classifier never blocks a teacher',
        ],
      },
      {
        name: 'Data',
        notes: [
          'PostgreSQL with pgvector and an HNSW cosine index; top-k retrieval per turn',
          'Ingests PDF, DOCX, PPTX, XLSX, CSV and images (OCR via LlamaParse), chunked with tiktoken',
          'Idempotent by content hash; background ingestion with waitUntil and a self-healing sweeper',
        ],
      },
    ],
    decisions: [
      'Layered guardrails: hard rules only for identity and system leaks; subject scope and “coach, don’t do” decided by intent-aware classifiers instead of keywords.',
      'One evaluator is the single source of each reply, with deterministic retry caps and duplicate detection so the conversation always moves forward.',
      'Risky behaviour changes ship behind flags, so the client can switch approaches without a redeploy.',
      'An eval for every guard: TypeScript fixture suites plus a Python DeepEval harness that drives full conversations and checks hallucination, phase adherence and repeated questions.',
    ],
    challenges: [
      'Keyword guardrails refusing real teachers (a maths reflection blocked for the word “drawing”): replaced with intent-aware policy and an output check.',
      'Uploaded documents never reaching the tutor because serverless killed background jobs: fixed with waitUntil, ingest status tracking and a sweeper that resumes parse jobs instead of paying for them twice.',
      'Pages taking 5–10 s: the cause was round-trips across regions, not slow queries. Colocating compute with the database and batching queries brought them under 2 s.',
      'The tutor looping on “explain it back” as several model judgments disagreed: an intent classifier first, one evaluator, and hard caps.',
    ],
    impact: [
      'Live with real teachers',
      'Pages 5–10 s → under 2 s',
      'Payload 276 MB → 6 KB',
      'Guard evals 100% · 0 false blocks',
    ],
    links: [],
    images: [
      {
        src: gurucoolTeacherDashboard,
        alt: 'Teacher dashboard with profile progress and the competency assessment call to action',
      },
      {
        src: gurucoolChat,
        alt: 'Guru opening a coaching session with an agenda and a first question',
      },
      {
        src: gurucoolExplainBack,
        alt: 'The evaluator accepting a teacher’s definition and asking for a concrete example',
      },
      { src: gurucoolResult, alt: 'End-of-session verdict and score against the pass mark' },
      {
        src: gurucoolConclusion,
        alt: 'AI coach’s conclusion with what was learned, a strength, a growth area and a next step',
      },
      { src: gurucoolDashboard, alt: 'A teacher’s assigned PD topics with progress and status' },
      {
        src: gurucoolAdminDashboard,
        alt: 'School admin dashboard with teacher management, approvals and analytics',
      },
      {
        src: gurucoolPdAssignment,
        alt: 'School admin PD catalog for authoring topics and assigning them to teachers',
      },
      { src: gurucoolLogin, alt: 'Gurucool AI sign-in page' },
    ],
    privacyNote:
      'Client work. Screenshots come from test sessions and a demo school account, with any real names blurred; client and school identities, prompts, guardrail rules and infrastructure details are deliberately left out.',
  },
  {
    slug: 'speed-erp',
    name: 'Manufacturing ERP',
    tagline:
      'A multi-tenant ERP for factories, built from scratch. I own the Asset Management module end to end: machines, maintenance, breakdowns, spares and depreciation.',
    date: '2026-07',
    stack: [
      'React 19',
      'TypeScript',
      'TanStack Query',
      '.NET 10',
      'ASP.NET Core',
      'EF Core',
      'PostgreSQL',
      'Keycloak',
      'Docker',
    ],
    live: true,
    work: { company: 'Speed IT Innovations' },
    role: {
      title: 'Founding engineer on a from-scratch ERP; owner of Asset Management.',
      summary:
        'I joined while the platform was being designed and took part in its architecture decisions. I built the Asset Management module across the whole stack, from database tables to the screens a technician uses on a phone, plus the Keycloak sign-in, approvals and alerts around it.',
      flow: [
        { label: 'Web & phone app', tech: 'React 19 · Vite · TanStack', mine: true },
        { label: 'Sign-in & roles', tech: 'Keycloak · OIDC · permissions', mine: true },
        { label: 'API · Asset module', tech: '.NET 10 · CQRS · modular monolith', mine: true },
        { label: 'Jobs & alerts', tech: 'Outbox · email · WhatsApp · IoT', mine: true },
        { label: 'Database', tech: 'PostgreSQL · row-level security' },
      ],
      contributions: [
        {
          title: 'Asset Management, end to end',
          detail:
            'Asset register, a 7-tab asset record with a full timeline, maintenance plans and orders, breakdowns with photo proof, spares, calibration, gate passes and depreciation by financial year. Over 380 commits, the most on the team.',
        },
        {
          title: 'A hard data model, kept clean',
          detail:
            'Assets as positions, equipment and components with install, remove and swap history; meter-based maintenance; depreciation with tax blocks. All on a multi-tenant PostgreSQL schema where row-level security keeps each company’s data apart.',
        },
        {
          title: 'Keycloak, done properly',
          detail:
            'Learned how Keycloak works and wired it in: OIDC sign-in, permission-based access in the form module.resource.action, branded login, invite and password-reset emails, and clean handling of expired sessions.',
        },
        {
          title: 'Written to scale and to maintain',
          detail:
            'Modular monolith with clear module boundaries, CQRS handlers, a transactional outbox for events, and a typed API client generated from OpenAPI, so every new module follows one pattern.',
        },
        {
          title: 'Configurable approvals',
          detail:
            'Approval workflows as data: the first workflow whose conditions match a document and plant is used, with value-based routing and a default fallback.',
        },
        {
          title: 'Built for the shop floor',
          detail:
            'UI reworked for non-technical users: phone breakdown reporting, QR scanning, field hints, Hindi screens, and live machine signals from factory devices with email and WhatsApp alerts.',
        },
      ],
    },
    problem:
      'Manufacturers run machines, maintenance, inventory and procurement across plants on spreadsheets and disconnected tools. A breakdown, a missing spare or an expired calibration costs production hours, and every document needs the right people to approve it.',
    solution:
      'One multi-tenant ERP where each company sees only its own data and each user only what their role allows. The Asset Management module tracks every machine from purchase to disposal: maintenance, breakdowns, spares, downtime, calibration and depreciation, with approvals and alerts built in.',
    layers: [
      {
        name: 'UI',
        notes: [
          'React 19 SPA with TanStack Query and Table, react-hook-form and Zod',
          'One list pattern app-wide: search, filters popover and filter chips',
          'Phone-friendly screens, QR scan, offline photos, English and Hindi',
        ],
      },
      {
        name: 'API',
        notes: [
          'ASP.NET Core on .NET 10, a modular monolith of business modules',
          'CQRS with MediatR, domain events and a transactional outbox',
          'Keycloak JWT with module.resource.action permissions',
        ],
      },
      {
        name: 'Data',
        notes: [
          'PostgreSQL, one schema, tenant isolation by row-level security',
          'EF Core query filters as a second layer; fails closed without a tenant',
          'Background jobs for alerts, depreciation runs and device signals',
        ],
      },
    ],
    decisions: [
      'Modular monolith over microservices: one deployable, strict module boundaries, simpler to run for a small team.',
      'Tenant isolation enforced twice, in the ORM and in PostgreSQL row-level security, so one missed filter can’t leak data.',
      'Centralized identity in Keycloak instead of per-module logins.',
      'Approval rules stored as data, so each company can change them without a release.',
    ],
    challenges: [
      'Modelling assets that move between positions, carry meters and depreciate under tax rules, without the schema turning into a tangle.',
      'Turning real factory processes into screens technicians and supervisors can use without training.',
    ],
    impact: ['Built from scratch', '380+ commits, most on the team', 'Multi-tenant SaaS'],
    links: [],
    images: [
      {
        src: erpAssetDashboard,
        alt: 'Asset dashboard: machines down, overdue maintenance and book value',
      },
      {
        src: erpAssetRegister,
        alt: 'Asset register with class, location, manufacturer and status',
      },
      {
        src: erpAssetTimeline,
        alt: 'An asset’s timeline: every change, stop and maintenance in one place',
      },
      {
        src: erpMaintenanceOrders,
        alt: 'Maintenance orders with assignment, schedule and parts status',
      },
      {
        src: erpMaintenanceCalendar,
        alt: 'Maintenance calendar with preventive and breakdown work',
      },
      { src: erpDepreciation, alt: 'Depreciation by asset with book value and next period' },
      { src: erpWorkflows, alt: 'Approval workflows list in the ERP' },
      { src: erpApprovalMap, alt: 'Approval map showing which workflow handles a document' },
    ],
    privacyNote:
      'Screenshots come from the staging environment with demo data. The customer’s brand and people’s names are removed or blurred.',
  },
  {
    slug: 'yatrik',
    name: 'Yatrik',
    tagline:
      'Airbnb-style booking platform with concurrency-safe availability, dynamic pricing and Stripe payments.',
    date: '2026-01',
    stack: ['Java', 'Spring Boot', 'PostgreSQL', 'Stripe', 'React', 'TypeScript'],
    live: false,
    problem:
      'A booking platform must never sell the same room twice when many people book at once, while still pricing rooms by demand and handling payments and refunds safely.',
    solution:
      'A layered Spring Boot backend that tracks inventory per room per date and locks those rows during booking. Prices are composed from stackable rules and refreshed hourly. Payments run through Stripe Checkout with a verified webhook, and cancellations refund automatically. A React front end covers search, booking and hotel management.',
    layers: [
      {
        name: 'UI',
        notes: [
          'React, TypeScript, TanStack Query and Zod forms',
          'Feature folders for auth, hotels, booking and manager tools',
          'Code-split routes; polls booking status after Stripe redirect',
        ],
      },
      {
        name: 'API',
        notes: [
          'Spring Boot REST API under /api/v1 with JWT and role-based access',
          'Booking flow: init, add guests, pay, cancel with refund, status',
          'Stripe webhook verified by signature; Swagger documentation',
        ],
      },
      {
        name: 'Data',
        notes: [
          'PostgreSQL inventory unique per hotel, room and date',
          'Pessimistic row locks while reserving inventory',
          'Hourly job precomputes prices and each hotel’s daily minimum price',
        ],
      },
    ],
    decisions: [
      'Pessimistic locking inside a transaction, and a check that the locked rows cover every requested night, to make double booking impossible.',
      'Decorator-style pricing rules (surge, occupancy, urgency, holiday) that stack and extend without touching each other.',
      'Two-phase inventory, reserved then booked, with a 10-minute expiry on unpaid bookings.',
    ],
    challenges: [
      'Race conditions when many users book the same room at once.',
      'Keeping booking status in sync with Stripe payments and refunds.',
    ],
    impact: [],
    links: [
      { label: 'GitHub', href: `${GITHUB}/Yatrik-backend` },
      { label: 'Demo video', href: driveVideo('1ij9CAPaNIpBysmKZljSAbhinGGyZXwuD') },
    ],
    images: [{ src: yatrikImage, alt: 'Yatrik concept artwork', illustration: true }],
  },
  {
    slug: 'meeting-summary',
    name: 'Smart Meeting Summary Generator',
    tagline:
      'Turns raw meeting notes into validated topics, decisions and action items with owners.',
    date: '2026-02',
    stack: ['Python', 'Streamlit', 'Groq LLM', 'Pydantic'],
    live: false,
    problem:
      'Meeting notes are messy. Teams need reliable decisions and action items with owners and due dates, without the model inventing anything.',
    solution:
      'Notes go to an LLM with a strict JSON schema at temperature zero. The reply is extracted, normalized to absorb variant keys, and validated with Pydantic before it is shown; missing owners or dates appear as "Not mentioned" instead of being guessed.',
    layers: [
      { name: 'UI', notes: ['Streamlit app: paste notes, generate, read three clear sections'] },
      {
        name: 'AI',
        notes: [
          'Groq Llama 3.1 8B at temperature 0 with a JSON-only system prompt',
          'JSON extraction and normalization layer for inconsistent output',
          'Provider isolated in one module so another LLM can be swapped in',
        ],
      },
      { name: 'Data', notes: ['Pydantic schema for summaries and action items; no database'] },
    ],
    decisions: [
      'Schema-first design: the output contract is defined before the prompt.',
      'Normalize, then validate, then render; invalid output is rejected rather than shown.',
      'Chose Groq after evaluating providers, for speed and no quota blockers.',
    ],
    challenges: ['Hallucinations and inconsistent JSON from the model.'],
    impact: [],
    links: [
      { label: 'GitHub', href: `${GITHUB}/Smart-Meeting-Summary-Generator` },
      { label: 'Demo video', href: driveVideo('1oR49mSGh14Pw9WiO8HKk94mN1JtoJ0oj') },
    ],
    images: [{ src: meetingImage, alt: 'Smart summary concept artwork', illustration: true }],
  },
  {
    slug: 'rag-file-search',
    name: 'RAG File Search',
    tagline:
      'Find the right local document by meaning, fully offline, with a trust score per match.',
    date: '2025-12',
    stack: ['Python', 'LangChain', 'Ollama', 'ChromaDB', 'Streamlit'],
    live: false,
    problem:
      'Finding which file holds an idea usually needs the exact filename or keyword. Private documents should not leave the machine to be searched.',
    solution:
      'PDFs are split into overlapping chunks, embedded with a local Ollama model and stored in a persistent Chroma index. A natural-language query returns the closest files with a relative trust score and a quick way to open them.',
    layers: [
      {
        name: 'UI',
        notes: ['Streamlit search with colour-coded trust scores and open-file actions'],
      },
      {
        name: 'AI',
        notes: [
          'Local Ollama embeddings through LangChain',
          '1,000-character chunks with 200-character overlap',
          'Top-k similarity search, scores normalized into a trust percentage',
        ],
      },
      {
        name: 'Data',
        notes: ['Chroma vector store persisted to disk; built automatically on first run'],
      },
    ],
    decisions: [
      'Everything runs locally, so private documents never leave the machine.',
      'Chunk overlap keeps context across chunk boundaries.',
      'Ranked matches with trust scores instead of generated text: fast and explainable.',
    ],
    challenges: ['Making retrieval quality visible to the user, through normalized trust scores.'],
    impact: [],
    links: [{ label: 'GitHub', href: `${GITHUB}/RAG-File-Search-System` }],
    images: [],
  },
];
