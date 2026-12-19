import {
  siApachemaven,
  siClaude,
  siCss,
  siDocker,
  siDotnet,
  siFastapi,
  siGit,
  siHibernate,
  siHtml5,
  siJavascript,
  siJenkins,
  siJunit5,
  siKeycloak,
  siMysql,
  siNextdotjs,
  siNodedotjs,
  siOpenjdk,
  siPostgresql,
  siPostman,
  siPython,
  siReact,
  siRedis,
  siSpringboot,
  siSpringsecurity,
  siTypescript,
  type SimpleIcon,
} from 'simple-icons';

/** What a skill tile shows in space: a brand logo, or a short word for skills that have none. */
export type SkillMark = { icon: SimpleIcon; label: string } | { icon?: undefined; label: string };

const LOGOS: Record<string, SimpleIcon> = {
  Claude: siClaude,
  Java: siOpenjdk,
  'Spring Boot': siSpringboot,
  'Spring Security (JWT)': siSpringsecurity,
  'JPA / Hibernate': siHibernate,
  'Node.js': siNodedotjs,
  '.NET Core': siDotnet,
  FastAPI: siFastapi,
  Keycloak: siKeycloak,
  Python: siPython,
  JavaScript: siJavascript,
  TypeScript: siTypescript,
  PostgreSQL: siPostgresql,
  MySQL: siMysql,
  Redis: siRedis,
  React: siReact,
  'Next.js': siNextdotjs,
  HTML: siHtml5,
  CSS: siCss,
  Docker: siDocker,
  Git: siGit,
  Jenkins: siJenkins,
  Maven: siApachemaven,
  JUnit: siJunit5,
  Postman: siPostman,
};

/** Short names for tiles, so long skill names fit. */
const SHORT: Record<string, string> = {
  'LLM Integration': 'LLM',
  'RAG Pipelines': 'RAG',
  'Embeddings & Vector Search': 'Vectors',
  'Prompt Engineering': 'Prompts',
  'Guardrails & Output Validation': 'Guardrails',
  'LLM Evaluation': 'Evals',
  'Spring Security (JWT)': 'Security',
  'REST APIs': 'REST',
  'JPA / Hibernate': 'Hibernate',
  'AWS (EC2, S3)': 'AWS',
  'Data Structures & Algorithms': 'DSA',
  'System Design': 'Systems',
  'Design Patterns': 'Patterns',
  'Query Optimization': 'Query Opt',
  Multithreading: 'Threads',
  'Agile / Scrum': 'Agile',
  Microservices: 'Services',
};

export function skillMark(skill: string): SkillMark {
  const label = SHORT[skill] ?? skill;
  const icon = LOGOS[skill];
  return icon ? { icon, label } : { label };
}
