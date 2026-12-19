import { useRef } from 'react';
import { gsap, useGSAP } from '@/lib/gsap';
import styles from './Cursor.module.css';

const INTERACTIVE = 'a, button, [data-cursor]';
const HIDE_SYSTEM_CURSOR = 'has-custom-cursor';

/** A crimson dot that tracks the pointer and a ring that trails it, growing and labelling interactive elements. */
export function CustomCursor() {
  const rootRef = useRef<HTMLDivElement>(null);
  const dotRef = useRef<HTMLDivElement>(null);
  const ringRef = useRef<HTMLDivElement>(null);
  const labelRef = useRef<HTMLSpanElement>(null);

  useGSAP(() => {
    const root = rootRef.current!;
    const label = labelRef.current!;
    gsap.set([dotRef.current, ringRef.current], { xPercent: -50, yPercent: -50 });

    const follow = (element: HTMLElement | null, duration: number) => ({
      x: gsap.quickTo(element, 'x', { duration, ease: 'power3' }),
      y: gsap.quickTo(element, 'y', { duration, ease: 'power3' }),
    });
    const dot = follow(dotRef.current, 0.08);
    const ring = follow(ringRef.current, 0.45);

    const onMove = (event: PointerEvent) => {
      dot.x(event.clientX);
      dot.y(event.clientY);
      ring.x(event.clientX);
      ring.y(event.clientY);
      root.dataset.visible = 'true';
    };
    const onOver = (event: PointerEvent) => {
      const target = (event.target as Element).closest(INTERACTIVE);
      root.dataset.state = target ? 'hover' : 'idle';
      label.textContent = target?.getAttribute('data-cursor') ?? '';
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
      <div ref={ringRef} className={styles.ring}>
        <span ref={labelRef} className={styles.label} />
      </div>
      <div ref={dotRef} className={styles.dot} />
    </div>
  );
}
