import { useState } from 'react';
import { Link } from 'react-router';
import type { Project } from '@/types/content';
import styles from './ProjectGallery.module.css';

/** The project's images in a soft round frame, switched with circular thumbnails; an emblem when there are none. */
export function ProjectGallery({ project }: { project: Project }) {
  const [active, setActive] = useState(0);
  const image = project.images[active];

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

  return (
    <div className={styles.gallery}>
      <figure className={styles.frame}>
        <img src={image.src} alt={image.alt} />
        {image.illustration && (
          <figcaption className={styles.badge}>Concept illustration</figcaption>
        )}
      </figure>
      {project.images.length > 1 && (
        <div className={styles.thumbs}>
          {project.images.map((thumb, i) => (
            <button
              key={thumb.src}
              type="button"
              className={styles.thumb}
              aria-label={`Show ${thumb.alt}`}
              aria-pressed={i === active}
              data-cursor="View"
              onClick={() => setActive(i)}
            >
              <img src={thumb.src} alt="" />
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
