import { useEffect } from 'react';
import { useStory } from '@/features/story/StoryContext';
import { SCENES } from '@/features/story/storyboard';
import { usePrefersReducedMotion } from '@/hooks/usePrefersReducedMotion';

/** Seconds the automatic dive into (or out of) the eye takes. */
const DIVE_SECONDS = 2.6;
/** A nudge this far into the dive is enough to start it. */
const START_AT = 0.002;

/**
 * The dive into the eye plays as one move. A small scroll down from the landing carries the
 * visitor all the way into space; a small scroll up while inside brings them back out. Nobody
 * gets left halfway inside the eye.
 */
export function useEyeAutopilot() {
  const { store, scrollToProgress, isAutoScrolling } = useStory();
  const reducedMotion = usePrefersReducedMotion();

  useEffect(() => {
    if (reducedMotion) return;
    const [, end] = SCENES.eye;
    let previous = store.getProgress();

    return store.subscribe(() => {
      const progress = store.getProgress();
      const direction = Math.sign(progress - previous);
      previous = progress;
      if (isAutoScrolling() || direction === 0) return;
      if (progress <= START_AT || progress >= end) return;

      scrollToProgress(direction > 0 ? end : 0, { duration: DIVE_SECONDS, lock: true });
    });
  }, [store, scrollToProgress, isAutoScrolling, reducedMotion]);
}
