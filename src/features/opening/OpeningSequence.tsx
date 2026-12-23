import { useRef, useState } from 'react';
import { useStory } from '@/features/story/StoryContext';
import { usePrefersReducedMotion } from '@/hooks/usePrefersReducedMotion';
import { gsap, useGSAP } from '@/lib/gsap';
import styles from './OpeningSequence.module.css';

const SKIP_EVENTS = ['pointerdown', 'wheel', 'keydown', 'touchstart'] as const;

/** Film-style title sequence on first load of the film (not on a project deep link). Any input completes it instantly. */
export function OpeningSequence() {
  const { setScrollLocked } = useStory();
  const reducedMotion = usePrefersReducedMotion();
  const [finished, setFinished] = useState(false);
  const [deepLink] = useState(() => window.location.pathname !== '/');
  const skipped = reducedMotion || deepLink;
  const topRef = useRef<HTMLDivElement>(null);
  const bottomRef = useRef<HTMLDivElement>(null);
  const slitRef = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      if (skipped) return;
      setScrollLocked(true);

      const timeline = gsap
        .timeline({
          defaults: { ease: 'expo.out' },
          onComplete: () => {
            setScrollLocked(false);
            setFinished(true);
          },
        })
        .fromTo(slitRef.current, { scaleX: 0 }, { scaleX: 1, duration: 1.1, ease: 'power3.inOut' })
        .to(topRef.current, { yPercent: -100, duration: 1.7, ease: 'expo.inOut' })
        .to(bottomRef.current, { yPercent: 100, duration: 1.7, ease: 'expo.inOut' }, '<')
        .to(slitRef.current, { opacity: 0, duration: 0.6 }, '<0.35')
        .from(
          '[data-anim="portrait-reveal"]',
          { clipPath: 'inset(100% 0 0 0)', scale: 1.25, duration: 1.8, ease: 'expo.inOut' },
          '<0.2',
        )
        .from('[data-anim="hero-ambient"]', { opacity: 0, scale: 0.7, duration: 2.2 }, '<0.4')
        .from('[data-anim="name-line"]', { yPercent: 115, duration: 1.4, stagger: 0.12 }, '<0.1')
        .from('[data-anim="hero-label"]', { opacity: 0, y: 12, duration: 1 }, '<0.3')
        .from(
          '[data-anim="hero-detail"]',
          { opacity: 0, y: 16, duration: 1.2, stagger: 0.12 },
          '<0.5',
        )
        // Cleared afterwards so the stylesheet decides again (the bars hide on the light landing).
        .from('[data-anim="chrome"]', { opacity: 0, duration: 1.2, clearProps: 'opacity' }, '<');

      const skip = () => timeline.progress(1);
      SKIP_EVENTS.forEach((type) => window.addEventListener(type, skip, { passive: true }));
      return () => {
        SKIP_EVENTS.forEach((type) => window.removeEventListener(type, skip));
        setScrollLocked(false);
      };
    },
    { dependencies: [skipped] },
  );

  if (skipped || finished) return null;

  return (
    <div className={styles.opening} aria-hidden="true">
      <div ref={topRef} className={`${styles.curtain} ${styles.top}`} />
      <div ref={bottomRef} className={`${styles.curtain} ${styles.bottom}`} />
      <div ref={slitRef} className={styles.slit} />
    </div>
  );
}
