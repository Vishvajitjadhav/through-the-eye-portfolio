import { useFrame } from '@react-three/fiber';
import { useEffect, useMemo, useRef } from 'react';
import {
  AdditiveBlending,
  BufferAttribute,
  BufferGeometry,
  LineSegments,
  ShaderMaterial,
} from 'three';
import { createRandom, scatterAroundPath } from './random';
import type { SpaceFrameRef } from './spaceFrame';

const MAX_LENGTH = 70;

const vertexShader = /* glsl */ `
  attribute float aTail;
  uniform float uLength;
  varying float vTail;

  void main() {
    vec3 p = position;
    p.z += aTail * uLength;
    vTail = aTail;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0);
  }
`;

const fragmentShader = /* glsl */ `
  uniform float uWarp;
  varying float vTail;

  void main() {
    float alpha = uWarp * (1.0 - vTail);
    vec3 color = mix(vec3(1.2, 1.25, 1.3), vec3(0.35, 0.6, 1.3), vTail);
    gl_FragColor = vec4(color * alpha, alpha);
  }
`;

function createStreaks(count: number) {
  const random = createRandom(21);
  const heads = scatterAroundPath(count, random, { minRadius: 18, maxRadius: 140 });
  const positions = new Float32Array(count * 6);
  const tails = new Float32Array(count * 2);

  for (let i = 0; i < count; i++) {
    const head = heads.subarray(i * 3, i * 3 + 3);
    positions.set(head, i * 6);
    positions.set(head, i * 6 + 3);
    tails[i * 2 + 1] = 1;
  }

  const geometry = new BufferGeometry();
  geometry.setAttribute('position', new BufferAttribute(positions, 3));
  geometry.setAttribute('aTail', new BufferAttribute(tails, 1));

  const material = new ShaderMaterial({
    vertexShader,
    fragmentShader,
    uniforms: { uWarp: { value: 0 }, uLength: { value: 0 } },
    transparent: true,
    depthWrite: false,
    blending: AdditiveBlending,
  });

  return { geometry, material };
}

/** Light streaks that stretch out as the camera warps between scenes. */
export function WarpStreaks({ count, frameRef }: { count: number; frameRef: SpaceFrameRef }) {
  const { geometry, material } = useMemo(() => createStreaks(count), [count]);
  const lines = useRef<LineSegments>(null);

  useEffect(
    () => () => {
      geometry.dispose();
      material.dispose();
    },
    [geometry, material],
  );

  useFrame(() => {
    const streaks = lines.current;
    if (!streaks) return;
    const { warp } = frameRef.current;
    const { uniforms } = streaks.material as ShaderMaterial;
    uniforms.uWarp!.value = warp;
    uniforms.uLength!.value = warp * MAX_LENGTH;
    streaks.visible = warp > 0.01;
  });

  return <lineSegments ref={lines} geometry={geometry} material={material} frustumCulled={false} />;
}
