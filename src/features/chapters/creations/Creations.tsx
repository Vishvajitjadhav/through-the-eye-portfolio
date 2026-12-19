import { useRef } from 'react';
import { Link } from 'react-router';
import { ChapterHeading } from '@/components/ChapterHeading';
import { projects } from '@/content/projects';
import { SCENES } from '@/features/story/storyboard';
import { useGSAP } from '@/lib/gsap';
import chapter from '../Chapter.module.css';
import { revealChapter } from '../chapterReveal';
import styles from './Creations.module.css';
import { creationsBridge } from './creationsBridge';

const focus = (slug: string | null) => () => (creationsBridge.focus = slug);

/** Projects: each one floats in space as an app window. Pick one from the list or click its window to open it. */
export function Creations() {
  const rootRef = useRef<HTMLElement>(null);

  useGSAP(() => {
    revealChapter(rootRef.current!, SCENES.creations, { exitAt: 0.7 });
  });

  return (
    <>
      <div className={styles.markers} aria-hidden="true">
        {projects.map((project) => (
          <Link
            key={project.slug}
            to={`/projects/${project.slug}`}
            tabIndex={-1}
            className={styles.marker}
            data-cursor="Open"
            onPointerEnter={focus(project.slug)}
            onPointerLeave={focus(null)}
            ref={(node) => {
              if (node) creationsBridge.markers.set(project.slug, node);
              else creationsBridge.markers.delete(project.slug);
            }}
          >
            <span className={styles.ring} />
            <span className={styles.markerName}>{project.name}</span>
          </Link>
        ))}
      </div>

      <section ref={rootRef} className={chapter.chapter} aria-labelledby="creations-title">
        <div data-reveal>
          <ChapterHeading
            id="creations-title"
            label="04"
            title="Projects"
            lead="Six things I built. Open one to see inside."
          />
        </div>
        <ol className={styles.list}>
          {projects.map((project) => (
            <li key={project.slug} data-reveal>
              <Link
                to={`/projects/${project.slug}`}
                className={styles.project}
                data-cursor="Open"
                onPointerEnter={focus(project.slug)}
                onPointerLeave={focus(null)}
                onFocus={focus(project.slug)}
                onBlur={focus(null)}
              >
                <span className={styles.dot} aria-hidden="true" />
                <span className={styles.name}>{project.name}</span>
                <span className={styles.kind}>
                  {project.work ? project.work.company : project.date.slice(0, 4)}
                </span>
              </Link>
            </li>
          ))}
        </ol>
      </section>
    </>
  );
}
