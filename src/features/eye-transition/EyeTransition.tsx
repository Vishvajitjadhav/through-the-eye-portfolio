import { useEffect, useRef, type CSSProperties } from 'react';
import { profile } from '@/content/profile';
import { sceneTrigger } from '@/features/story/sceneTrigger';
import { SCENES } from '@/features/story/storyboard';
import { IS_LOW_POWER } from '@/lib/device';
import { gsap, useGSAP } from '@/lib/gsap';
import { eyeInBox, layoutBox } from './eyePosition';
import { paintIris, paintVeins } from './paintIris';
import styles from './EyeTransition.module.css';

/** Final zoom: deep enough that the iris covers the whole screen. */
const ZOOM = 90;
/**
 * The camera's depth runs 0 to 1 and the zoom is ZOOM ** depth, so every stretch of depth
 * feels like the same speed of travel (a linear scale would crawl, then lurch at the end).
 * The dive has three beats, each easing in and out so you feel it arrive:
 */
const BEATS = {
  /** The face comes forward and the eye drifts to the centre. */
  face: { depth: 0.2, at: 0, duration: 1.6 },
  /** Closing in on the eye until it fills most of the view. */
  eye: { depth: 0.66, at: 1.6, duration: 1.7 },
  /** Into the iris until it covers the screen. */
  iris: { depth: 1, at: 3.3, duration: 1.2 },
} as const;
type Beat = (typeof BEATS)[keyof typeof BEATS];

/**
 * Tween settings that zoom from one depth to the next. The ease is bent so the scale grows
 * geometrically (ZOOM ** depth) while depth itself follows `ease`.
 */
function beat({ depth, duration }: Beat, fromDepth: number, ease: string): gsap.TweenVars {
  const from = ZOOM ** fromDepth;
  const to = ZOOM ** depth;
  const curve = gsap.parseEase(ease);
  return {
    scale: to,
    duration,
    ease: (t: number) => (from * (to / from) ** curve(t) - from) / (to - from),
  };
}

/** When the drawn iris fades in over the real one. */
const DETAIL_AT = 2.5;
/** When the photo is hidden: the iris already fills the screen. */
const PHOTO_OUT = 4.3;
/** When the pupil starts to open: a black hole that swallows the screen. */
const PUPIL_AT = 4.25;
/** How long the pupil takes to swallow the screen before space shows through the dark. */
const SWALLOW = 1.3;
/**
 * The drawn eye is painted once at this iris radius (px) and then only moved and scaled on the
 * GPU. Repainting its gradients every frame at full-screen size was what made the dive stutter.
 */
const NOMINAL_IRIS = IS_LOW_POWER ? 200 : 480;
const OVERLAY_SIZE = NOMINAL_IRIS * 2 * 2.4;
/**
 * Canvas resolutions: the iris is seen up close, the veins only in passing. Phones get a smaller
 * overlay and canvases: at 3x pixel density the desktop size is a ~190 MB GPU layer, enough for
 * mobile browsers to kill the tab.
 */
const IRIS_PX = IS_LOW_POWER ? 1280 : 2048;
const VEINS_PX = IS_LOW_POWER ? 640 : 1024;
/** The CSS lays the eye out from these, so it matches the size the script assumes. */
const EYE_SIZE = {
  '--iris': `${NOMINAL_IRIS}px`,
  '--pupil': `${NOMINAL_IRIS * 0.4}px`,
} as CSSProperties;
/** How far the iris keeps growing while the pupil opens, so the pupil swallows the screen. */
const PUPIL_GROWTH = 7;

/**
 * Scroll dives into the eye in beats. The name, text and cards glide away while the face comes
 * forward; the camera closes in on the eye, then into the iris, where a drawn iris (fibres, the
 * dark limbal ring, fine veins in the eye white) locks onto the real one and sharpens it. Then
 * the pupil opens like a black hole: a ring of light circles its edge, the dark swallows the
 * screen, and space appears out of the dark.
 */
export function EyeTransition() {
  const eyeRef = useRef<HTMLDivElement>(null);
  const pupilRef = useRef<HTMLDivElement>(null);
  const horizonRef = useRef<HTMLDivElement>(null);
  const glintRef = useRef<HTMLDivElement>(null);
  const irisRef = useRef<HTMLCanvasElement>(null);
  const veinsRef = useRef<HTMLCanvasElement>(null);

  // Paint the iris and veins once the page is idle, so it never delays the first paint.
  useEffect(() => {
    const paint = () => {
      paintIris(irisRef.current!);
      paintVeins(veinsRef.current!, NOMINAL_IRIS / OVERLAY_SIZE);
    };
    if ('requestIdleCallback' in window) {
      const id = requestIdleCallback(paint, { timeout: 2500 });
      return () => cancelIdleCallback(id);
    }
    const id = setTimeout(paint, 600);
    return () => clearTimeout(id);
  }, []);

  useGSAP(() => {
    const mm = gsap.matchMedia();

    // GSAP runs this only while one of these matches, so both motion preferences are listed.
    const preferences = {
      motion: '(prefers-reduced-motion: no-preference)',
      reduced: '(prefers-reduced-motion: reduce)',
    };
    mm.add(preferences, ({ conditions }) => {
      const zoom = '[data-anim="portrait-zoom"]';
      const ui = '[data-anim="hero-copy"]';
      const name = '[data-anim="hero-name"]';
      const ambient = '[data-anim="hero-ambient"]';
      const copy = [ui, name, ambient].join(', ');
      const backdrop = '[data-anim="hero-backdrop"]';
      const card = '[data-anim="hero-card"]';
      const overlay = eyeRef.current!;
      const timeline = gsap.timeline({
        defaults: { ease: 'none' },
        scrollTrigger: sceneTrigger(SCENES.eye),
      });

      if (conditions?.reduced) {
        timeline
          .fromTo(copy, { autoAlpha: 1 }, { autoAlpha: 0, duration: 1 })
          .fromTo([zoom, backdrop, card], { autoAlpha: 1 }, { autoAlpha: 0, duration: 1 }, 0.5);
        return;
      }

      const crop = profile.portrait;
      const photo = document.querySelector<HTMLElement>(zoom)!;
      const eye = () => eyeInBox(layoutBox(photo), crop);
      const origin = () => `${eye().localX}px ${eye().localY}px`;
      const motion = { grow: 1, turn: 0 };

      // Read where the real eye is right now (all transforms included) and pin the drawn eye to it.
      const track = () => {
        const rect = photo.getBoundingClientRect();
        const iris = crop.eye.irisRadius * rect.width * motion.grow;
        const x = rect.left + crop.eye.x * rect.width - OVERLAY_SIZE / 2;
        const y = rect.top + crop.eye.y * rect.height - OVERLAY_SIZE / 2;
        overlay.style.transform = `translate3d(${x}px, ${y}px, 0) scale(${iris / NOMINAL_IRIS}) rotate(${motion.turn}deg)`;
      };
      timeline.eventCallback('onUpdate', track);

      timeline
        .fromTo(
          ui,
          { y: 0, autoAlpha: 1 },
          { y: -140, autoAlpha: 0, duration: 1, ease: 'power2.in', stagger: 0.05 },
          0,
        )
        .fromTo(
          name,
          { y: 0, autoAlpha: 1 },
          { y: () => -innerHeight * 0.35, autoAlpha: 0, duration: 1.4, ease: 'power2.in' },
          0,
        )
        .fromTo(
          ambient,
          { scale: 1, autoAlpha: 1 },
          { scale: 1.6, autoAlpha: 0, duration: 1.6, ease: 'power1.in' },
          0,
        )
        .fromTo(
          backdrop,
          { backgroundColor: '#f5efe3' },
          { backgroundColor: '#07090f', duration: 2.8, ease: 'power1.in' },
          0,
        )
        .fromTo(card, { autoAlpha: 1 }, { autoAlpha: 0, duration: 1.6 }, 0.6)
        // The eye eases to the centre while the face comes forward, and stays there.
        .fromTo(
          zoom,
          { x: 0, y: 0, transformOrigin: origin },
          {
            x: () => innerWidth / 2 - eye().x,
            y: () => innerHeight / 2 - eye().y,
            transformOrigin: origin,
            duration: 2.6,
            ease: 'sine.inOut',
          },
          0,
        )
        .fromTo(zoom, { scale: 1 }, beat(BEATS.face, 0, 'power2.inOut'), BEATS.face.at)
        .to(zoom, beat(BEATS.eye, BEATS.face.depth, 'sine.inOut'), BEATS.eye.at)
        .to(zoom, beat(BEATS.iris, BEATS.eye.depth, 'sine.in'), BEATS.iris.at)
        .fromTo(overlay, { autoAlpha: 0 }, { autoAlpha: 1, duration: 1.2 }, DETAIL_AT)
        // The catchlight sits on the cornea, so the camera leaves it behind as it passes through.
        .fromTo(glintRef.current, { autoAlpha: 1 }, { autoAlpha: 0, duration: 0.5 }, PUPIL_AT - 0.3)
        .fromTo([zoom, backdrop], { autoAlpha: 1 }, { autoAlpha: 0, duration: 0.15 }, PHOTO_OUT)
        // The black hole: a ring of light wakes at the pupil's edge and spins up as the dark
        // grows over the whole screen. Only once the screen is dark does space show through.
        .fromTo(horizonRef.current, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.5 }, PUPIL_AT)
        .fromTo(
          motion,
          { turn: 0 },
          { turn: 220, duration: SWALLOW + 0.4, ease: 'power2.in' },
          PUPIL_AT,
        )
        .fromTo(
          motion,
          { grow: 1 },
          { grow: PUPIL_GROWTH, duration: SWALLOW, ease: 'power2.in' },
          PUPIL_AT,
        )
        .fromTo(
          pupilRef.current,
          { autoAlpha: 1 },
          { autoAlpha: 0, duration: 0.7, ease: 'power1.in' },
          PUPIL_AT + SWALLOW - 0.45,
        )
        .to(overlay, { autoAlpha: 0, duration: 0.4 }, PUPIL_AT + SWALLOW);
    });
  });

  return (
    <div ref={eyeRef} className={styles.eye} style={EYE_SIZE} aria-hidden="true">
      <canvas ref={veinsRef} className={styles.veins} width={VEINS_PX} height={VEINS_PX} />
      <canvas ref={irisRef} className={styles.iris} width={IRIS_PX} height={IRIS_PX} />
      <div ref={pupilRef} className={styles.pupil} />
      <div ref={horizonRef} className={styles.horizon} />
      <div ref={glintRef} className={styles.glint} />
    </div>
  );
}
