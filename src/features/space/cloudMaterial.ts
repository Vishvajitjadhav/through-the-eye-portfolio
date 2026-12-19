import {
  AdditiveBlending,
  Color,
  DoubleSide,
  Mesh,
  OrthographicCamera,
  PlaneGeometry,
  Scene,
  ShaderMaterial,
  WebGLRenderTarget,
  type WebGLRenderer,
} from 'three';

/**
 * Nebula clouds are painted once into a texture, then drawn as a simple textured plane.
 * Running the noise for every pixel of several overlapping full-screen clouds each frame
 * was the heaviest cost in the scene on integrated GPUs.
 */
const BAKE_SIZE = 512;

const bakeVertex = /* glsl */ `
  varying vec2 vUv;

  void main() {
    vUv = uv;
    gl_Position = vec4(position.xy * 2.0, 0.0, 1.0);
  }
`;

const bakeFragment = /* glsl */ `
  uniform float uSeed;
  uniform vec3 uDeep;
  uniform vec3 uHot;
  varying vec2 vUv;

  float hash(vec2 p) {
    return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453);
  }

  float noise(vec2 p) {
    vec2 i = floor(p);
    vec2 f = fract(p);
    vec2 u = f * f * (3.0 - 2.0 * f);
    return mix(mix(hash(i), hash(i + vec2(1.0, 0.0)), u.x),
               mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x), u.y);
  }

  float fbm(vec2 p) {
    float value = 0.0;
    float amplitude = 0.5;
    for (int i = 0; i < 5; i++) {
      value += amplitude * noise(p);
      p = p * 2.03 + vec2(17.0, 9.0);
      amplitude *= 0.5;
    }
    return value;
  }

  void main() {
    vec2 centered = vUv * 2.0 - 1.0;
    float falloff = smoothstep(1.0, 0.2, length(centered));
    vec2 p = vUv * 3.0 + uSeed;
    vec2 warp = vec2(fbm(p), fbm(p + 5.2));
    float clouds = fbm(p + 2.0 * warp);
    float wisps = 1.0 - abs(fbm(vUv * 7.0 - uSeed * 1.7 + clouds * 1.8) * 2.0 - 1.0);
    float density = smoothstep(0.45, 0.95, clouds * 0.65 + wisps * 0.55) * falloff;
    vec3 color = mix(uDeep, uHot, smoothstep(0.45, 0.85, wisps));
    color = mix(color, vec3(0.75, 0.85, 1.0), smoothstep(0.85, 0.98, wisps) * 0.4);
    gl_FragColor = vec4(color * density, density);
  }
`;

const vertexShader = /* glsl */ `
  varying vec2 vUv;
  varying float vFade;

  void main() {
    vUv = uv;
    vec4 viewPosition = modelViewMatrix * vec4(position, 1.0);
    vFade = smoothstep(15.0, 120.0, -viewPosition.z);
    gl_Position = projectionMatrix * viewPosition;
  }
`;

const fragmentShader = /* glsl */ `
  uniform sampler2D uMap;
  uniform float uOpacity;
  varying vec2 vUv;
  varying float vFade;

  void main() {
    gl_FragColor = texture2D(uMap, vUv) * uOpacity * vFade;
  }
`;

const DEEP = new Color('#081a3d');
const HOT = new Color('#2a5cb0');

/** A cloud plane material. Call `bakeCloud` once with the renderer to paint its texture. */
export function createCloudMaterial(seed: number, opacity: number, hot = HOT): ShaderMaterial {
  return new ShaderMaterial({
    vertexShader,
    fragmentShader,
    uniforms: { uMap: { value: null }, uOpacity: { value: opacity } },
    userData: { seed, hot },
    transparent: true,
    depthWrite: false,
    side: DoubleSide,
    blending: AdditiveBlending,
  });
}

/** Paints a cloud's noise into its texture. The texture is freed with the material. */
export function bakeCloud(renderer: WebGLRenderer, material: ShaderMaterial) {
  if (material.uniforms.uMap!.value) return;
  const target = new WebGLRenderTarget(BAKE_SIZE, BAKE_SIZE);
  const painter = new ShaderMaterial({
    vertexShader: bakeVertex,
    fragmentShader: bakeFragment,
    uniforms: {
      uSeed: { value: material.userData.seed as number },
      uDeep: { value: DEEP },
      uHot: { value: material.userData.hot as Color },
    },
  });
  const quad = new Mesh(new PlaneGeometry(), painter);
  const scene = new Scene().add(quad);
  const previous = renderer.getRenderTarget();
  renderer.setRenderTarget(target);
  renderer.render(scene, new OrthographicCamera());
  renderer.setRenderTarget(previous);
  quad.geometry.dispose();
  painter.dispose();

  material.uniforms.uMap!.value = target.texture;
  material.addEventListener('dispose', () => target.dispose());
}
