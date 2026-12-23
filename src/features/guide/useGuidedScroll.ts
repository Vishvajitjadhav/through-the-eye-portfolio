import { useEffect } from 'react';
import { useStory } from '@/features/story/StoryContext';
import { usePrefersReducedMotion } from '@/hooks/usePrefersReducedMotion';
import { journey, nearestStop, nextStop, STOPS } from './stops';

/** How long the scroll must rest before it settles onto a nearby stop. */
const SETTLE_AFTER = 650;
/** How close (in progress) to a stop the scroll must rest for it to settle there. */
const SETTLE_RANGE = 0.018;
const SETTLE_SECONDS = 1.1;

const DOWN_KEYS = new Set(['ArrowDown', 'PageDown', ' ']);
const UP_KEYS = new Set(['ArrowUp', 'PageUp']);

function isTyping(target: EventTarget | null): boolean {
  return target instanceof HTMLElement && !!target.closest('input, textarea, select, button, a');
}

/**
 * Scrolling through the film. The wheel, trackpad and touch move the story directly: scroll a
 * little and the camera moves a little, stop and it stops, scroll back and it rewinds. When you
 * come to rest just short of (or just past) a chapter, it settles gently onto it, so text is never
 * left half-revealed. Keys glide from one stop to the next. With reduced motion, none of this runs.
 */
export function useGuidedScroll() {
  const { store, scrollToProgress, isAutoScrolling, isScrollLocked } = useStory();
  const reducedMotion = usePrefersReducedMotion();

  useEffect(() => {
    if (reducedMotion) return;
    const inFilm = () => window.location.pathname === '/';
    const busy = () => isAutoScrolling() || isScrollLocked();

    const go = (target: number | null, seconds?: number) => {
      if (target === null) return;
      const from = store.getProgress();
      const path = journey(from, target);
      scrollToProgress(target, { ...path, duration: seconds ?? path.duration, lock: true });
    };

    let settleTimer = 0;
    const unsubscribe = store.subscribe(() => {
      clearTimeout(settleTimer);
      if (busy() || !inFilm()) return;
      settleTimer = window.setTimeout(() => {
        const progress = store.getProgress();
        const stop = nearestStop(progress);
        const distance = Math.abs(stop - progress);
        if (!busy() && distance > 0.001 && distance < SETTLE_RANGE) go(stop, SETTLE_SECONDS);
      }, SETTLE_AFTER);
    });

    const onKey = (event: KeyboardEvent) => {
      if (!inFilm() || event.altKey || event.ctrlKey || event.metaKey) return;
      if (isTyping(event.target)) return;
      const down = DOWN_KEYS.has(event.key) && !(event.key === ' ' && event.shiftKey);
      const up = UP_KEYS.has(event.key) || (event.key === ' ' && event.shiftKey);
      const home = event.key === 'Home';
      const end = event.key === 'End';
      if (!down && !up && !home && !end) return;
      event.preventDefault();
      if (busy()) return;
      if (home) go(STOPS[0]!);
      else if (end) go(STOPS.at(-1)!);
      else go(nextStop(store.getProgress(), down ? 1 : -1));
    };

    // Capture phase, so keys are handled before the smooth-scroll library sees them.
    window.addEventListener('keydown', onKey, { capture: true });
    return () => {
      unsubscribe();
      clearTimeout(settleTimer);
      window.removeEventListener('keydown', onKey, { capture: true });
    };
  }, [store, scrollToProgress, isAutoScrolling, isScrollLocked, reducedMotion]);
}
