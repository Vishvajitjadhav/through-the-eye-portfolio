import { useFrame } from '@react-three/fiber';
import { useEffect, useMemo, useRef } from 'react';
import { ShaderMaterial, Vector3, type CatmullRomCurve3, type Group, type Mesh } from 'three';
import { createPlanetHalo } from './planetMaterial';
import { isNearScene, SCENES } from '@/features/story/storyboard';
import type { StoryStore } from '@/features/story/storyStore';
import { chapterAnchor } from './flightPlan';
import { placeOnPath } from './pathFrame';

const RADIUS = 12;
/**
 * Earth sits to the right of the camera, so the shared sun (also to the right) would show only
 * its night side. It gets light from the upper left instead: mostly day, with night and city
 * lights curving away on the far edge.
 */
const EARTH_SUN = new Vector3(-0.75, 0.35, 0.55).normalize();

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

    // Continents: domain-warped noise gives ragged, believable coastlines
    vec3 q = p * 1.6 + vec3(4.1, 1.3, 7.7);
    vec3 warp = vec3(fbm(q + 1.7), fbm(q + 9.2), fbm(q + 4.4));
    float height = fbm(q + warp * 0.9);
    float land = smoothstep(0.5, 0.515, height);
    float coast = smoothstep(0.475, 0.5, height) * (1.0 - land);

    // Oceans: deep navy, turquoise shallows near the coast
    vec3 ocean = mix(vec3(0.006, 0.03, 0.1), vec3(0.02, 0.1, 0.26), smoothstep(0.3, 0.5, height));
    ocean = mix(ocean, vec3(0.04, 0.2, 0.3), coast * 0.6);

    // Land by climate: deserts near the tropics, forests in between, tundra toward the poles
    float detail = fbm(p * 9.0);
    float elevation = smoothstep(0.58, 0.75, height);
    vec3 forest = mix(vec3(0.05, 0.14, 0.04), vec3(0.13, 0.22, 0.07), detail);
    vec3 desert = mix(vec3(0.42, 0.33, 0.2), vec3(0.55, 0.43, 0.27), detail);
    vec3 tundra = vec3(0.32, 0.31, 0.27);
    float dry = smoothstep(0.16, 0.04, abs(lat - 0.3)) * smoothstep(0.48, 0.62, detail);
    vec3 ground = mix(forest, desert, dry);
    ground = mix(ground, tundra, smoothstep(0.58, 0.72, lat));
    ground = mix(ground, vec3(0.3, 0.26, 0.21), elevation * 0.5);

    // Relief: tilt the normal by the height slope on screen, so mountains catch the light
    vec3 relief = normalize(n + (dFdx(vWorld) * dFdx(height) + dFdy(vWorld) * dFdy(height)) * -120.0 * land);

    vec3 albedo = mix(ocean, ground, land);
    float ice = smoothstep(0.82, 0.9, lat + (height - 0.5) * 0.3);
    albedo = mix(albedo, vec3(0.88, 0.92, 0.97), ice);

    float light = dot(n, uSun);
    float day = smoothstep(-0.1, 0.3, light);
    float shade = mix(1.0, max(dot(relief, uSun), 0.0) / max(light, 0.05), land * 0.6);
    vec3 color = albedo * (0.012 + day * 0.85 * clamp(shade, 0.6, 1.25));

    // Sun glint on the water
    vec3 reflected = reflect(-uSun, n);
    float glint = pow(max(dot(reflected, view), 0.0), 60.0);
    color += vec3(1.0, 0.92, 0.8) * glint * (1.0 - land) * day * 0.9;

    // City lights on the night side, along coasts and in clusters
    float cities = smoothstep(0.8, 0.9, noise(p * 120.0)) * smoothstep(0.42, 0.62, fbm(p * 14.0));
    cities *= land * (1.0 - ice) * (1.0 - dry * 0.7);
    color += vec3(1.0, 0.7, 0.35) * cities * smoothstep(0.02, -0.25, light) * 1.6;

    // Two cloud layers drifting at different speeds, with their shadows on the ground
    vec3 drift = vec3(uTime * 0.006, 0.0, uTime * 0.003);
    vec3 cp = p * 3.2 + drift;
    float swirl = fbm(cp * 0.6);
    float clouds = smoothstep(0.6, 0.85, fbm(cp + swirl * 1.4));
    clouds = max(clouds, smoothstep(0.66, 0.86, fbm(p * 7.5 - drift * 1.6)) * 0.5);
    float cloudShadow = smoothstep(0.5, 0.8, fbm(cp + swirl * 1.4 - uSun * 0.03));
    color *= 1.0 - cloudShadow * 0.35 * day;
    color = mix(color, vec3(0.92, 0.94, 0.97) * (0.015 + day * 0.72), clouds * 0.85);

    // Atmosphere: blue haze toward the rim, warm at the line between day and night
    float fresnel = pow(1.0 - max(dot(n, view), 0.0), 2.5);
    float twilight = smoothstep(-0.25, 0.0, light) * smoothstep(0.35, 0.0, light);
    vec3 sky = mix(vec3(0.28, 0.55, 1.0), vec3(1.0, 0.55, 0.3), twilight * 0.7);
    color += sky * fresnel * 0.6 * (0.08 + 0.92 * smoothstep(-0.3, 0.45, light));

    gl_FragColor = vec4(color, 1.0);
  }
`;

/**
 * A living Earth beside the About chapter: warped coastlines and shallows, climate-coloured land
 * with relief, ice caps, two cloud layers with shadows, sun glint, city lights and a twilight haze.
 */
export function Earth({ curve, store }: { curve: CatmullRomCurve3; store: StoryStore }) {
  const position = useMemo(() => placeOnPath(curve, chapterAnchor(1) + 0.06, 24, -3), [curve]);
  const surface = useMemo(
    () =>
      new ShaderMaterial({
        vertexShader,
        fragmentShader,
        uniforms: { uSun: { value: EARTH_SUN }, uTime: { value: 0 } },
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
