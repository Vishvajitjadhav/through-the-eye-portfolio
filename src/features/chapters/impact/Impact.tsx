import { useRef } from 'react';
import { ChapterHeading } from '@/components/ChapterHeading';
import { achievements } from '@/content/achievements';
import { impactStats } from '@/content/impact';
import { sceneTrigger } from '@/features/story/sceneTrigger';
import { SCENES } from '@/features/story/storyboard';
import { gsap, useGSAP } from '@/lib/gsap';
import chapter from '../Chapter.module.css';
import { revealChapter } from '../chapterReveal';
import styles from './Impact.module.css';

/** Chapter V: numbers count up as a red nebula blooms; leadership and certification beneath. */
export function Impact() {
  const rootRef = useRef<HTMLElement>(null);
  const valueRefs = useRef<(HTMLSpanElement | null)[]>([]);

  useGSAP(() => {
    revealChapter(rootRef.current!, SCENES.impact);

    const counters = gsap.timeline({
      defaults: { ease: 'power2.out' },
      scrollTrigger: sceneTrigger(SCENES.impact),
    });
    impactStats.forEach(({ value, decimals = 0 }, i) => {
      const counter = { value: 0 };
      const element = valueRefs.current[i];
      counters.fromTo(
        counter,
        { value: 0 },
        {
          value,
          duration: 0.25,
          onUpdate: () => {
            if (element) element.textContent = counter.value.toFixed(decimals);
          },
        },
        0.1 + i * 0.05,
      );
    });
    counters.set({}, {}, 1);
  });

  return (
    <section ref={rootRef} className={chapter.chapter} aria-labelledby="impact-title">
      <div data-reveal>
        <ChapterHeading id="impact-title" label="05" title="Impact" lead="Proof, not promises." />
      </div>

      <dl className={styles.stats}>
        {impactStats.map(({ value, decimals = 0, label }, i) => (
          <div key={label} className={styles.stat} data-reveal>
            <dt className={styles.label}>{label}</dt>
            <dd className={styles.value}>
              <span ref={(node) => void (valueRefs.current[i] = node)}>
                {value.toFixed(decimals)}
              </span>
            </dd>
          </div>
        ))}
      </dl>

      <ul className={styles.achievements}>
        {achievements
          .filter(({ kind }) => kind !== 'milestone')
          .map(({ kind, title, detail }) => (
            <li key={title} data-reveal>
              <span className={styles.kind}>{kind}</span>
              {title}
              {detail && <span className={styles.detail}> · {detail}</span>}
            </li>
          ))}
      </ul>
    </section>
  );
}
