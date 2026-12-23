import { useFrame } from '@react-three/fiber';
import { useMemo, useRef } from 'react';
import type { CatmullRomCurve3, Group } from 'three';
import cloudsUrl from '@/assets/earth/clouds.webp';
import dayUrl from '@/assets/earth/day.webp';
import lightsUrl from '@/assets/earth/lights.webp';
import oceanUrl from '@/assets/earth/ocean.webp';
import { isNearScene, SCENES } from '@/features/story/storyboard';
import type { StoryStore } from '@/features/story/storyStore';
import { chapterAnchor } from './flightPlan';
import { Globe, type GlobeLook, type GlobeMaps } from './Globe';
import { placeOnPath } from './pathFrame';
import { isPortrait } from './screen';

/** NASA Blue Marble imagery. */
const MAPS: GlobeMaps = { day: dayUrl, ocean: oceanUrl, clouds: cloudsUrl, lights: lightsUrl };
const LOOK: GlobeLook = { air: '#4d8cff', twilight: '#ff8040', airAmount: 0.75, halo: '#4d93ff' };
/** Turns the globe so India and the Indian Ocean face the camera. */
const FACING = 2.85;

/** The real Earth beside the About chapter, turning slowly, India facing you. */
export function Earth({ curve, store }: { curve: CatmullRomCurve3; store: StoryStore }) {
  // Wide screens: beside the text. Portrait: rising from the bottom of the screen like a horizon.
  const portrait = useMemo(() => isPortrait(), []);
  const position = useMemo(
    () =>
      portrait
        ? placeOnPath(curve, chapterAnchor(1) + 0.06, 3, -19)
        : placeOnPath(curve, chapterAnchor(1) + 0.06, 24, -3),
    [curve, portrait],
  );
  const rootRef = useRef<Group>(null);

  useFrame(() => {
    if (rootRef.current) {
      rootRef.current.visible = isNearScene(SCENES.origin, store.getProgress(), 0.1);
    }
  });

  return (
    // Tilted on Earth's real axis (23.4 degrees).
    <group ref={rootRef} position={position} rotation={portrait ? [-1.0, 0, 0.12] : [0.2, 0, 0.41]}>
      <Globe maps={MAPS} look={LOOK} radius={12} spin={0.006} facing={FACING} detail={128} />
    </group>
  );
}
