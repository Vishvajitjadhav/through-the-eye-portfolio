import Lenis from 'lenis';
import { gsap, ScrollTrigger } from './gsap';

export function createSmoothScroll(): { lenis: Lenis; destroy: () => void } {
  const lenis = new Lenis({ lerp: 0.075 });
  const tick = (seconds: number) => lenis.raf(seconds * 1000);

  lenis.on('scroll', ScrollTrigger.update);
  gsap.ticker.add(tick);
  gsap.ticker.lagSmoothing(0);

  return {
    lenis,
    destroy: () => {
      gsap.ticker.remove(tick);
      lenis.destroy();
    },
  };
}
