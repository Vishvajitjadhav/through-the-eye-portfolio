import portraitDesktop from '@/assets/portrait-desktop.webp';
import portraitHd from '@/assets/portrait-hd.webp';
import type { Profile } from '@/types/content';

export const profile: Profile = {
  firstName: 'Vishvajit',
  lastName: 'Jadhav',
  role: 'AI Software Engineer',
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
    desktop: {
      src: portraitDesktop,
      width: 1344,
      height: 756,
      focusX: 0.35,
      eye: { x: 372 / 1344, y: 305 / 756, irisRadius: 11 / 1344 },
    },
    mobile: {
      src: portraitHd,
      width: 1122,
      height: 1402,
      focusX: 0.5,
      eye: { x: 662 / 1122, y: 524 / 1402, irisRadius: 18 / 1122 },
    },
  },
};
