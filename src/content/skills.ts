import type { SkillGroup } from '@/types/content';

export const skillGroups: SkillGroup[] = [
  {
    id: 'ai',
    name: 'AI Engineering',
    skills: [
      'LLM Integration',
      'RAG Pipelines',
      'Embeddings & Vector Search',
      'Prompt Engineering',
      'Guardrails & Output Validation',
      'LLM Evaluation',
      'Claude',
    ],
  },
  {
    id: 'backend',
    name: 'Backend',
    skills: [
      'Java',
      'Spring Boot',
      'Spring Security (JWT)',
      'REST APIs',
      'Microservices',
      'JPA / Hibernate',
      'Node.js',
      '.NET Core',
      'FastAPI',
      'Keycloak',
    ],
  },
  {
    id: 'languages',
    name: 'Languages',
    skills: ['Java', 'Python', 'SQL', 'JavaScript', 'TypeScript', 'C#'],
  },
  {
    id: 'data',
    name: 'Data',
    skills: ['PostgreSQL', 'MySQL', 'Redis', 'Indexing', 'Query Optimization'],
  },
  {
    id: 'frontend',
    name: 'Frontend',
    skills: ['React', 'Next.js', 'HTML', 'CSS'],
  },
  {
    id: 'cloud',
    name: 'Cloud & Tools',
    skills: ['AWS (EC2, S3)', 'Docker', 'Git', 'Jenkins', 'Maven', 'JUnit', 'Postman'],
  },
  {
    id: 'foundations',
    name: 'Foundations',
    skills: [
      'Data Structures & Algorithms',
      'System Design',
      'OOP',
      'Design Patterns',
      'Multithreading',
      'Agile / Scrum',
    ],
  },
];
