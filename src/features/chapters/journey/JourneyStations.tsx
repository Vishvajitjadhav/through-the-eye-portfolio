import { useFrame } from '@react-three/fiber';
import { useEffect, useMemo, useRef } from 'react';
import { Color, Group, MathUtils, MeshBasicMaterial, type CatmullRomCurve3 } from 'three';
import { placeOnPath } from '@/features/space/pathFrame';
import { isNearScene, SCENES } from '@/features/story/storyboard';
import type { StoryStore } from '@/features/story/storyStore';
import { STATION_COUNT, stationAt, stationU } from './stations';

const CRIMSON = new Color('#8fb6ff');
const RADIUS = 5.5;

/** One glowing ring per role. The camera flies through them in order; the current role burns brightest. */
export function JourneyStations({ curve, store }: { curve: CatmullRomCurve3; store: StoryStore }) {
  const stations = useMemo(
    () =>
      Array.from({ length: STATION_COUNT }, (_, i) => {
        const u = stationU(i);
        return {
          position: placeOnPath(curve, u, 0, 0),
          facing: placeOnPath(curve, u, 0, 0, 1),
          material: new MeshBasicMaterial({ color: CRIMSON.clone(), toneMapped: false }),
        };
      }),
    [curve],
  );
  const rootRef = useRef<Group>(null);
  const ringRefs = useRef<(Group | null)[]>([]);
  const glow = useRef(stations.map(() => 1));

  useEffect(() => {
    stations.forEach(({ facing }, i) => ringRefs.current[i]?.lookAt(facing));
    return () => stations.forEach(({ material }) => material.dispose());
  }, [stations]);

  useFrame((_, delta) => {
    const progress = store.getProgress();
    const near = isNearScene(SCENES.journey, progress);
    if (rootRef.current) rootRef.current.visible = near;
    if (!near) return;
    const active = stationAt(progress);
    stations.forEach(({ material }, i) => {
      const target = i === active ? 1.6 : i < active ? 0.25 : 0.5;
      glow.current[i] = MathUtils.damp(glow.current[i]!, target, 5, delta);
      material.color.copy(CRIMSON).multiplyScalar(glow.current[i]!);
      const inner = ringRefs.current[i]?.children[1];
      if (inner) inner.rotation.z += delta * (i === active ? 0.8 : 0.2);
    });
  });

  return (
    <group ref={rootRef}>
      {stations.map(({ position, material }, i) => (
        <group key={i} position={position} ref={(node) => void (ringRefs.current[i] = node)}>
          <mesh material={material}>
            <torusGeometry args={[RADIUS, 0.018, 8, 160]} />
          </mesh>
          <mesh material={material}>
            <torusGeometry args={[RADIUS * 0.86, 0.02, 8, 128]} />
          </mesh>
        </group>
      ))}
    </group>
  );
}
