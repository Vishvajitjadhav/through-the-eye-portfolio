import { useFrame } from '@react-three/fiber';
import { useRef } from 'react';
import {
  MathUtils,
  PerspectiveCamera,
  Raycaster,
  Vector2,
  Vector3,
  type CatmullRomCurve3,
} from 'three';
import { pointer, pointerEnergy } from '@/features/cursor/pointer';
import type { StoryStore } from '@/features/story/storyStore';
import { flightAt } from './flightPlan';
import type { SpaceFrameRef } from './spaceFrame';

export const BASE_FOV = 55;
const WARP_FOV = 28;
const LOOK_AHEAD = 0.012;

const target = new Vector3();
const tangent = new Vector3();
const cursor = new Vector2();
const raycaster = new Raycaster();

interface CameraRigProps {
  store: StoryStore;
  frameRef: SpaceFrameRef;
  curve: CatmullRomCurve3;
}

/** Flies the camera along the path from scroll progress, with banking, handheld drift and a warp FOV kick. */
export function CameraRig({ store, frameRef, curve }: CameraRigProps) {
  const travelled = useRef(0);

  useFrame(({ camera, clock }, delta) => {
    const lens = camera as PerspectiveCamera;
    const shared = frameRef.current;
    const { u, warp } = flightAt(store.getProgress());
    const time = clock.elapsedTime;

    travelled.current = MathUtils.damp(travelled.current, u, 3.5, delta);
    const s = travelled.current;

    curve.getPointAt(s, lens.position);
    lens.position.x += Math.sin(time * 0.6) * 0.12;
    lens.position.y += Math.cos(time * 0.45) * 0.1;

    curve.getPointAt(Math.min(s + LOOK_AHEAD, 1), target);
    target.x += pointer.ndcX * 3;
    target.y += pointer.ndcY * 2;
    lens.lookAt(target);
    lens.rotateZ(-curve.getTangentAt(s, tangent).x * 0.5);

    shared.warp = MathUtils.damp(shared.warp, warp, 6, delta);
    shared.energy = MathUtils.damp(shared.energy, pointerEnergy(performance.now()), 8, delta);
    lens.fov = BASE_FOV + shared.warp * WARP_FOV;
    lens.updateProjectionMatrix();

    cursor.set(pointer.ndcX, pointer.ndcY);
    raycaster.setFromCamera(cursor, lens);
    shared.cursorRay.copy(raycaster.ray);
  });

  return null;
}
