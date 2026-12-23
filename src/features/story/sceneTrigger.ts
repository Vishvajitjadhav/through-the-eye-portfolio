import { ScrollTrigger } from '@/lib/gsap';
import type { SceneRange } from './storyboard';

/** ScrollTrigger settings that scrub a timeline across one scene of the film. */
export function sceneTrigger([start, end]: SceneRange): ScrollTrigger.Vars {
  const maxScroll = () => ScrollTrigger.maxScroll(window);
  return {
    start: () => start * maxScroll(),
    end: () => end * maxScroll(),
    scrub: 0.5,
    invalidateOnRefresh: true,
  };
}
