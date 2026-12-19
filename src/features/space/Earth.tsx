import { useFrame } from '@react-three/fiber';
import { useEffect, useMemo, useRef } from 'react';
import { ShaderMaterial, type CatmullRomCurve3, type Group, type Mesh } from 'three';
import { createPlanetHalo, SUN } from '@/features/chapters/creations/planetMaterial';
import { isNearScene, SCENES } from '@/features/story/storyboard';
import type { StoryStore } from '@/features/story/storyStore';
import { chapterAnchor } from './flightPlan';
import { placeOnPath } from './pathFrame';

const RADIUS = 12;

const vertexShader = /* glsl */ `
  varying vec3 vNormal;
  varying vec3 vWorld;
  varying vec3 vLocal;

  void main() {
    vLocal = position;
    vNormal = normalize(mat3(modelMatrix) * normal);
    vec4 world = modelMatrix * vec4(position, 1.0);
    vWorld = world.xyz;
    gl_Position = projectionMatrix * viewMatrix * world;
  }
`;

const fragmentShader = /* glsl */ `
  uniform vec3 uSun;
  uniform float uTime;
  varying vec3 vNormal;
  varying vec3 vWorld;
  varying vec3 vLocal;

  float hash(vec3 p) {
    return fract(sin(dot(p, vec3(127.1, 311.7, 74.7))) * 43758.5453);
  }

  float noise(vec3 p) {
    vec3 i = floor(p);
    vec3 f = fract(p);
    vec3 u = f * f * (3.0 - 2.0 * f);
    return mix(
      mix(mix(hash(i), hash(i + vec3(1, 0, 0)), u.x), mix(hash(i + vec3(0, 1, 0)), hash(i + vec3(1, 1, 0)), u.x), u.y),
      mix(mix(hash(i + vec3(0, 0, 1)), hash(i + vec3(1, 0, 1)), u.x), mix(hash(i + vec3(0, 1, 1)), hash(i + vec3(1, 1, 1)), u.x), u.y),
      u.z);
  }

  float fbm(vec3 p) {
    float value = 0.0;
    float amplitude = 0.5;
    for (int i = 0; i < 6; i++) {
      value += amplitude * noise(p);
      p *= 2.02;
      amplitude *= 0.5;
    }
    return value;
  }

  void main() {
    vec3 n = normalize(vNormal);
    vec3 view = normalize(cameraPosition - vWorld);
    vec3 p = normalize(vLocal);
    float lat = abs(p.y);

    // Continents and oceans
    float height = fbm(p * 1.7 + vec3(4.1, 1.3, 7.7));
    float land = smoothstep(0.515, 0.545, height);
    vec3 ocean = mix(vec3(0.01, 0.04, 0.13), vec3(0.03, 0.13, 0.32), smoothstep(0.3, 0.53, height));
    float terrain = fbm(p * 7.0);
    vec3 ground = mix(vec3(0.09, 0.2, 0.07), vec3(0.42, 0.33, 0.19), smoothstep(0.42, 0.68, terrain));
    ground = mix(ground, vec3(0.55, 0.45, 0.3), smoothstep(0.3, 0.05, lat) * 0.5);
    vec3 albedo = mix(ocean, ground, land);

    // Polar ice
    float ice = smoothstep(0.8, 0.88, lat + (height - 0.5) * 0.25);
    albedo = mix(albedo, vec3(0.9, 0.93, 0.97), ice);

    float light = dot(n, uSun);
    float day = smoothstep(-0.12, 0.35, light);
    vec3 color = albedo * (0.015 + day * 1.15);

    // Sun glint on the water
    vec3 reflected = reflect(-uSun, n);
    color += vec3(1.0, 0.94, 0.84) * pow(max(dot(reflected, view), 0.0), 36.0) * (1.0 - land) * day * 0.55;

    // City lights on the night side
    float cities = smoothstep(0.78, 0.86, noise(p * 90.0)) * smoothstep(0.45, 0.7, fbm(p * 12.0));
    color += vec3(1.0, 0.72, 0.38) * cities * land * (1.0 - ice) * smoothstep(0.05, -0.25, light) * 1.4;

    // Drifting clouds
    vec3 drift = vec3(uTime * 0.006, 0.0, uTime * 0.003);
    float clouds = smoothstep(0.52, 0.78, fbm(p * 3.4 + drift));
    color = mix(color, vec3(1.0) * (0.02 + day * 1.05), clouds * 0.85);

    // Thin blue atmosphere at the rim
    float fresnel = pow(1.0 - max(dot(n, view), 0.0), 3.0);
    color += vec3(0.3, 0.58, 1.0) * fresnel * (0.1 + 0.9 * smoothstep(-0.3, 0.5, light));

    gl_FragColor = vec4(color, 1.0);
  }
`;

/** A living Earth beside the About chapter: oceans, continents, ice caps, clouds and city lights. */
export function Earth({ curve, store }: { curve: CatmullRomCurve3; store: StoryStore }) {
  const position = useMemo(() => placeOnPath(curve, chapterAnchor(1) + 0.06, 24, -3), [curve]);
  const surface = useMemo(
    () =>
      new ShaderMaterial({
        vertexShader,
        fragmentShader,
        uniforms: { uSun: { value: SUN }, uTime: { value: 0 } },
      }),
    [],
  );
  const halo = useMemo(
    () => createPlanetHalo({ deep: '#000000', color: '#000000', atmosphere: '#4d93ff' }),
    [],
  );
  const rootRef = useRef<Group>(null);
  const globeRef = useRef<Mesh>(null);

  useEffect(
    () => () => {
      surface.dispose();
      halo.dispose();
    },
    [surface, halo],
  );

  useFrame(({ clock }, delta) => {
    const progress = store.getProgress();
    const near = isNearScene(SCENES.origin, progress, 0.1);
    if (rootRef.current) rootRef.current.visible = near;
    if (!near) return;
    const globe = globeRef.current;
    if (!globe) return;
    (globe.material as ShaderMaterial).uniforms.uTime!.value = clock.elapsedTime;
    globe.rotation.y += delta * 0.025;
  });

  return (
    <group ref={rootRef} position={position} rotation={[0.41, 0, 0.12]}>
      <mesh ref={globeRef} material={surface}>
        <sphereGeometry args={[RADIUS, 96, 64]} />
      </mesh>
      <mesh material={halo} scale={1.06}>
        <sphereGeometry args={[RADIUS, 64, 32]} />
      </mesh>
    </group>
  );
}
