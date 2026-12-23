import { useFrame, useThree } from '@react-three/fiber';
import { useEffect, useMemo, useRef } from 'react';
import {
  Color,
  ShaderMaterial,
  SRGBColorSpace,
  TextureLoader,
  Vector3,
  type Mesh,
  type Object3D,
  type Texture,
} from 'three';
import { createPlanetHalo } from './planetMaterial';

/**
 * Planets in space sit beside the text, to the right of the camera, so the shared sun (also to the
 * right) would show only their night side. Globes are lit from the upper left instead: mostly day,
 * with the night side curving away on the far edge.
 */
const GLOBE_SUN = new Vector3(-0.75, 0.35, 0.55).normalize();

/** Real imagery for a globe. Only `day` is required; each other map adds its layer. */
export interface GlobeMaps {
  day: string;
  /** White where there is water, for sun glint. */
  ocean?: string;
  /** Cloud cover, drifting slowly east. */
  clouds?: string;
  /** City lights, shown on the night side. */
  lights?: string;
}

export interface GlobeLook {
  /** Colour of the air at the limb in daylight. */
  air: string;
  /** Colour of the air along the terminator (orange on Earth, blue on Mars). */
  twilight: string;
  /** How thick the air looks at the limb, 0 for an airless moon. */
  airAmount: number;
  /** Glow drawn around the globe on a slightly larger shell; none for an airless moon. */
  halo?: string;
}

const vertexShader = /* glsl */ `
  varying vec3 vNormal;
  varying vec3 vWorld;
  varying vec2 vUv;

  void main() {
    vUv = uv;
    vNormal = normalize(mat3(modelMatrix) * normal);
    vec4 world = modelMatrix * vec4(position, 1.0);
    vWorld = world.xyz;
    gl_Position = projectionMatrix * viewMatrix * world;
  }
`;

/**
 * Real imagery lit like the real thing: a soft terminator, sun glint on water only, clouds that
 * drift and cast shadows, warm city lights at night and thin air at the limb. Layers a globe
 * doesn't have are compiled out.
 */
const fragmentShader = /* glsl */ `
  uniform sampler2D uDay;
  uniform sampler2D uOcean;
  uniform sampler2D uClouds;
  uniform sampler2D uLights;
  uniform vec3 uSun;
  uniform vec3 uAir;
  uniform vec3 uTwilight;
  uniform float uAirAmount;
  uniform float uTime;
  varying vec3 vNormal;
  varying vec3 vWorld;
  varying vec2 vUv;

  void main() {
    vec3 n = normalize(vNormal);
    vec3 view = normalize(cameraPosition - vWorld);
    float light = dot(n, uSun);
    float day = smoothstep(-0.12, 0.28, light);
    float fresnel = pow(1.0 - max(dot(n, view), 0.0), 3.0);

    vec3 color = texture2D(uDay, vUv).rgb * 1.25 * (0.008 + day * max(light, 0.0) * 1.3 + day * 0.18);
    float clouds = 0.0;

    #ifdef HAS_CLOUDS
      vec2 cloudUv = vUv + vec2(uTime * 0.0004, 0.0);
      clouds = texture2D(uClouds, cloudUv).r;
      color *= 1.0 - texture2D(uClouds, cloudUv + vec2(-0.0025, 0.0018)).r * 0.35 * day;
    #endif

    #ifdef HAS_OCEAN
      // A tight hot spot on water, widening into a sheen toward the limb.
      float facingSun = max(dot(n, normalize(uSun + view)), 0.0);
      float glint = pow(facingSun, 90.0) * 1.6 + pow(facingSun, 12.0) * 0.08;
      color += vec3(1.0, 0.93, 0.82) * glint * texture2D(uOcean, vUv).r * day * (1.0 - clouds);
    #endif

    #ifdef HAS_LIGHTS
      float night = smoothstep(0.05, -0.2, light);
      float cities = pow(texture2D(uLights, vUv).r, 1.6);
      color += vec3(1.0, 0.68, 0.32) * cities * night * (1.0 - clouds * 0.9) * 1.4;
    #endif

    #ifdef HAS_CLOUDS
      color = mix(color, vec3(0.01 + day * (0.25 + max(light, 0.0) * 1.05)), clouds * 0.95);
    #endif

    float twilight = smoothstep(-0.25, 0.0, light) * smoothstep(0.3, 0.0, light);
    vec3 air = mix(uAir, uTwilight, twilight * 0.8) * (0.05 + 0.95 * smoothstep(-0.25, 0.4, light));
    color = mix(color, air, fresnel * uAirAmount);

    gl_FragColor = vec4(color, 1.0);
  }
`;

function createGlobeMaterial(maps: GlobeMaps, look: GlobeLook, anisotropy: number) {
  const loader = new TextureLoader();
  const load = (url: string | undefined, color = false): Texture | null => {
    if (!url) return null;
    const texture = loader.load(url);
    if (color) texture.colorSpace = SRGBColorSpace;
    texture.anisotropy = Math.min(8, anisotropy);
    return texture;
  };
  const defines: Record<string, string> = {};
  if (maps.ocean) defines.HAS_OCEAN = '';
  if (maps.clouds) defines.HAS_CLOUDS = '';
  if (maps.lights) defines.HAS_LIGHTS = '';

  return new ShaderMaterial({
    vertexShader,
    fragmentShader,
    defines,
    uniforms: {
      uDay: { value: load(maps.day, true) },
      uOcean: { value: load(maps.ocean) },
      uClouds: { value: load(maps.clouds) },
      uLights: { value: load(maps.lights) },
      uSun: { value: GLOBE_SUN },
      uAir: { value: new Color(look.air) },
      uTwilight: { value: new Color(look.twilight) },
      uAirAmount: { value: look.airAmount },
      uTime: { value: 0 },
    },
  });
}

/** True only when the object and every parent are visible, so hidden globes skip their updates. */
function isShown(object: Object3D | null): boolean {
  for (let node = object; node; node = node.parent) if (!node.visible) return false;
  return !!object;
}

interface GlobeProps {
  maps: GlobeMaps;
  look: GlobeLook;
  radius: number;
  /** Radians per second around its own axis. */
  spin?: number;
  /** Starting turn, to choose which side faces the camera. */
  facing?: number;
  /** Sphere segments: more for a globe seen up close. */
  detail?: number;
}

/** A planet or moon wrapped in real imagery. Textures load in the background and appear when ready. */
export function Globe({ maps, look, radius, spin = 0, facing = 0, detail = 96 }: GlobeProps) {
  const anisotropy = useThree((state) => state.gl.capabilities.getMaxAnisotropy());
  const surface = useMemo(
    () => createGlobeMaterial(maps, look, anisotropy),
    [maps, look, anisotropy],
  );
  const halo = useMemo(() => (look.halo ? createPlanetHalo(look.halo) : null), [look]);
  const globeRef = useRef<Mesh>(null);

  useEffect(
    () => () => {
      Object.values(surface.uniforms).forEach(({ value }) =>
        (value as Texture | null)?.dispose?.(),
      );
      surface.dispose();
      halo?.dispose();
    },
    [surface, halo],
  );

  useFrame(({ clock }, delta) => {
    const globe = globeRef.current;
    if (!globe || !isShown(globe)) return;
    (globe.material as ShaderMaterial).uniforms.uTime!.value = clock.elapsedTime;
    globe.rotation.y += delta * spin;
  });

  return (
    <>
      <mesh ref={globeRef} material={surface} rotation-y={facing}>
        <sphereGeometry args={[radius, detail, detail / 2]} />
      </mesh>
      {halo && (
        <mesh material={halo} scale={1.06}>
          <sphereGeometry args={[radius, 64, 32]} />
        </mesh>
      )}
    </>
  );
}
