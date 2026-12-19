import { sceneTrigger } from '@/features/story/sceneTrigger';
import type { SceneRange } from '@/features/story/storyboard';
import { gsap } from '@/lib/gsap';

interface RevealTiming {
  /** Share of the scene at which the text starts rising in. */
  enterAt?: number;
  /** Share of the scene at which the text starts lifting away. */
  exitAt?: number;
}

/**
 * Scrubbed timeline for a chapter's text: elements marked `data-reveal` rise in
 * as the camera arrives and lift away before it leaves. Timeline length is 1.
 */
export function revealChapter(
  root: HTMLElement,
  range: SceneRange,
  { enterAt = 0.04, exitAt = 0.62 }: RevealTiming = {},
): gsap.core.Timeline {
  const items = root.querySelectorAll('[data-reveal]');
  return gsap
    .timeline({ defaults: { ease: 'none' }, scrollTrigger: sceneTrigger(range) })
    .fromTo(root, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.02 }, Math.max(0, enterAt - 0.02))
    .fromTo(
      items,
      { autoAlpha: 0, y: 30 },
      { autoAlpha: 1, y: 0, duration: 0.12, stagger: 0.03, ease: 'power2.out' },
      enterAt,
    )
    .to(items, { autoAlpha: 0, y: -30, duration: 0.1, stagger: 0.015, ease: 'power2.in' }, exitAt)
    .to(root, { autoAlpha: 0, duration: 0.02 }, 0.98);
}
