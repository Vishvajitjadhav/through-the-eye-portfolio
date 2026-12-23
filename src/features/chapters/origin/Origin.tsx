import { useRef } from 'react';
import { ChapterHeading } from '@/components/ChapterHeading';
import { education } from '@/content/education';
import { profile } from '@/content/profile';
import { SCENES } from '@/features/story/storyboard';
import { useGSAP } from '@/lib/gsap';
import chapter from '../Chapter.module.css';
import { revealChapter } from '../chapterReveal';
import styles from './Origin.module.css';

const TEXT_ENTERS_AT = 0.3;

/** Chapter I: About, read beside the real Earth in space. */
export function Origin() {
  const rootRef = useRef<HTMLElement>(null);
  const textRef = useRef<HTMLDivElement>(null);

  useGSAP(() => revealChapter(textRef.current!, SCENES.origin, { enterAt: TEXT_ENTERS_AT }), {
    scope: rootRef,
  });

  return (
    <section ref={rootRef} className={styles.origin} aria-labelledby="origin-title">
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
