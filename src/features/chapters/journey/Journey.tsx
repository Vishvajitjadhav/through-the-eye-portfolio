import { useRef } from 'react';
import { ChapterHeading } from '@/components/ChapterHeading';
import { experience } from '@/content/experience';
import { useStory, useStoryValue } from '@/features/story/StoryContext';
import { SCENES } from '@/features/story/storyboard';
import { useGSAP } from '@/lib/gsap';
import type { YearMonth } from '@/types/content';
import chapter from '../Chapter.module.css';
import { revealChapter } from '../chapterReveal';
import styles from './Journey.module.css';
import { JOURNEY_SHOWN, stationAt, stationProgress } from './stations';
import { currentMonth, formatDuration, layoutTimeline } from './timeline';

const MONTH = new Intl.DateTimeFormat('en', { month: 'short', year: 'numeric' });

function formatMonth(value: YearMonth | null): string {
  return value ? MONTH.format(new Date(`${value}-01`)) : 'Present';
}

const NOW = currentMonth();
const { spans, years } = layoutTimeline(experience, NOW);
const newestFirst = experience.map((role, i) => ({ role, i })).reverse();

/**
 * Experience: a timeline of every role from the first internship to now, sized by how long each
 * lasted, with the current role highlighted. The list picks a role; the panel tells its story.
 * Scrolling walks through the roles in order while the camera flies through one ring per role.
 */
export function Journey() {
  const { scrollToProgress } = useStory();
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
    <section
      ref={rootRef}
      className={`${chapter.chapter} ${styles.journey}`}
      aria-labelledby="journey-title"
    >
      <div data-reveal>
        <ChapterHeading
          id="journey-title"
          label="03"
          title="Experience"
          lead="From a first API to production AI."
        />
      </div>

      <div className={styles.line} data-reveal aria-hidden="true">
        <div className={styles.axis} />
        {years.map(({ year, at }) => (
          <span key={year} className={styles.year} style={{ left: `${at * 100}%` }}>
            {year}
          </span>
        ))}
        <span className={styles.now}>Now</span>
        {experience.map((role, i) => (
          <span
            key={role.id}
            className={styles.span}
            data-active={i === active || undefined}
            data-current={!role.end || undefined}
            style={{
              left: `${spans[i]!.from * 100}%`,
              width: `${(spans[i]!.to - spans[i]!.from) * 100}%`,
            }}
          >
            <span className={styles.spanLabel}>{role.company.split(' ')[0]}</span>
          </span>
        ))}
      </div>

      <div className={styles.body}>
        <ol className={styles.roles} data-reveal>
          {/* Newest first, so the current role always leads the list. */}
          {newestFirst.map(({ role, i }) => (
            <li key={role.id}>
              <button
                type="button"
                className={styles.role}
                aria-current={i === active ? 'step' : undefined}
                data-cursor="View"
                onClick={() => scrollToProgress(stationProgress(i), { duration: 1.2 })}
              >
                <span className={styles.roleDates}>
                  {formatMonth(role.start)} – {formatMonth(role.end)}
                  <span className={styles.duration}> · {formatDuration(spans[i]!.months)}</span>
                </span>
                <span className={styles.roleTitle}>
                  {role.role}
                  {!role.end && <span className={styles.badge}>Current</span>}
                </span>
                <span className={styles.roleCompany}>{role.company}</span>
              </button>
            </li>
          ))}
        </ol>

        <article className={styles.detail} data-reveal aria-live="polite">
          <div key={job.id} className={styles.arrive}>
            <p className={styles.dates}>
              {formatMonth(job.start)} – {formatMonth(job.end)} · {job.location}
            </p>
            <h3 className={styles.title}>{job.role}</h3>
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
      </div>
    </section>
  );
}
