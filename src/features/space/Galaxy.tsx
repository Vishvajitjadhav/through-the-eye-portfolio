import { useFrame } from '@react-three/fiber';
import { useMemo, useRef } from 'react';
import { BackSide, ShaderMaterial, Vector3, type Mesh } from 'three';

const vertexShader = /* glsl */ `
  varying vec3 vDirection;

  void main() {
    vDirection = normalize(position);
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const fragmentShader = /* glsl */ `
  uniform vec3 uBandNormal;
  varying vec3 vDirection;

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
      p *= 2.03;
      amplitude *= 0.5;
    }
    return value;
  }

  void main() {
    vec3 d = normalize(vDirection);
    float offBand = dot(d, uBandNormal);
    float band = exp(-pow(offBand / 0.26, 2.0));
    float core = exp(-pow(offBand / 0.07, 2.0));

    float clouds = fbm(d * 4.0);
    float lanes = smoothstep(0.42, 0.7, fbm(d * 9.0 + 3.1));
    float glow = band * (0.35 + clouds) * (1.0 - lanes * 0.85) + core * 0.35 * (1.0 - lanes);

    // Milky Way: cool blue dust at the edges, warm starlight in the dense core
    vec3 dust = vec3(0.16, 0.26, 0.55);
    vec3 starlight = vec3(0.95, 0.88, 0.76);
    vec3 color = mix(dust, starlight, clamp(clouds * 0.6 + core * 0.6, 0.0, 1.0)) * glow * 0.3;

    float sparkle = step(0.9985, hash(floor(d * 900.0))) * (0.4 + band * 1.6);
    gl_FragColor = vec4(color + vec3(sparkle * 0.9), 1.0);
  }
`;

/** The Milky Way: a galactic band with dust lanes and a warm core, on a sky dome that travels with the camera. */
export function Galaxy() {
  const dome = useRef<Mesh>(null);
  const material = useMemo(
    () =>
      new ShaderMaterial({
        vertexShader,
        fragmentShader,
        uniforms: { uBandNormal: { value: new Vector3(0.35, 0.85, 0.4).normalize() } },
        side: BackSide,
        depthWrite: false,
      }),
    [],
  );

  useFrame(({ camera }) => dome.current?.position.copy(camera.position));

  return (
    <mesh ref={dome} material={material} renderOrder={-1} frustumCulled={false}>
      <sphereGeometry args={[1200, 64, 32]} />
    </mesh>
  );
}
