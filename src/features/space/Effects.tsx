import { useFrame } from '@react-three/fiber';
import {
  Bloom,
  ChromaticAberration,
  EffectComposer,
  ToneMapping,
  Vignette,
} from '@react-three/postprocessing';
import { ToneMappingMode, type ChromaticAberrationEffect } from 'postprocessing';
import { useMemo, useRef } from 'react';
import { Vector2 } from 'three';
import type { SpaceFrameRef } from './spaceFrame';

const BASE_ABERRATION = 0.0004;

/**
 * Bloom for the bright parts, a lens fringe that grows with cursor energy and warp, a vignette and
 * ACES tone mapping. Everything after the bloom runs in one merged pass, so the vignette is free
 * here, unlike a separate full-screen layer on the page.
 */
export function Effects({ frameRef }: { frameRef: SpaceFrameRef }) {
  const aberration = useRef<ChromaticAberrationEffect>(null);
  const offset = useMemo(() => new Vector2(BASE_ABERRATION, BASE_ABERRATION), []);

  useFrame(() => {
    const { energy, warp } = frameRef.current;
    const amount = BASE_ABERRATION + energy * 0.001 + warp * 0.0015;
    aberration.current?.offset.set(amount, amount * 0.6);
  });

  return (
    <EffectComposer multisampling={0}>
      <Bloom
        mipmapBlur
        levels={5}
        intensity={0.9}
        luminanceThreshold={0.85}
        luminanceSmoothing={0.1}
        radius={0.7}
      />
      <ChromaticAberration
        ref={aberration}
        offset={offset}
        radialModulation
        modulationOffset={0.35}
      />
      <Vignette offset={0.3} darkness={0.65} />
      <ToneMapping mode={ToneMappingMode.ACES_FILMIC} />
    </EffectComposer>
  );
}
