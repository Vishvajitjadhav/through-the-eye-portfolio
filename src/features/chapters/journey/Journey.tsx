import { useRef } from 'react';
import { ChapterHeading } from '@/components/ChapterHeading';
import { experience } from '@/content/experience';
import { useStoryValue } from '@/features/story/StoryContext';
import { SCENES } from '@/features/story/storyboard';
import { useGSAP } from '@/lib/gsap';
import type { YearMonth } from '@/types/content';
import chapter from '../Chapter.module.css';
import { revealChapter } from '../chapterReveal';
import styles from './Journey.module.css';
import { JOURNEY_SHOWN, stationAt } from './stations';

const MONTH = new Intl.DateTimeFormat('en', { month: 'short', year: 'numeric' });
const SHORT_MONTH = new Intl.DateTimeFormat('en', { month: 'short', year: '2-digit' });

function formatMonth(value: YearMonth | null): string {
  return value ? MONTH.format(new Date(`${value}-01`)) : 'Present';
}

/** Chapter III: the camera flies through one ring per role while that role's story is told. */
export function Journey() {
  const rootRef = useRef<HTMLElement>(null);
  const active = useStoryValue(stationAt);
  const job = experience[active]!;

  useGSAP(() => {
    revealChapter(rootRef.current!, SCENES.journey, {
      enterAt: JOURNEY_SHOWN[0] - 0.13,
      exitAt: JOURNEY_SHOWN[1],
    });
  });

  return (
    <section ref={rootRef} className={chapter.chapter} aria-labelledby="journey-title">
      <div data-reveal>
        <ChapterHeading
          id="journey-title"
          label="03"
          title="Experience"
          lead="From a first API to production AI."
        />
      </div>

      <ol className={styles.timeline} data-reveal>
        {experience.map((role, i) => (
          <li key={role.id} aria-current={i === active ? 'step' : undefined}>
            {SHORT_MONTH.format(new Date(`${role.start}-01`))}
          </li>
        ))}
      </ol>

      <article className={styles.card} data-reveal aria-live="polite">
        <div key={job.id} className={styles.arrive}>
          <p className={styles.dates}>
            {formatMonth(job.start)} to {formatMonth(job.end)} · {job.location}
          </p>
          <h3 className={styles.role}>{job.role}</h3>
          <p className={styles.company}>{job.company}</p>
          <ul className={styles.outcomes}>
            {job.outcomes.map((outcome) => (
              <li key={outcome}>{outcome}</li>
            ))}
          </ul>
          <ul className={chapter.tags}>
            {job.stack.map((tool) => (
              <li key={tool}>{tool}</li>
            ))}
          </ul>
        </div>
      </article>
    </section>
  );
}
