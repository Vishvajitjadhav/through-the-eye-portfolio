import copilotImage from '@/assets/projects/ai-interview-copilot.webp';
import erpApprovalMap from '@/assets/projects/erp-approval-map.webp';
import erpWorkflows from '@/assets/projects/erp-approval-workflows.webp';
import erpDashboard from '@/assets/projects/erp-dashboard.webp';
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
    tagline: 'A production AI platform for teacher education, with guarded, grounded LLM answers.',
    date: '2026-05',
    stack: ['Python', 'Node.js', 'React', 'Claude', 'RAG', 'Docker'],
    live: true,
    work: { company: 'Speed IT Innovations' },
    problem:
      'Teachers need AI help they can trust. Unchecked LLM answers can be off-topic, unreliable or invented, which is not acceptable in education.',
    solution:
      'I work on the LLM layer of Gurucool AI: guardrails that validate what goes in and what comes out, RAG so answers are grounded in real material, and evaluation of responses for quality and consistency.',
    layers: [
      { name: 'UI', notes: ['React front end for teachers'] },
      { name: 'API', notes: ['Node.js and Python services', 'Containerized with Docker'] },
      {
        name: 'AI',
        notes: [
          'LLM integration with input and output validation',
          'Topic restriction and fallback flows to reduce unreliable answers',
          'RAG pipelines for grounded responses; response evaluation for quality',
        ],
      },
    ],
    decisions: [
      'Guardrails on both sides of the model: validate the request before it reaches the LLM, and the answer before it reaches the teacher.',
      'Ground answers with retrieval instead of relying on the model’s memory.',
    ],
    challenges: [
      'Hallucinated or unreliable responses: addressed with validation, topic restriction and fallbacks.',
      'Latency: reduced with prompt optimization, response streaming and caching.',
    ],
    impact: ['In production with real users'],
    links: [],
    images: [],
  },
  {
    slug: 'speed-erp',
    name: 'Manufacturing ERP',
    tagline: 'ERP modules for manufacturing, with Keycloak access control and approval workflows.',
    date: '2026-05',
    stack: ['React', '.NET', 'Keycloak'],
    live: false,
    work: { company: 'Speed IT Innovations' },
    problem:
      'Manufacturers run assets, production, inventory and procurement across plants. Each document needs the right people to approve it, and each user should only see what their role allows.',
    solution:
      'I contribute to an ERP built from scratch: Keycloak-based authentication and access control, and analysis of the business workflows behind each module, such as configurable approval workflows per document and plant.',
    layers: [
      {
        name: 'UI',
        notes: [
          'React front end with modules for masters, assets, production, inventory and procurement',
        ],
      },
      {
        name: 'API',
        notes: ['.NET back end', 'Keycloak for authentication, roles and access control'],
      },
    ],
    decisions: [
      'Centralized identity in Keycloak instead of per-module logins.',
      'Approval rules as data: the first workflow whose conditions match a document is used, with a default fallback.',
    ],
    challenges: ['Turning each module’s real business process into clear, role-aware workflows.'],
    impact: [],
    links: [],
    images: [
      { src: erpWorkflows, alt: 'Approval workflows list in the ERP' },
      { src: erpApprovalMap, alt: 'Approval map showing which workflow handles a document' },
      { src: erpDashboard, alt: 'ERP dashboard with setup checklist' },
    ],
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
