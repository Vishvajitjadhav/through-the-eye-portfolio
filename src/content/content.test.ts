import { describe, expect, it } from 'vitest';
import { chapters } from './chapters';
import { education } from './education';
import { experience } from './experience';
import { projects } from './projects';
import { skillGroups } from './skills';

const YEAR_MONTH = /^\d{4}-(0[1-9]|1[0-2])$/;

function hasUniqueValues(values: string[]): boolean {
  return new Set(values).size === values.length;
}

describe('content', () => {
  it('gives every project a unique, URL-safe slug', () => {
    const slugs = projects.map((project) => project.slug);
    expect(hasUniqueValues(slugs)).toBe(true);
    slugs.forEach((slug) => expect(slug).toMatch(/^[a-z0-9]+(-[a-z0-9]+)*$/));
  });

  it('gives every project a name, tagline, stack, story and architecture', () => {
    projects.forEach((project) => {
      expect(project.name).not.toBe('');
      expect(project.tagline).not.toBe('');
      expect(project.stack.length).toBeGreaterThan(0);
      expect(project.problem).not.toBe('');
      expect(project.solution).not.toBe('');
      expect(project.layers.length).toBeGreaterThan(0);
    });
  });

  it('uses https for every project link', () => {
    projects
      .flatMap((project) => project.links)
      .forEach(({ href }) => expect(href).toMatch(/^https:\/\//));
  });

  it('uses valid year-month dates everywhere', () => {
    const dates = [
      ...projects.map((project) => project.date),
      ...experience.flatMap((job) => (job.end ? [job.start, job.end] : [job.start])),
      education.start,
      education.end,
    ];
    dates.forEach((date) => expect(date).toMatch(YEAR_MONTH));
  });

  it('lists experience oldest first, with only the last role ongoing', () => {
    const starts = experience.map((job) => job.start);
    expect(starts).toEqual([...starts].sort());
    expect(experience.filter((job) => job.end === null)).toHaveLength(1);
    expect(experience.at(-1)?.end).toBeNull();
  });

  it('keeps chapter and skill group ids unique', () => {
    expect(hasUniqueValues(chapters.map((chapter) => chapter.id))).toBe(true);
    expect(hasUniqueValues(skillGroups.map((group) => group.id))).toBe(true);
  });

  it('opens with the prologue and closes with the epilogue', () => {
    expect(chapters.at(0)?.id).toBe('prologue');
    expect(chapters.at(-1)?.id).toBe('epilogue');
  });
});
