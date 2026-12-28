import { motion, MotionConfig } from 'motion/react';
import { useEffect, useRef } from 'react';
import { Link, useNavigate } from 'react-router';
import { projects } from '@/content/projects';
import { useStory } from '@/features/story/StoryContext';
import { SCENES } from '@/features/story/storyboard';
import type { Project } from '@/types/content';
import { ArchitectureRings } from './ArchitectureRings';
import { ProjectGallery } from './ProjectGallery';
import { RoleMap } from './RoleMap';
import styles from './ProjectOverlay.module.css';

const EASE_IN_OUT = [0.65, 0, 0.35, 1] as const;
const SPLIT_AT = 0.45;

const half = (direction: -1 | 1) => ({
  initial: { x: 0, opacity: 0, scale: 0.85 },
  animate: {
    x: [0, 0, `${direction * 60}vw`],
    opacity: [0, 1, 0],
    scale: [0.85, 1, 1],
    transition: { duration: 1.1, times: [0, SPLIT_AT, 1], ease: EASE_IN_OUT },
  },
  exit: { x: 0, opacity: 1, scale: 1, transition: { duration: 0.45, ease: EASE_IN_OUT } },
});

/**
 * A project opened from its world: a circle closes over the film, splits into two semicircles
 * like a watch case, and the project's story and architecture are revealed beneath.
 */
export function ProjectOverlay({ project }: { project: Project }) {
  const navigate = useNavigate();
  const { store, setScrollLocked, scrollToProgress } = useStory();
  const scrollerRef = useRef<HTMLDivElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const index = projects.findIndex((candidate) => candidate.slug === project.slug);
  const next = projects[(index + 1) % projects.length]!;
  const close = () => navigate('/');
  let section = 0;
  const number = () => String(++section).padStart(2, '0');

  useEffect(() => {
    const opener = document.activeElement as HTMLElement | null;
    if (store.getProgress() < SCENES.creations[0]) {
      scrollToProgress(SCENES.creations[0] + 0.05, { immediate: true });
    }
    setScrollLocked(true);
    closeRef.current?.focus({ preventScroll: true });
    return () => {
      setScrollLocked(false);
      if (opener?.isConnected) opener.focus({ preventScroll: true });
    };
  }, [store, setScrollLocked, scrollToProgress]);

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => event.key === 'Escape' && navigate('/');
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [navigate]);

  useEffect(() => {
    scrollerRef.current?.scrollTo({ top: 0 });
  }, [project.slug]);

  // Each project page gets its own title and description, for the browser tab and search results.
  useEffect(() => {
    const description = document.querySelector<HTMLMetaElement>('meta[name="description"]');
    const previous = { title: document.title, description: description?.content };
    document.title = `${project.name} · Vishvajit Jadhav`;
    description?.setAttribute('content', project.tagline);
    return () => {
      document.title = previous.title;
      if (previous.description) description?.setAttribute('content', previous.description);
    };
  }, [project.name, project.tagline]);

  return (
    <MotionConfig reducedMotion="user">
      <motion.div
        className={styles.overlay}
        role="dialog"
        aria-modal="true"
        aria-labelledby="project-title"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1, transition: { duration: 0.3 } }}
        exit={{ opacity: 0, transition: { delay: 0.4, duration: 0.3 } }}
      >
        <div className={styles.lid} aria-hidden="true">
          <motion.div className={`${styles.half} ${styles.left}`} {...half(-1)} />
          <motion.div className={`${styles.half} ${styles.right}`} {...half(1)} />
          <motion.p
            className={styles.lidTitle}
            initial={{ opacity: 0 }}
            animate={{ opacity: [0, 1, 0], transition: { duration: 0.9, times: [0, 0.4, 0.7] } }}
            exit={{ opacity: 0 }}
          >
            {project.name}
          </motion.p>
        </div>

        <motion.div
          ref={scrollerRef}
          className={styles.scroller}
          data-lenis-prevent
          initial={{ opacity: 0, y: 40 }}
          animate={{
            opacity: 1,
            y: 0,
            transition: { delay: 0.55, duration: 0.8, ease: [0.16, 1, 0.3, 1] },
          }}
          exit={{ opacity: 0, y: 20, transition: { duration: 0.25 } }}
        >
          <button
            ref={closeRef}
            type="button"
            className={styles.close}
            aria-label="Close project and return to the journey"
            data-cursor="Close"
            onClick={close}
          >
            <span aria-hidden="true">×</span>
          </button>

          <article className={styles.article}>
            <header className={styles.hero}>
              {project.work ? (
                <p className={styles.workBadge}>
                  <span className={styles.liveDot} aria-hidden="true" />
                  Real project · {project.work.company}
                </p>
              ) : (
                <p className={styles.label}>Creation · {project.date.slice(0, 4)}</p>
              )}
              <h2 id="project-title" className={styles.title}>
                {project.name}
              </h2>
              <p className={styles.tagline}>{project.tagline}</p>
              {project.links.length > 0 && (
                <div className={styles.links}>
                  {project.links.map((link) => (
                    <a
                      key={link.href}
                      href={link.href}
                      target="_blank"
                      rel="noreferrer"
                      className={styles.pill}
                      data-cursor="Visit"
                    >
                      {link.label} ↗
                    </a>
                  ))}
                </div>
              )}
              <ul className={styles.stack} aria-label="Tech stack">
                {project.stack.map((tool) => (
                  <li key={tool}>{tool}</li>
                ))}
              </ul>
              {project.impact.length > 0 && (
                <ul className={styles.impact} aria-label="Impact">
                  {project.impact.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
              )}
            </header>

            <ProjectGallery key={project.slug} project={project} />

            {project.role && (
              <section aria-labelledby="role-title">
                <h3 id="role-title" className={styles.heading}>
                  <span className={styles.number}>{number()}</span> My role
                </h3>
                <RoleMap role={project.role} scrollRoot={scrollerRef} />
              </section>
            )}

            <section className={styles.story} aria-label="Problem and solution">
              <div>
                <h3 className={styles.heading}>
                  <span className={styles.number}>{number()}</span> The problem
                </h3>
                <p>{project.problem}</p>
              </div>
              <div>
                <h3 className={styles.heading}>
                  <span className={styles.number}>{number()}</span> The solution
                </h3>
                <p>{project.solution}</p>
              </div>
            </section>

            <section aria-labelledby="architecture-title">
              <h3 id="architecture-title" className={styles.heading}>
                <span className={styles.number}>{number()}</span> Inside the build
              </h3>
              <ArchitectureRings layers={project.layers} scrollRoot={scrollerRef} />
            </section>

            <section className={styles.notes}>
              <div>
                <h3 className={styles.heading}>
                  <span className={styles.number}>{number()}</span> Key decisions
                </h3>
                <ul className={styles.bullets}>
                  {project.decisions.map((decision) => (
                    <li key={decision}>{decision}</li>
                  ))}
                </ul>
              </div>
              <div>
                <h3 className={styles.heading}>
                  <span className={styles.number}>{number()}</span> Challenges solved
                </h3>
                <ul className={styles.bullets}>
                  {project.challenges.map((challenge) => (
                    <li key={challenge}>{challenge}</li>
                  ))}
                </ul>
              </div>
            </section>

            <footer className={styles.footer}>
              <button type="button" className={styles.pill} data-cursor="Back" onClick={close}>
                ← Back to the journey
              </button>
              <Link to={`/projects/${next.slug}`} className={styles.next} data-cursor="Next">
                <span className={styles.nextLabel}>Next world</span>
                <span className={styles.nextName}>{next.name}</span>
                <span className={styles.nextOrb} aria-hidden="true">
                  →
                </span>
              </Link>
            </footer>
          </article>
        </motion.div>
      </motion.div>
    </MotionConfig>
  );
}
