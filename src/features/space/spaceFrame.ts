import type { RefObject } from 'react';
import { Ray } from 'three';

/** Values the camera rig writes each frame and the scene's materials read. */
export interface SpaceFrame {
  /** 0 to 1, damped. */
  warp: number;
  /** Cursor energy, 0 to 1, damped. */
  energy: number;
  /** The cursor cast into the scene. */
  cursorRay: Ray;
}

export type SpaceFrameRef = RefObject<SpaceFrame>;

export function createSpaceFrame(): SpaceFrame {
  return { warp: 0, energy: 0, cursorRay: new Ray() };
}
