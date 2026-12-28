import { useCallback, useEffect, useRef, useState } from 'react';
import type { CSSProperties, PointerEvent as ReactPointerEvent } from 'react';
import { Link } from 'react-router';
import { usePrefersReducedMotion } from '@/hooks/usePrefersReducedMotion';
import type { Project } from '@/types/content';
import styles from './ProjectGallery.module.css';

/** How long each screenshot stays before the next one slides in. */
const SLIDE_MS = 4800;
/** A horizontal drag longer than this (px) changes slide. */
const SWIPE_PX = 50;

/**
 * The project's screenshots as a slideshow: each one slides in from the right on its own,
 * with a progress bar per slide. Hovering, focusing or scrolling it away pauses it; arrows,
 * the bars and a swipe move it by hand. An emblem stands in when there are no images.
 */
export function ProjectGallery({ project }: { project: Project }) {
  const reducedMotion = usePrefersReducedMotion();
  const [active, setActive] = useState(0);
  const [hovered, setHovered] = useState(false);
  const [visible, setVisible] = useState(true);
  const rootRef = useRef<HTMLDivElement>(null);
  const dragStart = useRef<number | null>(null);
  const count = project.images.length;
  const image = project.images[active];

  const go = useCallback((index: number) => setActive((index + count) % count), [count]);
  const paused = hovered || !visible || reducedMotion || count < 2;

  useEffect(() => {
    if (paused) return;
    const timer = setTimeout(() => go(active + 1), SLIDE_MS);
    return () => clearTimeout(timer);
  }, [active, paused, go]);

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    const observer = new IntersectionObserver(([entry]) => setVisible(!!entry?.isIntersecting), {
      threshold: 0.35,
    });
    observer.observe(root);
    const onVisibility = () => setVisible(document.visibilityState === 'visible');
    document.addEventListener('visibilitychange', onVisibility);
    return () => {
      observer.disconnect();
      document.removeEventListener('visibilitychange', onVisibility);
    };
  }, []);

  if (!image) {
    return (
      <div className={styles.emblem} aria-hidden="true">
        <span>
          {project.name
            .split(' ')
            .map((word) => word[0])
            .join('')
            .slice(0, 3)}
        </span>
      </div>
    );
  }

  const onPointerDown = (event: ReactPointerEvent) => {
    dragStart.current = event.clientX;
  };
  const onPointerUp = (event: ReactPointerEvent) => {
    if (dragStart.current === null) return;
    const delta = event.clientX - dragStart.current;
    dragStart.current = null;
    if (Math.abs(delta) > SWIPE_PX) go(active + (delta < 0 ? 1 : -1));
  };

  return (
    <div
      ref={rootRef}
      className={styles.gallery}
      role="region"
      aria-roledescription="carousel"
      aria-label={`${project.name} screenshots`}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      onFocus={() => setHovered(true)}
      onBlur={() => setHovered(false)}
      onKeyDown={(event) => {
        if (event.key === 'ArrowRight') go(active + 1);
        if (event.key === 'ArrowLeft') go(active - 1);
      }}
    >
      <div
        className={styles.frame}
        onPointerDown={onPointerDown}
        onPointerUp={onPointerUp}
        onPointerCancel={() => (dragStart.current = null)}
      >
        <div
          className={styles.track}
          style={{ transform: `translateX(-${active * 100}%)` }}
          data-instant={reducedMotion || undefined}
        >
          {project.images.map((slide, i) => (
            <figure
              key={slide.src}
              className={styles.slide}
              aria-roledescription="slide"
              aria-label={`${i + 1} of ${count}`}
              aria-hidden={i !== active}
            >
              <img
                src={slide.src}
                alt={slide.alt}
                draggable={false}
                loading={i === 0 ? 'eager' : 'lazy'}
              />
              {slide.illustration && (
                <figcaption className={styles.badge}>Concept illustration</figcaption>
              )}
            </figure>
          ))}
        </div>

        {count > 1 && (
          <>
            <button
              type="button"
              className={`${styles.arrow} ${styles.prev}`}
              aria-label="Previous screenshot"
              data-cursor="Prev"
              onClick={() => go(active - 1)}
            >
              ←
            </button>
            <button
              type="button"
              className={`${styles.arrow} ${styles.next}`}
              aria-label="Next screenshot"
              data-cursor="Next"
              onClick={() => go(active + 1)}
            >
              →
            </button>
          </>
        )}
      </div>

      <div className={styles.caption} aria-live="polite">
        {count > 1 && (
          <span className={styles.counter}>
            {String(active + 1).padStart(2, '0')} / {String(count).padStart(2, '0')}
          </span>
        )}
        <span>{image.alt}</span>
      </div>

      {count > 1 && (
        <div className={styles.bars}>
          {project.images.map((slide, i) => (
            <button
              key={slide.src}
              type="button"
              className={styles.bar}
              aria-label={`Show ${slide.alt}`}
              aria-current={i === active}
              data-cursor="View"
              onClick={() => go(i)}
            >
              <span
                className={styles.fill}
                data-state={i < active ? 'done' : i === active ? 'active' : 'todo'}
                data-paused={paused || undefined}
                style={{ '--slide-ms': `${SLIDE_MS}ms` } as CSSProperties}
                key={i === active ? `on-${active}` : 'off'}
              />
            </button>
          ))}
        </div>
      )}

      {project.privacyNote && (
        <p className={styles.privacy}>
          <span className={styles.privacyMark} aria-hidden="true">
            ◐
          </span>
          {project.privacyNote}{' '}
          <Link to="/privacy" data-cursor="Read">
            Privacy &amp; confidentiality
          </Link>
        </p>
      )}
    </div>
  );
}
