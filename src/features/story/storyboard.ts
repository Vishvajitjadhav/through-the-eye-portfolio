import { chapters } from '@/content/chapters';
import type { Chapter } from '@/types/content';

export type SceneRange = readonly [start: number, end: number];

/** Scroll length of the whole film, in viewport heights. */
export const TRACK_VIEWPORTS = 14;

/** Film length shown by the timecode when the scroll reaches the end. */
export const FILM_SECONDS = 180;

/** Where each scene sits on the scroll track, as progress from 0 to 1. */
export const SCENES = {
  prologue: [0, 0.24],
  eye: [0, 0.18],
  warp: [0.18, 0.24],
  origin: [0.24, 0.36],
  toolkit: [0.36, 0.48],
  journey: [0.48, 0.63],
  creations: [0.63, 0.8],
  impact: [0.8, 0.9],
  epilogue: [0.9, 1],
} as const satisfies Record<string, SceneRange>;

export function chapterStart(chapter: Chapter): number {
  return SCENES[chapter.id as keyof typeof SCENES][0];
}

export function chapterIndexOf(id: keyof typeof SCENES): number {
  return chapters.findIndex((chapter) => chapter.id === id);
}

/** 0 to 1 through a scene's slice of the track, clamped. */
export function sceneProgress([start, end]: SceneRange, progress: number): number {
  return Math.min(Math.max((progress - start) / (end - start), 0), 1);
}

/** True while the camera is in a scene or within `margin` of it, so its 3D objects only exist near it. */
export function isNearScene([start, end]: SceneRange, progress: number, margin = 0.06): boolean {
  return progress > start - margin && progress < end + margin;
}

export function chapterIndexAt(progress: number): number {
  return chapters.findLastIndex((chapter) => chapterStart(chapter) <= progress);
}

/** Formats seconds as a film timecode, HH:MM:SS:FF at 24 frames per second. */
export function formatTimecode(totalSeconds: number): string {
  const pad = (value: number) => String(Math.floor(value)).padStart(2, '0');
  const seconds = Math.max(0, totalSeconds);
  return [seconds / 3600, (seconds / 60) % 60, seconds % 60, (seconds % 1) * 24].map(pad).join(':');
}
