import { useRef } from 'react';
import { profile } from '@/content/profile';
import { useStory } from '@/features/story/StoryContext';
import { SCENES } from '@/features/story/storyboard';
import { usePrefersReducedMotion } from '@/hooks/usePrefersReducedMotion';
import { gsap, useGSAP } from '@/lib/gsap';
import styles from './Prologue.module.css';

const NAV = [
  { label: 'Work', scene: SCENES.creations },
  { label: 'About', scene: SCENES.origin },
  { label: 'Contact', scene: SCENES.epilogue },
] as const;

/**
 * The landing: a dark wine card framed in cream, his cut-out portrait under a spotlight,
 * and the name in red tucked behind his head. Layers move at different depths with the cursor.
 */
export function Prologue() {
  const { scrollToProgress, store } = useStory();
  const reducedMotion = usePrefersReducedMotion();
  const rootRef = useRef<HTMLElement>(null);
  const tiltRef = useRef<HTMLDivElement>(null);
  const farRef = useRef<HTMLDivElement>(null);
  const nearRef = useRef<HTMLDivElement>(null);
  const { alt, avatar, cutout, width, height } = profile.portrait;
  const go = (scene: readonly [number, number]) =>
    scrollToProgress(scene[0], { immediate: reducedMotion });

  useGSAP(
    () => {
      if (reducedMotion) return;
      const tilt = tiltRef.current!;
      gsap.set(tilt, { transformPerspective: 1200 });

      const to = (target: Element | null, prop: string, duration = 1.2) =>
        gsap.quickTo(target, prop, { duration, ease: 'power3' });
      const photo = {
        rotX: to(tilt, 'rotationX', 0.8),
        rotY: to(tilt, 'rotationY', 0.8),
        x: to(tilt, 'x', 0.8),
        y: to(tilt, 'y', 0.8),
      };
      const far = { x: to(farRef.current, 'x', 1.8), y: to(farRef.current, 'y', 1.8) };
      const near = { x: to(nearRef.current, 'x', 1.4), y: to(nearRef.current, 'y', 1.4) };

      // The portrait leans toward the cursor, the name behind it drifts the other way and the
      // spotlight drifts furthest. Everything rests while scrolling: the eye zoom needs the photo still.
      const resting = () => store.getProgress() < 0.002;
      const apply = (nx: number, ny: number) => {
        photo.rotY(nx * 4);
        photo.rotX(-ny * 2.5);
        photo.x(-nx * 10);
        photo.y(-ny * 6);
        near.x(nx * 10);
        near.y(ny * 5);
        far.x(-nx * 28);
        far.y(-ny * 18);
      };
      const onPointerMove = (event: PointerEvent) => {
        if (event.pointerType !== 'mouse' || !resting()) return;
        apply((event.clientX / innerWidth) * 2 - 1, (event.clientY / innerHeight) * 2 - 1);
      };
      const unsubscribe = store.subscribe(() => {
        if (!resting()) apply(0, 0);
      });

      // Magnetic elements lean toward the cursor; the résumé card also tilts and catches a glare.
      const magnets = rootRef.current!.querySelectorAll<HTMLElement>('[data-magnetic]');
      const cleanups = [...magnets].map((element) => {
        const card = element.dataset.magnetic === 'card';
        if (card) gsap.set(element, { transformPerspective: 700 });
        const x = to(element, 'x', 0.6);
        const y = to(element, 'y', 0.6);
        const rx = to(element, 'rotationX', 0.6);
        const ry = to(element, 'rotationY', 0.6);
        const move = (event: PointerEvent) => {
          const rect = element.getBoundingClientRect();
          const px = (event.clientX - rect.left) / rect.width - 0.5;
          const py = (event.clientY - rect.top) / rect.height - 0.5;
          x(px * (card ? 10 : 16));
          y(py * (card ? 8 : 10));
          if (!card) return;
          rx(-py * 12);
          ry(px * 14);
          element.style.setProperty('--gx', `${(px + 0.5) * 100}%`);
          element.style.setProperty('--gy', `${(py + 0.5) * 100}%`);
        };
        const leave = () => [x, y, rx, ry].forEach((reset) => reset(0));
        element.addEventListener('pointermove', move);
        element.addEventListener('pointerleave', leave);
        return () => {
          element.removeEventListener('pointermove', move);
          element.removeEventListener('pointerleave', leave);
        };
      });

      window.addEventListener('pointermove', onPointerMove);
      return () => {
        unsubscribe();
        cleanups.forEach((cleanup) => cleanup());
        window.removeEventListener('pointermove', onPointerMove);
      };
    },
    { dependencies: [reducedMotion, store], scope: rootRef },
  );

  return (
    <section ref={rootRef} className={styles.prologue} aria-label="Home">
      <div className={styles.backdrop} data-anim="hero-backdrop" />
      <div className={styles.card} data-anim="hero-card">
        <div className={styles.ambient} data-anim="hero-ambient" aria-hidden="true">
          <div ref={farRef} className={styles.depth}>
            <div className={styles.spot} />
            <div className={styles.ring} />
          </div>
        </div>
      </div>

      <header className={styles.brand} data-anim="hero-copy">
        <span className={styles.logo} data-anim="hero-label">
          <img src={avatar} alt="" />
          {profile.firstName}
        </span>
        <nav className={styles.nav} aria-label="Sections" data-anim="hero-label">
          {NAV.map(({ label, scene }) => (
            <button key={label} type="button" data-cursor="Go" onClick={() => go(scene)}>
              {label}
            </button>
          ))}
        </nav>
      </header>

      <h1 className={styles.name} data-anim="hero-name">
        <div ref={nearRef}>
          <span className={styles.line}>
            <span data-anim="name-line">{profile.firstName}</span>
          </span>
          <span className={styles.srOnly}> {profile.lastName}</span>
        </div>
      </h1>

      <div className={styles.photoWrap} data-anim="portrait-zoom">
        <div ref={tiltRef} className={styles.photoTilt} data-anim="portrait-reveal">
          <img
            className={styles.photo}
            src={cutout}
            width={width}
            height={height}
            alt={alt}
            fetchPriority="high"
          />
        </div>
      </div>

      <div className={styles.floor} data-anim="hero-ambient" aria-hidden="true" />

      <div className={styles.copy} data-anim="hero-copy">
        <p className={styles.label} data-anim="hero-detail">
          — {profile.role} · {profile.location.split(',')[0]}
        </p>
        <p className={styles.tagline} data-anim="hero-detail">
          Built to <em>think</em>. Engineered to <em>scale</em>. Shipped to <em>last</em>.
        </p>
        <button
          type="button"
          className={styles.primary}
          data-cursor="Go"
          data-magnetic=""
          data-anim="hero-detail"
          onClick={() => go(SCENES.creations)}
        >
          View my work <i aria-hidden="true">→</i>
        </button>
      </div>

      <div className={styles.cvSlot} data-anim="hero-copy">
        <a
          className={styles.cv}
          href={profile.resumeUrl}
          download={profile.resumeFileName}
          data-cursor="Save"
          data-magnetic="card"
          data-anim="hero-detail"
        >
          <span className={styles.cvLabel}>Résumé · PDF</span>
          <span className={styles.cvName}>
            {profile.firstName} {profile.lastName}
          </span>
          <span className={styles.cvRole}>
            {profile.role} · {profile.currentCompany}
          </span>
          <span className={styles.pill}>
            Download CV <i aria-hidden="true">↓</i>
          </span>
          <span className={styles.cvGlare} aria-hidden="true" />
        </a>
      </div>

      <p className={styles.cue} data-anim="hero-copy" aria-hidden="true">
        Scroll to enter
      </p>
    </section>
  );
}
