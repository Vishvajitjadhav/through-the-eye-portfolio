import { useRef } from 'react';
import { ChapterHeading } from '@/components/ChapterHeading';
import { education } from '@/content/education';
import { profile } from '@/content/profile';
import { sceneTrigger } from '@/features/story/sceneTrigger';
import { SCENES } from '@/features/story/storyboard';
import { gsap, useGSAP } from '@/lib/gsap';
import chapter from '../Chapter.module.css';
import { revealChapter } from '../chapterReveal';
import styles from './Origin.module.css';
import { Ridges } from './Ridges';

const TEXT_ENTERS_AT = 0.3;

/** Chapter I: a red planet rises, the camera lands, and you walk forward over its ridges. */
export function Origin() {
  const rootRef = useRef<HTMLElement>(null);
  const textRef = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      revealChapter(textRef.current!, SCENES.origin, { enterAt: TEXT_ENTERS_AT });

      gsap.matchMedia().add(
        {
          motion: '(prefers-reduced-motion: no-preference)',
          reduced: '(prefers-reduced-motion: reduce)',
        },
        ({ conditions }) => {
          const landing = gsap.timeline({
            defaults: { ease: 'none' },
            scrollTrigger: sceneTrigger(SCENES.origin),
          });
          if (conditions?.reduced) {
            landing
              .fromTo(`.${styles.surface}`, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.1 }, 0.2)
              .to(`.${styles.surface}`, { autoAlpha: 0, duration: 0.1 }, 0.85);
            return;
          }

          landing
            .fromTo(
              `.${styles.planet}`,
              { y: 0, scale: 1, autoAlpha: 1 },
              { y: () => -innerHeight * 0.42, duration: 0.14, ease: 'power2.out' },
              0,
            )
            .to(
              `.${styles.planet}`,
              { y: () => -innerHeight * 0.75, scale: 3, duration: 0.12, ease: 'power2.in' },
              0.14,
            )
            .to(`.${styles.planet}`, { autoAlpha: 0, duration: 0.04 }, 0.23)
            .fromTo(`.${styles.surface}`, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.08 }, 0.22)
            .fromTo(
              '[data-ridge="far"]',
              { yPercent: 35 },
              { yPercent: 0, duration: 0.14, ease: 'power2.out' },
              0.22,
            )
            .fromTo(
              '[data-ridge="mid"]',
              { yPercent: 55 },
              { yPercent: 0, duration: 0.14, ease: 'power2.out' },
              0.22,
            )
            .fromTo(
              '[data-ridge="near"]',
              { yPercent: 80 },
              { yPercent: 0, duration: 0.14, ease: 'power2.out' },
              0.22,
            )
            .fromTo('[data-ridge="far"]', { scale: 1 }, { scale: 1.05, duration: 0.38 }, 0.34)
            .fromTo('[data-ridge="mid"]', { scale: 1 }, { scale: 1.15, duration: 0.38 }, 0.34)
            .fromTo('[data-ridge="near"]', { scale: 1 }, { scale: 1.35, duration: 0.38 }, 0.34)
            .fromTo(`.${styles.sun}`, { y: 0 }, { y: -12, duration: 0.38 }, 0.34)
            .to('[data-ridge="far"]', { yPercent: 40, duration: 0.2, ease: 'power2.in' }, 0.72)
            .to('[data-ridge="mid"]', { yPercent: 60, duration: 0.2, ease: 'power2.in' }, 0.72)
            .to('[data-ridge="near"]', { yPercent: 90, duration: 0.2, ease: 'power2.in' }, 0.72)
            .to(`.${styles.surface}`, { autoAlpha: 0, duration: 0.1 }, 0.86)
            .set({}, {}, 1);
        },
      );
    },
    { scope: rootRef },
  );

  return (
    <section ref={rootRef} className={styles.origin} aria-labelledby="origin-title">
      <div className={styles.planet} aria-hidden="true" />
      <div className={styles.surface} aria-hidden="true">
        <div className={styles.sky} />
        <div className={styles.sun} />
        <Ridges />
      </div>

      <div ref={textRef} className={chapter.chapter}>
        <div data-reveal>
          <ChapterHeading id="origin-title" label="01" title="About" lead={profile.hook} />
        </div>
        <p className={chapter.body} data-reveal>
          {profile.about[0]}
        </p>
        <p className={chapter.body} data-reveal>
          {profile.about[2]}
        </p>
        <p className={chapter.meta} data-reveal>
          {education.degree} · {education.grade} · {education.start.slice(0, 4)} to{' '}
          {education.end.slice(0, 4)}
        </p>
      </div>
    </section>
  );
}
