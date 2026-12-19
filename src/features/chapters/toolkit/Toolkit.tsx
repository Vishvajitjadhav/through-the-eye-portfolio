import { useRef } from 'react';
import { ChapterHeading } from '@/components/ChapterHeading';
import { skillGroups } from '@/content/skills';
import { SCENES } from '@/features/story/storyboard';
import { useGSAP } from '@/lib/gsap';
import chapter from '../Chapter.module.css';
import { revealChapter } from '../chapterReveal';
import styles from './Toolkit.module.css';
import { toolkitBridge } from './toolkitBridge';

const HEADLINE_SKILLS = 5;

/** Chapter II: skills by discipline. Pointing at a discipline lights its orb cluster in space. */
export function Toolkit() {
  const rootRef = useRef<HTMLElement>(null);

  useGSAP(() => {
    revealChapter(rootRef.current!, SCENES.toolkit);
  });

  return (
    <>
      <section
        ref={rootRef}
        className={`${chapter.chapter} ${styles.toolkit}`}
        aria-labelledby="toolkit-title"
      >
        <div data-reveal>
          <ChapterHeading
            id="toolkit-title"
            label="02"
            title="Skills"
            lead="Seven disciplines. One craft."
          />
        </div>
        <dl className={styles.groups}>
          {skillGroups.map((group) => (
            <div
              key={group.id}
              className={styles.group}
              data-reveal
              data-cursor=""
              onPointerEnter={() => (toolkitBridge.focus = group.id)}
              onPointerLeave={() => (toolkitBridge.focus = null)}
            >
              <dt>{group.name}</dt>
              <dd>
                {group.skills.slice(0, HEADLINE_SKILLS).join(' · ')}
                {group.skills.length > HEADLINE_SKILLS && (
                  <span className={styles.more}> +{group.skills.length - HEADLINE_SKILLS}</span>
                )}
              </dd>
            </div>
          ))}
        </dl>
      </section>
    </>
  );
}
