import { useMemo } from 'react';
import { Color, Vector3, type CatmullRomCurve3 } from 'three';
import { chapterAnchor } from './flightPlan';

/** Bright light sources placed just ahead of chapters; bloom turns them into glowing stars. */
const BEACONS = [
  { chapter: 1, offset: [70, 30, -90], size: 1.5, color: new Color(1.4, 2, 3.2) },
  { chapter: 3, offset: [-60, 30, -90], size: 1.2, color: new Color(2.6, 2.7, 3) },
  { chapter: 5, offset: [75, -26, -100], size: 1.8, color: new Color(0.9, 1.6, 3.2) },
] as const;

export function Beacons({ curve }: { curve: CatmullRomCurve3 }) {
  const placed = useMemo(
    () =>
      BEACONS.map(({ chapter, offset, size, color }) => ({
        position: curve.getPointAt(chapterAnchor(chapter)).add(new Vector3(...offset)),
        size,
        color,
      })),
    [curve],
  );

  return (
    <group>
      {placed.map(({ position, size, color }, i) => (
        <mesh key={i} position={position} scale={size}>
          <sphereGeometry args={[1, 24, 24]} />
          <meshBasicMaterial color={color} toneMapped={false} />
        </mesh>
      ))}
    </group>
  );
}
