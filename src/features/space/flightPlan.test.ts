import { describe, expect, it } from 'vitest';
import { chapters } from '@/content/chapters';
import { SCENES } from '@/features/story/storyboard';
import { chapterAnchor, flightAt } from './flightPlan';

const samples = Array.from({ length: 1001 }, (_, i) => i / 1000);

describe('flightAt', () => {
  it('starts at the beginning of the path and ends at the end', () => {
    expect(flightAt(0).u).toBe(0);
    expect(flightAt(1).u).toBe(1);
  });

  it('never flies backwards', () => {
    const path = samples.map((p) => flightAt(p).u);
    path.slice(1).forEach((u, i) => expect(u).toBeGreaterThanOrEqual(path[i]!));
  });

  it('holds still while the eye opens', () => {
    expect(flightAt(SCENES.eye[1] - 0.01).u).toBe(0);
  });

  it('arrives at each chapter when its scene starts', () => {
    chapters.slice(1).forEach((chapter, i) => {
      const [start] = SCENES[chapter.id as keyof typeof SCENES];
      expect(flightAt(start).u).toBeCloseTo(chapterAnchor(i + 1));
    });
  });

  it('rushes between chapters and lingers inside them', () => {
    const speed = (p: number) => (flightAt(p + 0.001).u - flightAt(p).u) / 0.001;
    const [toolkitStart, toolkitEnd] = SCENES.toolkit;
    const lingering = speed((toolkitStart + toolkitEnd) / 2 - 0.02);
    const rushing = speed(toolkitEnd - 0.0175);
    expect(rushing).toBeGreaterThan(lingering * 3);
  });

  it('warps hardest leaving the eye, and not at all while reading', () => {
    const [warpStart, warpEnd] = SCENES.warp;
    expect(flightAt((warpStart + warpEnd) / 2).warp).toBeCloseTo(1);
    expect(flightAt((SCENES.origin[0] + SCENES.origin[1]) / 2).warp).toBe(0);
  });
});
