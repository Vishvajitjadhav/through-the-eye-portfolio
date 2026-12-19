import { useRef } from 'react';
import { sceneTrigger } from '@/features/story/sceneTrigger';
import { SCENES } from '@/features/story/storyboard';
import { gsap, useGSAP } from '@/lib/gsap';
import styles from './Space.module.css';

/** "The journey begins", spreading out as the camera warps away from the eye. */
export function WarpTitle() {
  const titleRef = useRef<HTMLParagraphElement>(null);

  useGSAP(() => {
    gsap.matchMedia().add('(prefers-reduced-motion: no-preference)', () => {
      gsap
        .timeline({ defaults: { ease: 'none' }, scrollTrigger: sceneTrigger(SCENES.warp) })
        .fromTo(
          titleRef.current,
          { autoAlpha: 0, letterSpacing: '0.2em' },
          { autoAlpha: 1, letterSpacing: '0.7em', duration: 0.5 },
        )
        .to(titleRef.current, { autoAlpha: 0, letterSpacing: '0.9em', duration: 0.5 });
    });
  });

  return (
    <p ref={titleRef} className={styles.warpTitle} aria-hidden="true">
      The journey begins
    </p>
  );
}
