import { useFrame, useThree } from '@react-three/fiber';
import { useEffect, useMemo, useRef } from 'react';
import {
  LinearMipmapLinearFilter,
  Mesh,
  OrthographicCamera,
  PlaneGeometry,
  RepeatWrapping,
  Scene,
  ShaderMaterial,
  Vector3,
  WebGLRenderTarget,
  type CatmullRomCurve3,
  type Group,
} from 'three';
import { isNearScene, SCENES } from '@/features/story/storyboard';
import type { StoryStore } from '@/features/story/storyStore';
import { chapterAnchor } from './flightPlan';
import { placeOnPath } from './pathFrame';
import { createPlanetHalo } from './planetMaterial';
import { isPortrait } from './screen';

const RADIUS = 12;
/** Size of the painted surface maps (equirectangular, so twice as wide as tall). */
const MAP_WIDTH = 2048;
/**
 * Earth sits to the right of the camera, so the shared sun (also to the right) would show only
 * its night side. It gets light from the upper left instead: mostly day, with night and city
 * lights curving away on the far edge.
 */
const EARTH_SUN = new Vector3(-0.75, 0.35, 0.55).normalize();

/**
 * Paints Earth's surface once, into two maps. Each texel is turned back into a point on the sphere
 * (matching three's SphereGeometry UVs), and the noise runs there, so there are no seams.
 *   surface: rgb = ground and ocean colour, a = land
 *   masks:   r = cloud cover, g = city lights
 */
const paintVertex = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = vec4(position.xy * 2.0, 0.0, 1.0);
  }
`;

const paintFragment = /* glsl */ `
  uniform int uLayer;
  varying vec2 vUv;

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
    float phi = vUv.x * 6.2831853;
    float theta = (1.0 - vUv.y) * 3.1415927;
    vec3 p = vec3(-cos(phi) * sin(theta), cos(theta), sin(phi) * sin(theta));
    float lat = abs(p.y);

    // Continents: domain-warped noise gives ragged, believable coastlines
    vec3 q = p * 1.6 + vec3(4.1, 1.3, 7.7);
    vec3 warp = vec3(fbm(q + 1.7), fbm(q + 9.2), fbm(q + 4.4));
    float height = fbm(q + warp * 0.9);
    float land = smoothstep(0.5, 0.515, height);

    if (uLayer == 1) {
      float cover = smoothstep(0.6, 0.85, fbm(p * 3.2 + warp * 1.2));
      float cities = smoothstep(0.8, 0.9, noise(p * 120.0)) * smoothstep(0.42, 0.62, fbm(p * 14.0));
      float ice = smoothstep(0.82, 0.9, lat + (height - 0.5) * 0.3);
      gl_FragColor = vec4(cover, cities * land * (1.0 - ice), 0.0, 1.0);
      return;
    }

    // Oceans: deep navy, turquoise shallows near the coast
    float coast = smoothstep(0.475, 0.5, height) * (1.0 - land);
    vec3 ocean = mix(vec3(0.006, 0.03, 0.1), vec3(0.02, 0.1, 0.26), smoothstep(0.3, 0.5, height));
    ocean = mix(ocean, vec3(0.04, 0.2, 0.3), coast * 0.6);

    // Land by climate: deserts near the tropics, forests in between, tundra toward the poles
    float detail = fbm(p * 9.0);
    float elevation = smoothstep(0.58, 0.75, height);
    vec3 forest = mix(vec3(0.05, 0.14, 0.04), vec3(0.13, 0.22, 0.07), detail);
    vec3 desert = mix(vec3(0.42, 0.33, 0.2), vec3(0.55, 0.43, 0.27), detail);
    float dry = smoothstep(0.16, 0.04, abs(lat - 0.3)) * smoothstep(0.48, 0.62, detail);
    vec3 ground = mix(forest, desert, dry);
    ground = mix(ground, vec3(0.32, 0.31, 0.27), smoothstep(0.58, 0.72, lat));
    ground = mix(ground, vec3(0.3, 0.26, 0.21), elevation * 0.5);

    vec3 albedo = mix(ocean, ground, land);
    float ice = smoothstep(0.82, 0.9, lat + (height - 0.5) * 0.3);
    albedo = mix(albedo, vec3(0.88, 0.92, 0.97), ice);
    gl_FragColor = vec4(albedo, land);
  }
`;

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

/** Per frame only the lighting runs: day and night, sun glint, city lights, clouds and haze. */
const fragmentShader = /* glsl */ `
  uniform sampler2D uSurface;
  uniform sampler2D uMasks;
  uniform vec3 uSun;
  uniform float uTime;
  varying vec3 vNormal;
  varying vec3 vWorld;
  varying vec2 vUv;

  void main() {
    vec4 surface = texture2D(uSurface, vUv);
    float land = surface.a;
    float cities = texture2D(uMasks, vUv).g;
    // Clouds drift slowly east over the ground
    vec2 cloudUv = vUv + vec2(uTime * 0.0012, 0.0);
    float clouds = texture2D(uMasks, cloudUv).r;
    float shadow = texture2D(uMasks, cloudUv + vec2(-0.004, 0.003)).r;

    vec3 n = normalize(vNormal);
    vec3 view = normalize(cameraPosition - vWorld);
    float light = dot(n, uSun);
    float day = smoothstep(-0.1, 0.3, light);

    vec3 color = surface.rgb * (0.012 + day * 0.85);
    color *= 1.0 - shadow * 0.3 * day;

    vec3 reflected = reflect(-uSun, n);
    color += vec3(1.0, 0.92, 0.8) * pow(max(dot(reflected, view), 0.0), 60.0) * (1.0 - land) * day * 0.9;
    color += vec3(1.0, 0.7, 0.35) * cities * smoothstep(0.02, -0.25, light) * 1.6;
    color = mix(color, vec3(0.92, 0.94, 0.97) * (0.015 + day * 0.72), clouds * 0.85);

    float fresnel = pow(1.0 - max(dot(n, view), 0.0), 2.5);
    float twilight = smoothstep(-0.25, 0.0, light) * smoothstep(0.35, 0.0, light);
    vec3 sky = mix(vec3(0.28, 0.55, 1.0), vec3(1.0, 0.55, 0.3), twilight * 0.7);
    color += sky * fresnel * 0.6 * (0.08 + 0.92 * smoothstep(-0.3, 0.45, light));

    gl_FragColor = vec4(color, 1.0);
  }
`;

function createMap(): WebGLRenderTarget {
  const target = new WebGLRenderTarget(MAP_WIDTH, MAP_WIDTH / 2);
  target.texture.wrapS = RepeatWrapping;
  target.texture.generateMipmaps = true;
  target.texture.minFilter = LinearMipmapLinearFilter;
  return target;
}

/**
 * A living Earth beside the About chapter: warped coastlines and shallows, climate-coloured land,
 * ice caps, drifting clouds with shadows, sun glint, city lights and a twilight haze. The surface
 * is painted once into textures; each frame only lights it.
 */
export function Earth({ curve, store }: { curve: CatmullRomCurve3; store: StoryStore }) {
  const gl = useThree((state) => state.gl);
  // Wide screens: beside the text. Portrait: rising from the bottom of the screen like a horizon,
  // tilted so continents (not the polar ice) face the viewer.
  const portrait = useMemo(() => isPortrait(), []);
  const position = useMemo(
    () =>
      portrait
        ? placeOnPath(curve, chapterAnchor(1) + 0.06, 3, -19)
        : placeOnPath(curve, chapterAnchor(1) + 0.06, 24, -3),
    [curve, portrait],
  );
  const maps = useMemo(() => ({ surface: createMap(), masks: createMap() }), []);
  const surface = useMemo(
    () =>
      new ShaderMaterial({
        vertexShader,
        fragmentShader,
        uniforms: {
          uSurface: { value: maps.surface.texture },
          uMasks: { value: maps.masks.texture },
          uSun: { value: EARTH_SUN },
          uTime: { value: 0 },
        },
      }),
    [maps],
  );
  const halo = useMemo(
    () => createPlanetHalo({ deep: '#000000', color: '#000000', atmosphere: '#4d93ff' }),
    [],
  );
  const rootRef = useRef<Group>(null);
  const globeRef = useRef<Mesh>(null);

  useEffect(() => {
    const painter = new ShaderMaterial({
      vertexShader: paintVertex,
      fragmentShader: paintFragment,
      uniforms: { uLayer: { value: 0 } },
    });
    const quad = new Mesh(new PlaneGeometry(), painter);
    const scene = new Scene().add(quad);
    const camera = new OrthographicCamera();
    const previous = gl.getRenderTarget();
    [maps.surface, maps.masks].forEach((target, layer) => {
      painter.uniforms.uLayer!.value = layer;
      gl.setRenderTarget(target);
      gl.render(scene, camera);
    });
    gl.setRenderTarget(previous);
    quad.geometry.dispose();
    painter.dispose();
  }, [gl, maps]);

  useEffect(
    () => () => {
      surface.dispose();
      halo.dispose();
      maps.surface.dispose();
      maps.masks.dispose();
    },
    [surface, halo, maps],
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
    <group
      ref={rootRef}
      position={position}
      rotation={portrait ? [-1.15, 0, 0.12] : [0.41, 0, 0.12]}
    >
      <mesh ref={globeRef} material={surface}>
        <sphereGeometry args={[RADIUS, 96, 64]} />
      </mesh>
      <mesh material={halo} scale={1.06}>
        <sphereGeometry args={[RADIUS, 64, 32]} />
      </mesh>
    </group>
  );
}
