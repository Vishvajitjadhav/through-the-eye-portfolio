import portraitAvatar from '@/assets/portrait-avatar.webp';
import portraitCutout from '@/assets/portrait-cutout.webp';
import type { Profile } from '@/types/content';

export const profile: Profile = {
  firstName: 'Vishvajit',
  lastName: 'Jadhav',
  role: 'AI Engineer',
  stack: 'Java · Spring Boot · LLM & RAG Systems',
  location: 'Pune, India',
  currentCompany: 'Speed IT Innovations',
  hook: 'Engineer by craft. Storyteller by nature.',
  about: [
    'I work where Java and Spring Boot backends meet production AI. As an AI Developer at Speed IT Innovations, I build LLM-powered features and RAG pipelines for real users.',
    'I care about correctness under load: concurrency-safe, transactional services, clean architecture, and APIs that hold up in production.',
    'Away from the editor I write and perform in theater, which is where I learned collaboration, clarity and calm under pressure.',
  ],
  email: 'vishvajitjadhav01@gmail.com',
  links: [
    { label: 'LinkedIn', href: 'https://www.linkedin.com/in/vishvajit09' },
    { label: 'GitHub', href: 'https://github.com/Vishvajitjadhav' },
    { label: 'X', href: 'https://x.com/Vishvajit1009' },
  ],
  resumeUrl: '/resume.pdf',
  resumeFileName: 'Vishvajit_Jadhav_Resume.pdf',
  portrait: {
    alt: 'Portrait of Vishvajit Jadhav',
    cutout: portraitCutout,
    avatar: portraitAvatar,
    width: 1122,
    height: 1402,
    focusX: 0.5,
    eye: { x: 662 / 1122, y: 524 / 1402, irisRadius: 18 / 1122 },
  },
};
