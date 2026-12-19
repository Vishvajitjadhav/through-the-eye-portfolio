import { experience } from '@/content/experience';
import { readingU, TRANSITION } from '@/features/space/flightPlan';
import { chapterIndexOf, sceneProgress, SCENES } from '@/features/story/storyboard';

export const STATION_COUNT = experience.length;

/** Share of the Journey scene during which the job card is fully readable. Roles split this window. */
export const JOURNEY_SHOWN = [0.17, 0.74] as const;

/** Fraction of each role's slice at which the camera passes through its ring. */
const PASS_AT = 0.7;

/** Which role is on screen, from 0 (first role) to the latest. */
export function stationAt(progress: number): number {
  const [from, to] = JOURNEY_SHOWN;
  const t = (sceneProgress(SCENES.journey, progress) - from) / (to - from);
  return Math.min(STATION_COUNT - 1, Math.max(0, Math.floor(t * STATION_COUNT)));
}

/** Where on the path the ring for a role sits: passed while that role is on screen. */
export function stationU(index: number): number {
  const [from, to] = JOURNEY_SHOWN;
  const [start, end] = SCENES.journey;
  const shareOfScene = from + ((index + PASS_AT) / STATION_COUNT) * (to - from);
  const shareOfReading = (shareOfScene * (end - start)) / (end - TRANSITION - start);
  return readingU(chapterIndexOf('journey'), shareOfReading);
}

/** Scroll progress at the middle of a role's slice, for jumping straight to it. */
export function stationProgress(index: number): number {
  const [from, to] = JOURNEY_SHOWN;
  const [start, end] = SCENES.journey;
  return start + (from + ((index + 0.5) / STATION_COUNT) * (to - from)) * (end - start);
}
