import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router';
import { ChapterHeading } from '@/components/ChapterHeading';
import { profile } from '@/content/profile';
import chapter from '@/features/chapters/Chapter.module.css';
import { revealChapter } from '@/features/chapters/chapterReveal';
import { sceneTrigger } from '@/features/story/sceneTrigger';
import { useStory } from '@/features/story/StoryContext';
import { SCENES } from '@/features/story/storyboard';
import { usePrefersReducedMotion } from '@/hooks/usePrefersReducedMotion';
import { gsap, useGSAP } from '@/lib/gsap';
import styles from './Epilogue.module.css';

/** Share of the epilogue where space starts closing into a pupil. */
const CLOSE_AT = 0.6;
/** Share of the epilogue where the end card has fully pulled back into view. */
const END_AT = 0.9;

/**
 * The ending. Contact details rise in first; then space closes into a pupil, the reverse of
 * the opening, and the camera pulls back out to the portrait on a final card.
 */
export function Epilogue() {
  const { scrollToProgress } = useStory();
  const reducedMotion = usePrefersReducedMotion();
  const contactRef = useRef<HTMLElement>(null);
  const closeRef = useRef<HTMLDivElement>(null);
  const endRef = useRef<HTMLDivElement>(null);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!copied) return;
    const timer = setTimeout(() => setCopied(false), 2200);
    return () => clearTimeout(timer);
  }, [copied]);

  useGSAP(() => {
    revealChapter(contactRef.current!, SCENES.epilogue, { exitAt: 0.5 });

    const end = endRef.current!;
    const close = closeRef.current!;
    const timeline = gsap.timeline({
      defaults: { ease: 'none' },
      scrollTrigger: sceneTrigger(SCENES.epilogue),
    });

    if (reducedMotion) {
      timeline.fromTo(end, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.1 }, CLOSE_AT + 0.1);
      timeline.set({}, {}, 1);
      return;
    }

    const cover = () => `${Math.hypot(innerWidth, innerHeight) * 0.6}px`;
    timeline
      .fromTo(close, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.03 }, CLOSE_AT)
      .fromTo(
        close,
        { '--hole': cover },
        { '--hole': '0px', duration: END_AT - CLOSE_AT - 0.1, ease: 'power2.in' },
        CLOSE_AT,
      )
      .fromTo(
        end,
        { autoAlpha: 0, scale: 1.35 },
        { autoAlpha: 1, scale: 1, duration: 0.14, ease: 'power2.out' },
        END_AT - 0.12,
      )
      .set(close, { autoAlpha: 0 }, END_AT + 0.02)
      .set({}, {}, 1);
  }, [reducedMotion]);

  const copyEmail = async () => {
    try {
      await navigator.clipboard.writeText(profile.email);
      setCopied(true);
    } catch {
      window.location.href = `mailto:${profile.email}`;
    }
  };

  return (
    <>
      <section
        ref={contactRef}
        className={`${chapter.chapter} ${styles.contact}`}
        aria-labelledby="contact-title"
      >
        <div data-reveal>
          <ChapterHeading
            id="contact-title"
            label="06"
            title="Contact"
            lead="Let's build what's next."
          />
        </div>

        <div className={styles.emailRow} data-reveal>
          <a className={styles.email} href={`mailto:${profile.email}`} data-cursor="Write">
            {profile.email}
          </a>
          <button type="button" className={styles.copy} onClick={copyEmail} data-cursor="Copy">
            {copied ? 'Copied' : 'Copy'}
          </button>
          <span className={styles.srOnly} role="status">
            {copied ? 'Email address copied' : ''}
          </span>
        </div>

        <ul className={styles.links} data-reveal>
          {profile.links.map(({ label, href }) => (
            <li key={label}>
              <a href={href} target="_blank" rel="noreferrer" data-cursor="Open">
                {label} <span aria-hidden="true">↗</span>
              </a>
            </li>
          ))}
          <li>
            <a href={profile.resumeUrl} download={profile.resumeFileName} data-cursor="Save">
              Résumé <span aria-hidden="true">↓</span>
            </a>
          </li>
        </ul>

        <p className={styles.status} data-reveal>
          <span className={styles.dot} aria-hidden="true" />
          Open to AI engineering roles · {profile.location.split(',')[0]} or remote
        </p>
      </section>

      <div ref={closeRef} className={styles.close} aria-hidden="true" />

      <div ref={endRef} className={styles.end}>
        <div className={styles.card}>
          <p className={styles.endName} aria-hidden="true">
            {profile.firstName}
          </p>
          <img className={styles.endPortrait} src={profile.portrait.cutout} alt="" />
          <div className={styles.endFloor} aria-hidden="true" />
          <div className={styles.endCopy}>
            <p className={styles.thanks}>
              Thanks for <em>watching</em>.
            </p>
            <button
              type="button"
              className={styles.again}
              data-cursor="Top"
              onClick={() => scrollToProgress(0, { immediate: reducedMotion })}
            >
              Back to the beginning <i aria-hidden="true">↑</i>
            </button>
          </div>
          <p className={styles.credit}>
            Designed &amp; built by {profile.firstName} {profile.lastName} ·{' '}
            {new Date().getFullYear()} ·{' '}
            <Link to="/privacy" data-cursor="Read">
              Privacy
            </Link>
          </p>
        </div>
      </div>
    </>
  );
}
