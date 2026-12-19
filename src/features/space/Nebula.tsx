import { useFrame } from '@react-three/fiber';
import { useEffect, useMemo } from 'react';
import type { ShaderMaterial } from 'three';
import { createCloudMaterial } from './cloudMaterial';
import { createRandom } from './random';

interface Cloud {
  position: [number, number, number];
  rotation: number;
  scale: number;
  material: ShaderMaterial;
}

function createClouds(count: number): Cloud[] {
  const random = createRandom(42);
  return Array.from({ length: count }, (_, i) => ({
    position: [
      (i % 2 === 0 ? 1 : -1) * (70 + random() * 120),
      (random() - 0.5) * 160,
      -70 - i * (1000 / count) - random() * 40,
    ],
    rotation: random() * Math.PI * 2,
    scale: 280 + random() * 320,
    material: createCloudMaterial(random() * 100, 0.18 + random() * 0.17),
  }));
}

/** Layered noise clouds in oxblood and crimson, so light has something to glow through. */
export function Nebula({ count }: { count: number }) {
  const clouds = useMemo(() => createClouds(count), [count]);

  useEffect(() => () => clouds.forEach((cloud) => cloud.material.dispose()), [clouds]);

  useFrame(({ clock }) => {
    clouds.forEach((cloud) => (cloud.material.uniforms.uTime!.value = clock.elapsedTime));
  });

  return (
    <group>
      {clouds.map((cloud, i) => (
        <mesh
          key={i}
          position={cloud.position}
          rotation={[0, 0, cloud.rotation]}
          scale={cloud.scale}
          material={cloud.material}
        >
          <planeGeometry />
        </mesh>
      ))}
    </group>
  );
}
