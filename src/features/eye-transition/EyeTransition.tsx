import { useRef } from 'react';
import { profile } from '@/content/profile';
import { sceneTrigger } from '@/features/story/sceneTrigger';
import { SCENES } from '@/features/story/storyboard';
import { gsap, useGSAP } from '@/lib/gsap';
import { eyeInBox, layoutBox } from './eyePosition';
import styles from './EyeTransition.module.css';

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
 * Scroll dives into the eye. The name, text and cards glide up and away while the portrait
 * moves in one steady dolly toward the eye. As the iris grows, a drawn iris (fibres, the dark
 * limbal ring, fine veins in the eye white) locks onto the real one every frame and sharpens
 * it. The zoom carries on until the iris fills the screen, then the pupil opens onto space.
 */
export function EyeTransition() {
  const eyeRef = useRef<HTMLDivElement>(null);
  const pupilRef = useRef<HTMLDivElement>(null);

  useGSAP(() => {
    const mm = gsap.matchMedia();

    mm.add(
      {
        mobile: '(max-width: 760px)',
        desktop: '(min-width: 761px)',
        reduced: '(prefers-reduced-motion: reduce)',
      },
      ({ conditions }) => {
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

        const crop = profile.portrait.mobile;
        const photo = document.querySelector<HTMLElement>(zoom)!;
        const eye = () => eyeInBox(layoutBox(photo), crop);
        const origin = () => `${eye().localX}px ${eye().localY}px`;
        const pupil = { open: 0 };

        // Read where the real eye is right now (all transforms included) and pin the drawn eye to it.
        const track = () => {
          const rect = photo.getBoundingClientRect();
          const iris = crop.eye.irisRadius * rect.width;
          overlay.style.setProperty('--x', `${rect.left + crop.eye.x * rect.width}px`);
          overlay.style.setProperty('--y', `${rect.top + crop.eye.y * rect.height}px`);
          overlay.style.setProperty('--iris', `${iris}px`);
          overlay.style.setProperty('--pupil', `${Math.max(iris * 0.4, pupil.open)}px`);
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
          .fromTo(overlay, { rotation: 0 }, { rotation: 40, duration: 2.6 }, DETAIL_AT)
          .fromTo([zoom, backdrop], { autoAlpha: 1 }, { autoAlpha: 0, duration: 0.2 }, PHOTO_OUT)
          .fromTo(
            pupilRef.current,
            { autoAlpha: 1 },
            { autoAlpha: 0, duration: 0.5 },
            PUPIL_AT + 0.15,
          )
          .fromTo(
            pupil,
            { open: 0 },
            {
              open: () => Math.hypot(innerWidth, innerHeight) * 0.6,
              duration: 1.4,
              ease: 'power2.in',
            },
            PUPIL_AT,
          )
          .to(overlay, { autoAlpha: 0, duration: 0.25 }, PUPIL_AT + 1.3);
      },
    );
  });

  return (
    <div ref={eyeRef} className={styles.eye} aria-hidden="true">
      <div className={styles.veins} />
      <div className={styles.iris} />
      <div ref={pupilRef} className={styles.pupil} />
    </div>
  );
}
