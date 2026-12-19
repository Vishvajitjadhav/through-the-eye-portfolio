import { AdditiveBlending, BackSide, Color, ShaderMaterial, Vector3 } from 'three';

/** Direction the light comes from (a distant star to the upper right), shared by every planet. */
export const SUN = new Vector3(0.9, 0.35, 0.25).normalize();

const surfaceVertex = /* glsl */ `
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

const surfaceFragment = /* glsl */ `
  uniform vec3 uSun;
  uniform vec3 uDeep;
  uniform vec3 uColor;
  uniform vec3 uAtmosphere;
  uniform float uSeed;
  uniform float uGlow;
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
    for (int i = 0; i < 5; i++) {
      value += amplitude * noise(p);
      p *= 2.07;
      amplitude *= 0.5;
    }
    return value;
  }

  void main() {
    vec3 n = normalize(vNormal);
    vec3 view = normalize(cameraPosition - vWorld);
    vec3 p = normalize(vLocal) * 2.2 + uSeed;

    float turbulence = fbm(p + vec3(uTime * 0.01, 0.0, 0.0));
    float bands = 0.5 + 0.5 * sin(vLocal.y * 9.0 + turbulence * 5.0);
    float surface = mix(turbulence, bands, 0.55);
    vec3 albedo = mix(uDeep, uColor, smoothstep(0.25, 0.85, surface));

    float light = dot(n, uSun);
    float day = smoothstep(-0.12, 0.45, light);
    float fresnel = pow(1.0 - max(dot(n, view), 0.0), 3.0);
    vec3 atmosphere = uAtmosphere * fresnel * (0.25 + 0.75 * smoothstep(-0.35, 0.55, light)) * uGlow;

    vec3 color = albedo * (0.03 + day * 1.05) + atmosphere;
    gl_FragColor = vec4(color, 1.0);
  }
`;

const haloVertex = /* glsl */ `
  varying vec3 vViewNormal;

  void main() {
    vViewNormal = normalize(normalMatrix * normal);
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const haloFragment = /* glsl */ `
  uniform vec3 uAtmosphere;
  uniform float uGlow;
  varying vec3 vViewNormal;

  void main() {
    float intensity = pow(max(0.68 - dot(vViewNormal, vec3(0.0, 0.0, 1.0)), 0.0), 3.0);
    gl_FragColor = vec4(uAtmosphere * intensity * uGlow, intensity);
  }
`;

export interface PlanetLook {
  deep: string;
  color: string;
  atmosphere: string;
}

/** A lit planet surface with day/night terminator, banded noise and an atmosphere rim. */
export function createPlanetSurface(look: PlanetLook, seed: number): ShaderMaterial {
  return new ShaderMaterial({
    vertexShader: surfaceVertex,
    fragmentShader: surfaceFragment,
    uniforms: {
      uSun: { value: SUN },
      uDeep: { value: new Color(look.deep) },
      uColor: { value: new Color(look.color) },
      uAtmosphere: { value: new Color(look.atmosphere).multiplyScalar(1.6) },
      uSeed: { value: seed },
      uGlow: { value: 1 },
      uTime: { value: 0 },
    },
  });
}

/** The soft glow of atmosphere around a planet, drawn on a slightly larger back-facing shell. */
export function createPlanetHalo(look: PlanetLook): ShaderMaterial {
  return new ShaderMaterial({
    vertexShader: haloVertex,
    fragmentShader: haloFragment,
    uniforms: {
      uAtmosphere: { value: new Color(look.atmosphere).multiplyScalar(1.4) },
      uGlow: { value: 1 },
    },
    side: BackSide,
    transparent: true,
    depthWrite: false,
    blending: AdditiveBlending,
  });
}
