import { stationProgress, STATION_COUNT } from '@/features/chapters/journey/stations';
import { SCENES, type SceneRange } from '@/features/story/storyboard';

/** A point a share of the way through a scene. */
const at = ([start, end]: SceneRange, share: number) => start + (end - start) * share;

/**
 * Where guided scrolling comes to rest: one stop per chapter, placed where its text is fully
 * shown, and one per role in Experience. Shares match each chapter's reveal timing.
 */
export const STOPS: readonly number[] = [
  0,
  at(SCENES.origin, 0.52),
  at(SCENES.toolkit, 0.5),
  ...Array.from({ length: STATION_COUNT }, (_, i) => stationProgress(i)),
  at(SCENES.creations, 0.5),
  at(SCENES.impact, 0.5),
  at(SCENES.epilogue, 0.36),
  1,
];

/** A small margin so a stop you are resting on doesn't count as "next". */
const EPSILON = 0.004;

/** The stop to travel to from `progress` in a direction, or null at either end. */
export function nextStop(progress: number, direction: 1 | -1): number | null {
  if (direction > 0) return STOPS.find((stop) => stop > progress + EPSILON) ?? null;
  return STOPS.findLast((stop) => stop < progress - EPSILON) ?? null;
}

/** Seconds to travel between two points: long hops (the eye dive) take longer, never rushed. */
export function travelSeconds(from: number, to: number): number {
  return Math.min(5, Math.max(1.6, 1.2 + Math.abs(to - from) * 14));
}
