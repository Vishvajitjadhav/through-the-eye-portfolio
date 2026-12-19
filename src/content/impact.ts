import type { ImpactStat } from '@/types/content';
import { education } from './education';
import { experience } from './experience';

export const impactStats: ImpactStat[] = [
  { value: 3, label: 'Full-stack GenAI apps shipped end to end' },
  { value: experience.length, label: 'Roles, from intern to AI developer' },
  {
    value: Number.parseFloat(education.grade.replace('CGPA ', '')),
    decimals: 2,
    label: 'CGPA in Computer Engineering',
  },
];
