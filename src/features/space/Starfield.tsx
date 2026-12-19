import { useEffect, useRef } from 'react';
import { usePrefersReducedMotion } from '@/hooks/usePrefersReducedMotion';
import styles from './Starfield.module.css';

interface Star {
  x: number;
  y: number;
  z: number;
  red: boolean;
}

const DRIFT = 0.0007;

function createStar(z = Math.random() * 0.95 + 0.05): Star {
  return { x: Math.random() * 2 - 1, y: Math.random() * 2 - 1, z, red: Math.random() < 0.08 };
}

/** 2D starfield drifting toward the camera. Phase 3 adds the WebGL scene; this stays as its fallback. */
export function Starfield() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const reducedMotion = usePrefersReducedMotion();

  useEffect(() => {
    const canvas = canvasRef.current;
    const context = canvas?.getContext('2d');
    if (!canvas || !context) return;

    const stars = Array.from({ length: innerWidth < 760 ? 380 : 900 }, () => createStar());
    const pointer = { x: 0, y: 0, targetX: 0, targetY: 0 };
    let dpr = 1;
    let frame = 0;

    const resize = () => {
      dpr = Math.min(devicePixelRatio || 1, 1.5);
      canvas.width = innerWidth * dpr;
      canvas.height = innerHeight * dpr;
    };

    const draw = () => {
      pointer.x += (pointer.targetX - pointer.x) * 0.04;
      pointer.y += (pointer.targetY - pointer.y) * 0.04;
      const { width, height } = canvas;
      const focal = Math.max(width, height) * 0.55;
      const centerX = width / 2 - pointer.x * 24 * dpr;
      const centerY = height / 2 - pointer.y * 16 * dpr;
      context.clearRect(0, 0, width, height);

      stars.forEach((star, index) => {
        if (!reducedMotion) star.z -= DRIFT;
        if (star.z <= 0.03) stars[index] = createStar(1);
        const x = centerX + (star.x / star.z) * focal;
        const y = centerY + (star.y / star.z) * focal;
        if (x < 0 || x > width || y < 0 || y > height) {
          if (star.z < 0.5) stars[index] = createStar(1);
          return;
        }
        const alpha = Math.min(1, (1 - star.z) * 1.3);
        context.fillStyle = star.red ? `rgba(229,72,77,${alpha})` : `rgba(237,232,224,${alpha})`;
        context.beginPath();
        context.arc(x, y, ((1 - star.z) * 1.6 + 0.3) * dpr * 0.6, 0, Math.PI * 2);
        context.fill();
      });

      if (!reducedMotion) frame = requestAnimationFrame(draw);
    };

    const onPointerMove = (event: PointerEvent) => {
      pointer.targetX = (event.clientX / innerWidth) * 2 - 1;
      pointer.targetY = (event.clientY / innerHeight) * 2 - 1;
    };

    const onResize = () => {
      resize();
      if (reducedMotion) draw();
    };

    resize();
    draw();
    window.addEventListener('resize', onResize);
    window.addEventListener('pointermove', onPointerMove);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('resize', onResize);
      window.removeEventListener('pointermove', onPointerMove);
    };
  }, [reducedMotion]);

  return <canvas ref={canvasRef} className={styles.starfield} aria-hidden="true" />;
}
