import { useThree } from '@react-three/fiber';
import { useEffect } from 'react';
import {
  HalfFloatType,
  WebGLRenderTarget,
  type Material,
  type Object3D,
  type Texture,
} from 'three';

/** Wait until the landing has settled before warming up the GPU. */
const WARM_UP_DELAY = 2500;

/**
 * Pays every first-time GPU cost while the visitor is still on the landing page: compiles all
 * shaders, uploads all textures and draws every object once into a tiny hidden buffer, including
 * objects that stay hidden until their chapter. On Windows, Chrome finishes preparing a shader
 * only on its first real draw, so without this each object froze the scroll the first time it
 * appeared.
 */
export function Precompile() {
  const { gl, scene, camera } = useThree();

  useEffect(() => {
    let cancelled = false;

    const warmUp = async () => {
      const restore: (() => void)[] = [];
      scene.traverse((object: Object3D) => {
        if (!object.visible) {
          object.visible = true;
          restore.push(() => (object.visible = false));
        }
        if (object.frustumCulled) {
          object.frustumCulled = false;
          restore.push(() => (object.frustumCulled = true));
        }
        const material = (object as Object3D & { material?: Material & { map?: Texture } })
          .material;
        if (material?.map) gl.initTexture(material.map);
      });

      // The scene is drawn into the post-processing buffer, not the screen, so compile and draw
      // against the same kind of target to prepare the shader variants that will really be used.
      const target = new WebGLRenderTarget(4, 4, { type: HalfFloatType });
      const previous = gl.getRenderTarget();
      gl.setRenderTarget(target);
      const compiled = gl.compileAsync(scene, camera);
      gl.setRenderTarget(previous);
      await compiled;

      if (!cancelled) {
        gl.setRenderTarget(target);
        gl.render(scene, camera);
        gl.setRenderTarget(previous);
      }
      target.dispose();
      restore.forEach((undo) => undo());
    };

    const timer = setTimeout(() => void warmUp(), WARM_UP_DELAY);
    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [gl, scene, camera]);

  return null;
}
