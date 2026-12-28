import type { Experience } from '@/types/content';

export const experience: Experience[] = [
  {
    id: 'elite-softwares',
    role: 'Software Engineer Intern',
    company: 'Elite Softwares Pvt. Ltd.',
    location: 'Pune',
    start: '2023-01',
    end: '2023-12',
    outcomes: [
      'Built RESTful APIs and backend features in Java and Spring Boot',
      'Designed relational schemas for internal applications',
      'Wrote optimized SQL for CRUD, validation and performance',
    ],
    stack: ['Java', 'Spring Boot', 'REST APIs', 'SQL'],
  },
  {
    id: 'consultadd',
    role: 'Software Engineer',
    company: 'Consultadd Inc.',
    location: 'Pune',
    start: '2025-05',
    end: '2025-10',
    outcomes: [
      'Built concurrency-safe, transactional services in Java and Spring Boot for US SMB clients',
      'Optimized SQL and data access on large datasets',
      'Turned client requirements into working prototypes and APIs',
    ],
    stack: ['Java', 'Spring Boot', 'Hibernate', 'Python', 'Streamlit'],
  },
  {
    id: 'independent',
    role: 'Independent AI Engineering',
    company: 'Self-directed',
    location: 'Remote',
    start: '2025-11',
    end: '2026-04',
    outcomes: [
      'Shipped three GenAI and full-stack Java applications end to end',
      'Covered RAG, LLM integration, payments and concurrency-safe design',
    ],
    stack: ['Java', 'Spring Boot', 'Python', 'RAG', 'Stripe'],
  },
  {
    id: 'speed-it',
    role: 'AI Developer',
    company: 'Speed IT Innovations',
    location: 'Pune',
    start: '2026-05',
    end: null,
    outcomes: [
      'Build LLM features for Gurucool AI, a production teacher-education platform',
      'Guardrails, input/output validation and response evaluation for reliable, grounded answers',
      'Cut page loads from 5–10 s to under 2 s by colocating compute with the database and caching lookups',
      'Built the Asset Management module of a from-scratch, multi-tenant ERP end to end, with Keycloak access control',
    ],
    stack: ['React', 'Node.js', '.NET Core', 'Python', 'Docker', 'RAG'],
  },
];
