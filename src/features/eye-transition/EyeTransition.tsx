import { useRef } from 'react';
import { profile } from '@/content/profile';
import { sceneTrigger } from '@/features/story/sceneTrigger';
import { SCENES } from '@/features/story/storyboard';
import { gsap, useGSAP } from '@/lib/gsap';
import { eyeInBox, layoutBox } from './eyePosition';
import styles from './EyeTransition.module.css';
import { useEyeAutopilot } from './useEyeAutopilot';

/** Final zoom: deep enough that the iris covers the whole screen. */
const ZOOM = 90;
const ZOOM_DURATION = 3.4;
/** When the drawn iris fades in over the real one. */
const DETAIL_AT = 1.9;
/** When the photo is hidden: the iris already fills the screen. */
const PHOTO_OUT = 3.25;
/** When the pupil starts to open onto space. */
const PUPIL_AT = 3.2;
/**
 * The drawn eye is painted once at this iris radius (px) and then only moved and scaled on the
 * GPU. Repainting its gradients every frame at full-screen size was what made the dive stutter.
 */
const NOMINAL_IRIS = 480;
const OVERLAY_SIZE = NOMINAL_IRIS * 2 * 2.4;
/** How far the iris keeps growing while the pupil opens, so the pupil swallows the screen. */
const PUPIL_GROWTH = 6;

/**
 * Scroll dives into the eye. The name, text and cards glide up and away while the portrait
 * moves in one steady dolly toward the eye. As the iris grows, a drawn iris (fibres, the dark
 * limbal ring, fine veins in the eye white) locks onto the real one every frame and sharpens
 * it. The zoom carries on until the iris fills the screen, then the pupil opens onto space.
 */
export function EyeTransition() {
  const eyeRef = useRef<HTMLDivElement>(null);
  const pupilRef = useRef<HTMLDivElement>(null);
  useEyeAutopilot();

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
          { backgroundColor: '#07090f', duration: 2.2, ease: 'power1.in' },
          0,
        )
        .fromTo(card, { autoAlpha: 1 }, { autoAlpha: 0, duration: 1.6 }, 0.6)
        // One steady dolly: the eye eases to the centre while the zoom builds smoothly around it.
        .fromTo(
          zoom,
          { x: 0, y: 0 },
          {
            x: () => innerWidth / 2 - eye().x,
            y: () => innerHeight / 2 - eye().y,
            duration: 2.4,
            ease: 'sine.inOut',
          },
          0,
        )
        .fromTo(
          zoom,
          { scale: 1, transformOrigin: origin },
          { scale: ZOOM, transformOrigin: origin, duration: ZOOM_DURATION, ease: 'power3.in' },
          0,
        )
        .fromTo(overlay, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.9 }, DETAIL_AT)
        .fromTo(motion, { turn: 0 }, { turn: 40, duration: 2.6 }, DETAIL_AT)
        .fromTo([zoom, backdrop], { autoAlpha: 1 }, { autoAlpha: 0, duration: 0.2 }, PHOTO_OUT)
        .fromTo(
          pupilRef.current,
          { autoAlpha: 1 },
          { autoAlpha: 0, duration: 0.5 },
          PUPIL_AT + 0.15,
        )
        .fromTo(
          motion,
          { grow: 1 },
          { grow: PUPIL_GROWTH, duration: 1.4, ease: 'power2.in' },
          PUPIL_AT,
        )
        .to(overlay, { autoAlpha: 0, duration: 0.25 }, PUPIL_AT + 1.3);
    });
  });

  return (
    <div ref={eyeRef} className={styles.eye} aria-hidden="true">
      <div className={styles.veins} />
      <div className={styles.iris} />
      <div ref={pupilRef} className={styles.pupil} />
    </div>
  );
}
