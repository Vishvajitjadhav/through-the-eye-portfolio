import { lazy, Suspense, useState } from 'react';
import { useStory, useStoryValue } from '@/features/story/StoryContext';
import { useMediaQuery } from '@/hooks/useMediaQuery';
import { usePrefersReducedMotion } from '@/hooks/usePrefersReducedMotion';
import { PORTRAIT_QUERY } from './screen';
import { Starfield } from './Starfield';

const SpaceCanvas = lazy(() => import('./SpaceCanvas'));

/** Space starts rendering just before the pupil opens, so it never competes with the eye zoom. */
const ACTIVE_FROM = 0.115;

function supportsWebGL(): boolean {
  try {
    return !!document.createElement('canvas').getContext('webgl2');
  } catch {
    return false;
  }
}

/** The WebGL universe, or the 2D starfield when WebGL or motion is unavailable. */
export function Space() {
  const { store } = useStory();
  const reducedMotion = usePrefersReducedMotion();
  const active = useStoryValue((progress) => progress > ACTIVE_FROM);
  const [webgl] = useState(supportsWebGL);
  // Objects are laid out for the screen's shape, so turning a phone or tablet rebuilds the scene.
  const portrait = useMediaQuery(PORTRAIT_QUERY);

  if (reducedMotion || !webgl) return <Starfield />;

  return (
    <Suspense fallback={<Starfield />}>
      <SpaceCanvas key={portrait ? 'portrait' : 'landscape'} store={store} active={active} />
    </Suspense>
  );
}
