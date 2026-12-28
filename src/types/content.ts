/** Year and month, e.g. "2026-05". */
export type YearMonth = `${number}-${number}`;

export interface Link {
  label: string;
  href: string;
}

/** A portrait crop. Eye position and iris radius are fractions of the image width/height. */
export interface PortraitCrop {
  width: number;
  height: number;
  /** Horizontal `object-position`, 0 (left) to 1 (right). */
  focusX: number;
  eye: { x: number; y: number; irisRadius: number };
}

/** The portrait: a cut-out of the photo, a small round avatar, and where the eye is (for the zoom). */
export interface Portrait extends PortraitCrop {
  alt: string;
  /** The photo with the background removed. */
  cutout: string;
  /** A small square crop of the face for the round avatars, so they don't download the full photo. */
  avatar: string;
}

export interface Profile {
  firstName: string;
  lastName: string;
  role: string;
  stack: string;
  location: string;
  currentCompany: string;
  hook: string;
  about: string[];
  email: string;
  links: Link[];
  resumeUrl: string;
  /** Name the file is saved under when downloaded. */
  resumeFileName: string;
  portrait: Portrait;
}

export interface Chapter {
  id: string;
  label: string;
  numeral?: string;
}

export interface SkillGroup {
  id: string;
  name: string;
  skills: string[];
}

export interface Experience {
  id: string;
  role: string;
  company: string;
  location: string;
  start: YearMonth;
  end: YearMonth | null;
  outcomes: string[];
  stack: string[];
}

export type ArchitectureLayerName = 'UI' | 'API' | 'AI' | 'Data';

export interface ArchitectureLayer {
  name: ArchitectureLayerName;
  notes: string[];
}

export interface ProjectImage {
  src: string;
  alt: string;
  /** True for concept art, so the page labels it and never passes it off as a screenshot. */
  illustration?: boolean;
}

/** One box in the "my role" system diagram, in the order a request flows through. */
export interface SystemNode {
  label: string;
  tech: string;
  /** Built or owned by me (highlighted); otherwise built by the wider team. */
  mine?: boolean;
}

export interface Contribution {
  title: string;
  detail: string;
}

/** What I personally did on a team project, shown as a diagram plus a few cards. */
export interface ProjectRole {
  title: string;
  summary: string;
  flow: SystemNode[];
  contributions: Contribution[];
}

export interface Project {
  slug: string;
  name: string;
  tagline: string;
  date: YearMonth;
  stack: string[];
  live: boolean;
  /** Built at a job rather than independently. */
  work?: { company: string };
  /** My part in a team project. */
  role?: ProjectRole;
  problem: string;
  solution: string;
  layers: ArchitectureLayer[];
  decisions: string[];
  challenges: string[];
  impact: string[];
  links: Link[];
  images: ProjectImage[];
  /** Shown under the gallery for client work: what was withheld or blurred, and why. */
  privacyNote?: string;
}

export interface Education {
  degree: string;
  institution: string;
  location: string;
  start: YearMonth;
  end: YearMonth;
  grade: string;
}

export interface ImpactStat {
  value: number;
  decimals?: number;
  label: string;
}

export interface Achievement {
  kind: 'leadership' | 'milestone' | 'certification';
  title: string;
  detail?: string;
}
