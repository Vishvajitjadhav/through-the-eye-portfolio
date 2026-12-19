import { useFrame, useThree } from '@react-three/fiber';
import { useEffect, useMemo } from 'react';
import { Color, MathUtils, type CatmullRomCurve3 } from 'three';
import { readingU } from '@/features/space/flightPlan';
import { bakeCloud, createCloudMaterial } from '@/features/space/cloudMaterial';
import { placeOnPath } from '@/features/space/pathFrame';
import { createRandom } from '@/features/space/random';
import { chapterIndexOf, sceneProgress, SCENES } from '@/features/story/storyboard';
import type { StoryStore } from '@/features/story/storyStore';

const BLAZE = new Color('#4f8cff').multiplyScalar(1.1);
const CLOUDS = 6;

/** A blue nebula that blooms around the camera as the Impact chapter opens. */
export function ImpactBloom({ curve, store }: { curve: CatmullRomCurve3; store: StoryStore }) {
  const clouds = useMemo(() => {
    const random = createRandom(11);
    const centerU = readingU(chapterIndexOf('impact'), 1) + 0.05;
    return Array.from({ length: CLOUDS }, () => ({
      position: placeOnPath(
        curve,
        centerU,
        (random() - 0.3) * 60,
        (random() - 0.5) * 36,
        random() * -30,
      ),
      rotation: random() * Math.PI * 2,
      scale: 70 + random() * 70,
      material: createCloudMaterial(random() * 100, 0, BLAZE),
    }));
  }, [curve]);

  const gl = useThree((state) => state.gl);

  useEffect(() => {
    clouds.forEach(({ material }) => bakeCloud(gl, material));
    return () => clouds.forEach(({ material }) => material.dispose());
  }, [clouds, gl]);

  useFrame(() => {
    const reading = sceneProgress(SCENES.impact, store.getProgress());
    const bloom = MathUtils.smoothstep(reading, 0.05, 0.45);
    clouds.forEach(({ material }) => {
      material.uniforms.uOpacity!.value = bloom * 0.45;
    });
  });

  return (
    <group>
      {clouds.map(({ position, rotation, scale, material }, i) => (
        <mesh
          key={i}
          position={position}
          rotation={[0, 0, rotation]}
          scale={scale}
          material={material}
        >
          <planeGeometry />
        </mesh>
      ))}
    </group>
  );
}
