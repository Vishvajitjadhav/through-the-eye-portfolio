import { useFrame } from '@react-three/fiber';
import { useEffect, useMemo, useRef } from 'react';
import { AdditiveBlending, BufferAttribute, BufferGeometry, Points, ShaderMaterial } from 'three';
import { createRandom, scatterAroundPath } from './random';

const vertexShader = /* glsl */ `
  attribute float aSize;
  attribute float aPhase;
  attribute vec3 aColor;
  uniform float uTime;
  uniform float uPixelRatio;
  varying vec3 vColor;
  varying float vAlpha;

  void main() {
    vec4 viewPosition = modelViewMatrix * vec4(position, 1.0);
    gl_Position = projectionMatrix * viewPosition;
    float depth = -viewPosition.z;
    gl_PointSize = clamp(aSize * uPixelRatio * (260.0 / depth), 1.0, 48.0);
    float twinkle = 0.92 + 0.08 * sin(uTime * (0.8 + aPhase) + aPhase * 40.0);
    vColor = aColor;
    vAlpha = twinkle * smoothstep(1300.0, 500.0, depth) * smoothstep(0.5, 6.0, depth);
  }
`;

const fragmentShader = /* glsl */ `
  varying vec3 vColor;
  varying float vAlpha;

  void main() {
    float d = length(gl_PointCoord - 0.5);
    float halo = pow(smoothstep(0.5, 0.0, d), 3.0);
    float pinpoint = smoothstep(0.12, 0.0, d);
    float alpha = (halo * 0.6 + pinpoint) * vAlpha;
    gl_FragColor = vec4(vColor * alpha, alpha);
  }
`;

/** Real star colours by temperature, weighted the way they appear in the sky, plus a crimson touch. */
const STAR_TINTS = [
  { weight: 0.42, rgb: [1.3, 1.28, 1.22] },
  { weight: 0.22, rgb: [1.05, 1.18, 1.45] },
  { weight: 0.2, rgb: [1.4, 1.22, 0.92] },
  { weight: 0.08, rgb: [1.45, 1.0, 0.72] },
  { weight: 0.08, rgb: [1.9, 0.45, 0.5] },
] as const;

function pickTint(roll: number) {
  let total = 0;
  return (STAR_TINTS.find(({ weight }) => (total += weight) >= roll) ?? STAR_TINTS[0]).rgb;
}

function createStars(count: number) {
  const random = createRandom(7);
  const geometry = new BufferGeometry();
  const sizes = new Float32Array(count);
  const phases = new Float32Array(count);
  const colors = new Float32Array(count * 3);

  for (let i = 0; i < count; i++) {
    const bright = random() < 0.04;
    sizes[i] = bright ? 2.5 + random() * 1.5 : 0.6 + random() * 1.0;
    phases[i] = random();
    const tint = pickTint(random());
    const intensity = bright ? 1.6 : 0.6 + random() * 0.5;
    colors.set(
      tint.map((channel) => channel * intensity),
      i * 3,
    );
  }

  geometry.setAttribute(
    'position',
    new BufferAttribute(scatterAroundPath(count, random, { minRadius: 30, maxRadius: 520 }), 3),
  );
  geometry.setAttribute('aSize', new BufferAttribute(sizes, 1));
  geometry.setAttribute('aPhase', new BufferAttribute(phases, 1));
  geometry.setAttribute('aColor', new BufferAttribute(colors, 3));

  const material = new ShaderMaterial({
    vertexShader,
    fragmentShader,
    uniforms: { uTime: { value: 0 }, uPixelRatio: { value: 1 } },
    transparent: true,
    depthWrite: false,
    blending: AdditiveBlending,
  });

  return { geometry, material };
}

/** Twinkling stars in a deep tube around the flight path. */
export function Stars({ count }: { count: number }) {
  const { geometry, material } = useMemo(() => createStars(count), [count]);
  const stars = useRef<Points>(null);

  useEffect(
    () => () => {
      geometry.dispose();
      material.dispose();
    },
    [geometry, material],
  );

  useFrame(({ clock, viewport }) => {
    if (!stars.current) return;
    const { uniforms } = stars.current.material as ShaderMaterial;
    uniforms.uTime!.value = clock.elapsedTime;
    uniforms.uPixelRatio!.value = viewport.dpr;
  });

  return <points ref={stars} geometry={geometry} material={material} frustumCulled={false} />;
}
