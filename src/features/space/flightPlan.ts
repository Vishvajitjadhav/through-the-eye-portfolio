import { chapters } from '@/content/chapters';
import { SCENES } from '@/features/story/storyboard';

/** Control points of the camera path through space (world units). */
export const FLIGHT_PATH: readonly (readonly [number, number, number])[] = [
  [0, 0, 0],
  [10, 4, -140],
  [-14, -6, -290],
  [16, 8, -440],
  [-10, -3, -590],
  [6, 10, -740],
  [-4, 2, -880],
  [0, 0, -1000],
];

/** Share of the way to the next chapter the camera drifts while you read a chapter. */
const DWELL = 0.25;

/** Scroll progress spent rushing from one chapter to the next. */
export const TRANSITION = 0.035;

/** Warp strength of the jump out of the eye, and of the shorter jumps between chapters. */
const EYE_WARP = 1;
const CHAPTER_WARP = 0.4;

interface Keyframe {
  at: number;
  u: number;
  rush: boolean;
  warp: number;
}

/** Where on the path (0 to 1) the camera arrives for each chapter. */
export function chapterAnchor(index: number): number {
  return index / chapters.length;
}

/** Where the camera is on the path while a chapter is read, `t` from 0 (arrival) to 1 (about to leave). */
export function readingU(index: number, t: number): number {
  return chapterAnchor(index) + (DWELL / chapters.length) * t;
}

function buildKeyframes(): Keyframe[] {
  const step = 1 / chapters.length;
  const keyframes: Keyframe[] = [{ at: 0, u: 0, rush: false, warp: 0 }];

  chapters.forEach((chapter, index) => {
    const [, end] = SCENES[chapter.id as keyof typeof SCENES];
    const anchor = chapterAnchor(index);
    const isPrologue = chapter.id === 'prologue';
    const isLast = index === chapters.length - 1;

    if (isLast) {
      keyframes.push({ at: 1, u: 1, rush: false, warp: 0 });
      return;
    }

    const rushStart = isPrologue ? SCENES.warp[0] : end - TRANSITION;
    keyframes.push({
      at: rushStart,
      u: anchor + (isPrologue ? 0 : DWELL * step),
      rush: false,
      warp: 0,
    });
    keyframes.push({
      at: end,
      u: chapterAnchor(index + 1),
      rush: true,
      warp: isPrologue ? EYE_WARP : CHAPTER_WARP,
    });
  });

  return keyframes;
}

const KEYFRAMES = buildKeyframes();

const easeInOutCubic = (t: number) => (t < 0.5 ? 4 * t ** 3 : 1 - (-2 * t + 2) ** 3 / 2);

/** Camera position along the path (`u`, 0 to 1) and warp strength (0 to 1) for a scroll progress. */
export function flightAt(progress: number): { u: number; warp: number } {
  const p = Math.min(Math.max(progress, 0), 1);
  const nextIndex = Math.max(
    1,
    KEYFRAMES.findIndex((keyframe) => keyframe.at >= p),
  );
  const from = KEYFRAMES[nextIndex - 1]!;
  const to = KEYFRAMES[nextIndex]!;
  const t = to.at > from.at ? (p - from.at) / (to.at - from.at) : 1;
  const eased = to.rush ? easeInOutCubic(t) : t;

  return {
    u: from.u + (to.u - from.u) * eased,
    warp: to.warp * Math.sin(Math.PI * t),
  };
}
