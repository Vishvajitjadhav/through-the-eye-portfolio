import { useEffect } from 'react';
import { useStory } from '@/features/story/StoryContext';
import { usePrefersReducedMotion } from '@/hooks/usePrefersReducedMotion';
import { nextStop, STOPS, travelSeconds } from './stops';

/** A pause this long between wheel events means a new gesture, not trackpad momentum. */
const GESTURE_GAP = 220;
/** After arriving, a scroll that keeps going this long is a deliberate next step. */
const KEEP_GOING_AFTER = 900;
/** Swipe distance that counts as a step on touch screens. */
const SWIPE = 40;

const easeInOutCubic = (t: number) => (t < 0.5 ? 4 * t ** 3 : 1 - (-2 * t + 2) ** 3 / 2);

const DOWN_KEYS = new Set(['ArrowDown', 'PageDown', ' ']);
const UP_KEYS = new Set(['ArrowUp', 'PageUp']);

function isTyping(target: EventTarget | null): boolean {
  return target instanceof HTMLElement && !!target.closest('input, textarea, select, button, a');
}

/**
 * Guided scrolling. Each wheel flick, swipe or key press glides to the next stop (a chapter, or
 * a role in Experience) at a calm pace, and input is ignored until it arrives. However fast you
 * scroll, nothing is skipped and nothing is left half-shown. With reduced motion, the page
 * scrolls normally.
 */
export function useGuidedScroll() {
  const { store, scrollToProgress, isAutoScrolling, isScrollLocked } = useStory();
  const reducedMotion = usePrefersReducedMotion();

  useEffect(() => {
    if (reducedMotion) return;
    let lastWheel = 0;
    let arrivedAt = 0;
    let touchStartY: number | null = null;

    const inFilm = () => window.location.pathname === '/';
    const busy = () => isAutoScrolling() || isScrollLocked();

    const go = (target: number | null) => {
      if (target === null) return;
      const from = store.getProgress();
      scrollToProgress(target, {
        duration: travelSeconds(from, target),
        easing: easeInOutCubic,
        lock: true,
        onComplete: () => (arrivedAt = performance.now()),
      });
    };
    const step = (direction: 1 | -1) => go(nextStop(store.getProgress(), direction));

    const onWheel = (event: WheelEvent) => {
      if (!inFilm() || event.ctrlKey) return;
      event.preventDefault();
      event.stopImmediatePropagation();
      const now = performance.now();
      const newGesture = now - lastWheel > GESTURE_GAP;
      lastWheel = now;
      if (busy() || Math.abs(event.deltaY) < 2) return;
      if (!newGesture && now - arrivedAt < KEEP_GOING_AFTER) return;
      step(event.deltaY > 0 ? 1 : -1);
    };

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
      else step(down ? 1 : -1);
    };

    const onTouchStart = (event: TouchEvent) => {
      touchStartY = event.touches[0]?.clientY ?? null;
    };
    const onTouchMove = (event: TouchEvent) => {
      if (inFilm()) event.preventDefault();
    };
    const onTouchEnd = (event: TouchEvent) => {
      const endY = event.changedTouches[0]?.clientY;
      if (!inFilm() || touchStartY === null || endY === undefined) return;
      const distance = touchStartY - endY;
      touchStartY = null;
      if (busy() || Math.abs(distance) < SWIPE) return;
      step(distance > 0 ? 1 : -1);
    };

    // Capture phase on window, so these run before the smooth-scroll library sees the input.
    const options = { capture: true, passive: false } as const;
    window.addEventListener('wheel', onWheel, options);
    window.addEventListener('keydown', onKey, options);
    window.addEventListener('touchstart', onTouchStart, options);
    window.addEventListener('touchmove', onTouchMove, options);
    window.addEventListener('touchend', onTouchEnd, options);
    return () => {
      window.removeEventListener('wheel', onWheel, options);
      window.removeEventListener('keydown', onKey, options);
      window.removeEventListener('touchstart', onTouchStart, options);
      window.removeEventListener('touchmove', onTouchMove, options);
      window.removeEventListener('touchend', onTouchEnd, options);
    };
  }, [store, scrollToProgress, isAutoScrolling, isScrollLocked, reducedMotion]);
}
