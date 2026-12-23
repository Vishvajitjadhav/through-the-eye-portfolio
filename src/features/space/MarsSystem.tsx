import { useFrame } from '@react-three/fiber';
import { useEffect, useMemo, useRef } from 'react';
import { Vector3, type CatmullRomCurve3, type Group } from 'three';
import marsUrl from '@/assets/mars/mars.webp';
import phobosUrl from '@/assets/mars/phobos.webp';
import { isNearScene, SCENES } from '@/features/story/storyboard';
import type { StoryStore } from '@/features/story/storyStore';
import { chapterAnchor } from './flightPlan';
import { Globe, type GlobeLook, type GlobeMaps } from './Globe';
import { disposeOrbitLine, orbitLine } from './orbitLine';
import { placeOnPath } from './pathFrame';
import { isPortrait, sideRoom } from './screen';
import { Rocket, Satellite } from './Spacecraft';

const RADIUS = 10;
/** NASA Viking and Phobos imagery. */
const MARS: GlobeMaps = { day: marsUrl };
const PHOBOS: GlobeMaps = { day: phobosUrl };
/** Thin dusty air; Martian sunsets really are blue. */
const MARS_LOOK: GlobeLook = {
  air: '#e0a070',
  twilight: '#7fa0ff',
  airAmount: 0.3,
  halo: '#7a4428',
};
const AIRLESS: GlobeLook = { air: '#000000', twilight: '#000000', airAmount: 0 };

/** Things that circle Mars: radius, speed (radians per second), tilt of the orbit, start angle. */
const ORBITS = {
  satellite: { radius: RADIUS * 1.45, speed: 0.22, tilt: 0.45, phase: 1.2 },
  phobos: { radius: RADIUS * 2.1, speed: 0.05, tilt: -0.12, phase: 3.6 },
  rocket: { radius: RADIUS * 1.9, speed: 0.12, tilt: 0.22, phase: 0 },
} as const;
type OrbitName = keyof typeof ORBITS;

const UP = new Vector3(0, 1, 0);
const tangent = new Vector3();

/** Position on a flat circular orbit (the orbit's tilt comes from its parent group). */
function orbitPoint(name: OrbitName, time: number, target: Vector3) {
  const { radius, speed, phase } = ORBITS[name];
  const angle = phase + time * speed;
  return target.set(Math.cos(angle) * radius, 0, -Math.sin(angle) * radius);
}

/**
 * Mars, waiting ahead on the flight path: small in the distance during Impact, close and large by
 * Contact. Phobos and a satellite circle it on faint orbits, and a rocket loops around it.
 */
export function MarsSystem({ curve, store }: { curve: CatmullRomCurve3; store: StoryStore }) {
  const position = useMemo(
    () =>
      isPortrait()
        ? placeOnPath(curve, chapterAnchor(6) + 0.1, 4, -22)
        : placeOnPath(curve, chapterAnchor(6) + 0.1, 30 * sideRoom(), 4),
    [curve],
  );
  const lines = useMemo(
    () => ({
      satellite: orbitLine(ORBITS.satellite.radius, 0.14),
      phobos: orbitLine(ORBITS.phobos.radius, 0.14),
    }),
    [],
  );
  const rootRef = useRef<Group>(null);
  const satelliteRef = useRef<Group>(null);
  const phobosRef = useRef<Group>(null);
  const rocketRef = useRef<Group>(null);

  useEffect(() => () => Object.values(lines).forEach(disposeOrbitLine), [lines]);

  useFrame(({ clock }) => {
    const root = rootRef.current;
    if (!root) return;
    const progress = store.getProgress();
    root.visible = progress > SCENES.impact[0] - 0.04 && isNearScene(SCENES.epilogue, progress);
    if (!root.visible) return;
    const time = clock.elapsedTime;
    const movers = { satellite: satelliteRef, phobos: phobosRef, rocket: rocketRef };
    (Object.keys(ORBITS) as OrbitName[]).forEach((name) => {
      const mover = movers[name].current;
      if (!mover) return;
      orbitPoint(name, time, mover.position);
      // Spacecraft fly nose first along their orbit.
      if (name !== 'phobos') {
        orbitPoint(name, time + 0.05, tangent)
          .sub(mover.position)
          .normalize();
        mover.quaternion.setFromUnitVectors(UP, tangent);
      }
    });
  });

  return (
    <group ref={rootRef} position={position} rotation={[0.25, -0.5, 0.44]}>
      <Globe maps={MARS} look={MARS_LOOK} radius={RADIUS} spin={0.01} facing={1.2} />
      <group rotation={[ORBITS.satellite.tilt, 0, 0]}>
        <primitive object={lines.satellite} />
        <group ref={satelliteRef} scale={0.9}>
          <Satellite />
        </group>
      </group>
      <group rotation={[ORBITS.phobos.tilt, 0, 0]}>
        <primitive object={lines.phobos} />
        <group ref={phobosRef}>
          <Globe maps={PHOBOS} look={AIRLESS} radius={1.1} spin={0.05} detail={32} />
        </group>
      </group>
      <group rotation={[ORBITS.rocket.tilt, 0.6, 0]}>
        <group ref={rocketRef} scale={1.3}>
          <Rocket />
        </group>
      </group>
    </group>
  );
}
