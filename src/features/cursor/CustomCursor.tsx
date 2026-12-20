import { useRef } from 'react';
import { gsap, useGSAP } from '@/lib/gsap';
import styles from './Cursor.module.css';

const INTERACTIVE = 'a, button, [data-cursor]';
const HIDE_SYSTEM_CURSOR = 'has-custom-cursor';

/**
 * The lens: a white disc that inverts whatever it passes over (it blends by difference). Over a
 * link, button or card it swells into a lens, so the text underneath flips colour inside it.
 */
export function CustomCursor() {
  const rootRef = useRef<HTMLDivElement>(null);
  const lensRef = useRef<HTMLDivElement>(null);

  useGSAP(() => {
    const root = rootRef.current!;
    gsap.set(lensRef.current, { xPercent: -50, yPercent: -50 });
    const x = gsap.quickTo(lensRef.current, 'x', { duration: 0.18, ease: 'power3' });
    const y = gsap.quickTo(lensRef.current, 'y', { duration: 0.18, ease: 'power3' });

    const onMove = (event: PointerEvent) => {
      x(event.clientX);
      y(event.clientY);
      root.dataset.visible = 'true';
    };
    const onOver = (event: PointerEvent) => {
      const target = (event.target as Element).closest(INTERACTIVE);
      root.dataset.state = target ? 'hover' : 'idle';
    };
    const onLeave = () => (root.dataset.visible = 'false');
    const onPress = () => (root.dataset.pressed = 'true');
    const onRelease = () => (root.dataset.pressed = 'false');

    document.documentElement.classList.add(HIDE_SYSTEM_CURSOR);
    window.addEventListener('pointermove', onMove, { passive: true });
    window.addEventListener('pointerover', onOver, { passive: true });
    window.addEventListener('pointerdown', onPress, { passive: true });
    window.addEventListener('pointerup', onRelease, { passive: true });
    document.documentElement.addEventListener('mouseleave', onLeave);

    return () => {
      document.documentElement.classList.remove(HIDE_SYSTEM_CURSOR);
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerover', onOver);
      window.removeEventListener('pointerdown', onPress);
      window.removeEventListener('pointerup', onRelease);
      document.documentElement.removeEventListener('mouseleave', onLeave);
    };
  });

  return (
    <div
      ref={rootRef}
      className={styles.cursor}
      data-visible="false"
      data-state="idle"
      aria-hidden="true"
    >
      <div ref={lensRef} className={styles.lens} />
    </div>
  );
}
