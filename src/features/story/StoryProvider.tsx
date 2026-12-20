import type Lenis from 'lenis';
import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { usePrefersReducedMotion } from '@/hooks/usePrefersReducedMotion';
import { ScrollTrigger, useGSAP } from '@/lib/gsap';
import { createSmoothScroll } from '@/lib/smoothScroll';
import { StoryContext, type StoryControls } from './StoryContext';
import { TRACK_VIEWPORTS } from './storyboard';
import { createStoryStore } from './storyStore';

/** Owns the scroll track, smooth scrolling and the film's progress. */
export function StoryProvider({ children }: { children: ReactNode }) {
  const reducedMotion = usePrefersReducedMotion();
  const [store] = useState(createStoryStore);
  const trackRef = useRef<HTMLDivElement>(null);
  const lenisRef = useRef<Lenis | null>(null);
  const lockedRef = useRef(false);
  const autoScrollingRef = useRef(false);

  useEffect(() => {
    history.scrollRestoration = 'manual';
    window.scrollTo(0, 0);
  }, []);

  useEffect(() => {
    if (reducedMotion) return;
    const { lenis, destroy } = createSmoothScroll();
    if (lockedRef.current) lenis.stop();
    lenisRef.current = lenis;
    return () => {
      lenisRef.current = null;
      destroy();
    };
  }, [reducedMotion]);

  useGSAP(() => {
    ScrollTrigger.create({
      trigger: trackRef.current,
      start: 'top top',
      end: 'bottom bottom',
      onUpdate: ({ progress }) => store.setProgress(progress),
    });
  });

  const controls = useMemo<StoryControls>(
    () => ({
      store,
      scrollToProgress: (
        progress,
        { immediate = false, duration = 3, lock = false, easing, onComplete } = {},
      ) => {
        const top = progress * ScrollTrigger.maxScroll(window);
        if (!lenisRef.current || immediate) {
          lenisRef.current?.scrollTo(top, { immediate: true, force: true });
          if (!lenisRef.current) window.scrollTo({ top });
          return;
        }
        autoScrollingRef.current = true;
        lenisRef.current.scrollTo(top, {
          duration,
          lock,
          easing,
          force: true,
          onComplete: () => {
            autoScrollingRef.current = false;
            onComplete?.();
          },
        });
      },
      isAutoScrolling: () => autoScrollingRef.current,
      isScrollLocked: () => lockedRef.current,
      setScrollLocked: (locked) => {
        lockedRef.current = locked;
        if (locked) lenisRef.current?.stop();
        else lenisRef.current?.start();
      },
    }),
    [store],
  );

  return (
    <StoryContext value={controls}>
      {children}
      <div ref={trackRef} style={{ height: `${TRACK_VIEWPORTS * 100}vh` }} aria-hidden="true" />
    </StoryContext>
  );
}
