import { useFrame } from '@react-three/fiber';
import { useEffect, useMemo, useRef } from 'react';
import {
  BufferGeometry,
  DoubleSide,
  LineBasicMaterial,
  LineLoop,
  MeshStandardMaterial,
  ShaderMaterial,
  Vector3,
  type CatmullRomCurve3,
  type Group,
  type Mesh,
} from 'three';
import { createPlanetHalo, createPlanetSurface } from './planetMaterial';
import { isNearScene, SCENES } from '@/features/story/storyboard';
import type { StoryStore } from '@/features/story/storyStore';
import { chapterAnchor } from './flightPlan';
import { placeOnPath } from './pathFrame';
import { isPortrait } from './screen';

const RADIUS = 7;
const RING_INNER = RADIUS * 1.35;
const RING_OUTER = RADIUS * 2.4;
const LOOK = { deep: '#3a2a1a', color: '#dcc49a', atmosphere: '#f3dfb5' };
const MOONS = [
  { orbit: RADIUS * 3.2, size: 0.9, speed: 0.12, tilt: 0.12, phase: 0 },
  { orbit: RADIUS * 4.3, size: 0.6, speed: 0.07, tilt: -0.2, phase: 2.4 },
];

const ringVertex = /* glsl */ `
  varying vec3 vLocal;
  varying vec3 vWorld;

  void main() {
    vLocal = position;
    vec4 world = modelMatrix * vec4(position, 1.0);
    vWorld = world.xyz;
    gl_Position = projectionMatrix * viewMatrix * world;
  }
`;

const ringFragment = /* glsl */ `
  uniform float uInner;
  uniform float uOuter;
  varying vec3 vLocal;

  float hash(float x) {
    return fract(sin(x * 91.7) * 43758.5453);
  }

  void main() {
    float r = (length(vLocal.xy) - uInner) / (uOuter - uInner);
    float band = hash(floor(r * 60.0)) * 0.5 + hash(floor(r * 17.0)) * 0.5;
    float gap = smoothstep(0.02, 0.0, abs(r - 0.62));
    float edges = smoothstep(0.0, 0.06, r) * smoothstep(1.0, 0.9, r);
    float alpha = (0.25 + band * 0.55) * edges * (1.0 - gap * 0.9);
    vec3 color = mix(vec3(0.62, 0.55, 0.44), vec3(0.93, 0.86, 0.72), band);
    gl_FragColor = vec4(color * 0.9, alpha);
  }
`;

function orbitLine(radius: number): LineLoop {
  const points = Array.from({ length: 160 }, (_, i) => {
    const angle = (i / 160) * Math.PI * 2;
    return new Vector3(Math.cos(angle) * radius, 0, Math.sin(angle) * radius);
  });
  return new LineLoop(
    new BufferGeometry().setFromPoints(points),
    new LineBasicMaterial({ color: '#8fb6ff', transparent: true, opacity: 0.22 }),
  );
}

/** A ringed gas giant beside the Experience chapter, with two moons on visible orbits. */
export function RingedWorld({ curve, store }: { curve: CatmullRomCurve3; store: StoryStore }) {
  const position = useMemo(
    () =>
      isPortrait()
        ? placeOnPath(curve, chapterAnchor(3) + 0.09, 8, -26)
        : placeOnPath(curve, chapterAnchor(3) + 0.09, 38, 17),
    [curve],
  );
  const materials = useMemo(
    () => ({
      surface: createPlanetSurface(LOOK, 7.3),
      halo: createPlanetHalo(LOOK),
      ring: new ShaderMaterial({
        vertexShader: ringVertex,
        fragmentShader: ringFragment,
        uniforms: { uInner: { value: RING_INNER }, uOuter: { value: RING_OUTER } },
        transparent: true,
        depthWrite: false,
        side: DoubleSide,
      }),
      moon: new MeshStandardMaterial({ color: '#9a958e', roughness: 1 }),
    }),
    [],
  );
  const orbits = useMemo(() => MOONS.map((moon) => orbitLine(moon.orbit)), []);
  const rootRef = useRef<Group>(null);
  const planetRef = useRef<Mesh>(null);
  const moonRefs = useRef<(Mesh | null)[]>([]);

  useEffect(
    () => () => {
      Object.values(materials).forEach((material) => material.dispose());
      orbits.forEach((orbit) => {
        orbit.geometry.dispose();
        (orbit.material as LineBasicMaterial).dispose();
      });
    },
    [materials, orbits],
  );

  useFrame(({ clock }, delta) => {
    const near = isNearScene(SCENES.journey, store.getProgress(), 0.08);
    if (rootRef.current) rootRef.current.visible = near;
    if (!near) return;
    const time = clock.elapsedTime;
    const planet = planetRef.current;
    if (planet) {
      (planet.material as ShaderMaterial).uniforms.uTime!.value = time;
      planet.rotation.y += delta * 0.04;
    }
    MOONS.forEach((moon, i) => {
      const angle = moon.phase + time * moon.speed;
      moonRefs.current[i]?.position.set(
        Math.cos(angle) * moon.orbit,
        0,
        Math.sin(angle) * moon.orbit,
      );
    });
  });

  return (
    <group ref={rootRef} position={position} rotation={[0.35, 0.4, 0.28]}>
      <mesh ref={planetRef} material={materials.surface}>
        <sphereGeometry args={[RADIUS, 64, 48]} />
      </mesh>
      <mesh material={materials.halo} scale={1.08}>
        <sphereGeometry args={[RADIUS, 48, 24]} />
      </mesh>
      <mesh material={materials.ring} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[RING_INNER, RING_OUTER, 160, 1]} />
      </mesh>
      {MOONS.map((moon, i) => (
        <group key={i} rotation={[moon.tilt, 0, 0]}>
          <primitive object={orbits[i]!} />
          <mesh ref={(node) => void (moonRefs.current[i] = node)} material={materials.moon}>
            <sphereGeometry args={[moon.size, 24, 16]} />
          </mesh>
        </group>
      ))}
    </group>
  );
}
