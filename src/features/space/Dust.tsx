import { useFrame } from '@react-three/fiber';
import { useEffect, useMemo, useRef } from 'react';
import {
  AdditiveBlending,
  BufferAttribute,
  BufferGeometry,
  Points,
  ShaderMaterial,
  Vector3,
} from 'three';
import { createRandom } from './random';
import type { SpaceFrameRef } from './spaceFrame';

/** Side of the box of dust that travels with the camera. */
const BOX = 70;
/** Distance that is in focus; dust nearer or farther softens into bokeh. */
const FOCUS = 24;

const vertexShader = /* glsl */ `
  attribute float aSeed;
  uniform float uTime;
  uniform float uPixelRatio;
  uniform float uBox;
  uniform float uFocus;
  uniform float uEnergy;
  uniform vec3 uCamera;
  uniform vec3 uRayOrigin;
  uniform vec3 uRayDirection;
  varying float vBlur;
  varying float vAlpha;
  varying float vGlow;

  void main() {
    vec3 p = position + vec3(sin(uTime * 0.11 + aSeed * 6.28), cos(uTime * 0.09 + aSeed * 3.1), 0.0) * 0.8;
    p -= uBox * floor((p - uCamera) / uBox + 0.5);

    vec3 toPoint = p - uRayOrigin;
    vec3 closest = uRayOrigin + uRayDirection * max(dot(toPoint, uRayDirection), 0.0);
    vec3 away = p - closest;
    float reach = smoothstep(5.0, 0.0, length(away)) * (0.35 + uEnergy);
    p += normalize(away + 1e-4) * reach * 3.0;

    vec4 viewPosition = modelViewMatrix * vec4(p, 1.0);
    float depth = -viewPosition.z;
    gl_Position = projectionMatrix * viewPosition;

    vBlur = clamp(abs(depth - uFocus) / uFocus, 0.0, 1.0);
    vGlow = reach;
    vAlpha = smoothstep(4.0, 10.0, depth) * smoothstep(uBox * 0.5, uBox * 0.3, depth);
    gl_PointSize = mix(1.5, 22.0, vBlur) * uPixelRatio * clamp(14.0 / depth, 0.25, 3.0);
  }
`;

const fragmentShader = /* glsl */ `
  varying float vBlur;
  varying float vAlpha;
  varying float vGlow;

  void main() {
    float d = length(gl_PointCoord - 0.5);
    float edge = mix(0.35, 0.06, vBlur);
    float disc = 1.0 - smoothstep(0.5 - edge, 0.5, d);
    disc *= mix(1.0, 0.6 + 0.4 * smoothstep(0.25, 0.48, d), vBlur);
    float alpha = disc * vAlpha * mix(0.35, 0.05, vBlur) * (1.0 + vGlow * 2.5);
    vec3 color = mix(vec3(0.9, 0.95, 1.0), vec3(0.5, 0.9, 1.9), clamp(vGlow * 1.5, 0.0, 1.0));
    gl_FragColor = vec4(color * alpha, alpha);
  }
`;

function createDust(count: number) {
  const random = createRandom(99);
  const positions = new Float32Array(count * 3);
  const seeds = new Float32Array(count);
  for (let i = 0; i < count; i++) {
    positions.set([(random() - 0.5) * BOX, (random() - 0.5) * BOX, (random() - 0.5) * BOX], i * 3);
    seeds[i] = random();
  }

  const geometry = new BufferGeometry();
  geometry.setAttribute('position', new BufferAttribute(positions, 3));
  geometry.setAttribute('aSeed', new BufferAttribute(seeds, 1));

  const material = new ShaderMaterial({
    vertexShader,
    fragmentShader,
    uniforms: {
      uTime: { value: 0 },
      uPixelRatio: { value: 1 },
      uBox: { value: BOX },
      uFocus: { value: FOCUS },
      uEnergy: { value: 0 },
      uCamera: { value: new Vector3() },
      uRayOrigin: { value: new Vector3() },
      uRayDirection: { value: new Vector3(0, 0, -1) },
    },
    transparent: true,
    depthWrite: false,
    blending: AdditiveBlending,
  });

  return { geometry, material };
}

/** Dust drifting past the lens. Out-of-focus specks become bokeh; the cursor pushes them aside. */
export function Dust({ count, frameRef }: { count: number; frameRef: SpaceFrameRef }) {
  const { geometry, material } = useMemo(() => createDust(count), [count]);
  const dust = useRef<Points>(null);

  useEffect(
    () => () => {
      geometry.dispose();
      material.dispose();
    },
    [geometry, material],
  );

  useFrame(({ clock, camera, viewport }) => {
    if (!dust.current) return;
    const { uniforms } = dust.current.material as ShaderMaterial;
    const { energy, cursorRay } = frameRef.current;
    uniforms.uTime!.value = clock.elapsedTime;
    uniforms.uPixelRatio!.value = viewport.dpr;
    uniforms.uEnergy!.value = energy;
    uniforms.uCamera!.value.copy(camera.position);
    uniforms.uRayOrigin!.value.copy(cursorRay.origin);
    uniforms.uRayDirection!.value.copy(cursorRay.direction);
  });

  return <points ref={dust} geometry={geometry} material={material} frustumCulled={false} />;
}
