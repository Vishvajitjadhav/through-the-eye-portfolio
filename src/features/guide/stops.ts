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

/** Seconds to travel between two points that are not part of the eye dive. */
export function travelSeconds(from: number, to: number): number {
  return Math.min(5, Math.max(1.6, 1.2 + Math.abs(to - from) * 14));
}

/** Seconds for the whole dive, from the landing into the first chapter. */
export const DIVE_SECONDS = 9.5;
/** Flying back out of the eye is a rewind, so it runs quicker than the dive in. */
const RISE_SPEEDUP = 1.8;

/**
 * Pacing of the dive: [share of the dive's time, scroll progress]. The eye scene gets most of
 * the time so each beat (face comes forward, the eye fills the view, the pupil swallows the
 * screen) can be seen; the warp and the first chapter's arrival follow at a quicker pace.
 */
const DIVE_PATH: readonly (readonly [number, number])[] = [
  [0, 0],
  [0.72, SCENES.eye[1]],
  [0.9, SCENES.warp[1]],
  [1, STOPS[1]!],
];

function lerpPath(x: number, from: 0 | 1, to: 0 | 1): number {
  const clamped = Math.min(Math.max(x, DIVE_PATH[0]![from]), DIVE_PATH.at(-1)![from]);
  const i = Math.max(1, DIVE_PATH.findIndex((point) => point[from] >= clamped));
  const a = DIVE_PATH[i - 1]!;
  const b = DIVE_PATH[i]!;
  const t = b[from] > a[from] ? (clamped - a[from]) / (b[from] - a[from]) : 1;
  return a[to] + (b[to] - a[to]) * t;
}

const easeInOutSine = (t: number) => -(Math.cos(Math.PI * t) - 1) / 2;

export interface Journey {
  duration: number;
  /** Maps time (0 to 1) to the share of the distance covered, as the scroll library expects. */
  easing: (t: number) => number;
}

/** True when a hop travels through the eye dive (anywhere between the landing and chapter one). */
export function isDive(from: number, to: number): boolean {
  return Math.max(from, to) <= STOPS[1]! + EPSILON && Math.abs(to - from) > EPSILON;
}

/** How to travel between two points: the eye dive follows its own paced path, other hops ease. */
export function journey(from: number, to: number): Journey {
  if (!isDive(from, to)) {
    return {
      duration: travelSeconds(from, to),
      easing: (t) => (t < 0.5 ? 4 * t ** 3 : 1 - (-2 * t + 2) ** 3 / 2),
    };
  }
  const sFrom = lerpPath(from, 1, 0);
  const sTo = lerpPath(to, 1, 0);
  const span = Math.abs(sTo - sFrom);
  const seconds = DIVE_SECONDS * span * (to < from ? 1 / RISE_SPEEDUP : 1);
  return {
    duration: Math.max(1.6, seconds),
    easing: (t) => {
      const progress = lerpPath(sFrom + (sTo - sFrom) * easeInOutSine(t), 0, 1);
      return (progress - from) / (to - from);
    },
  };
}
