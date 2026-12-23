import { useGuidedScroll } from './useGuidedScroll';

/** Scroll drives the story; keys glide between chapters; resting near a chapter settles onto it. */
export function GuidedScroll() {
  useGuidedScroll();
  return null;
}
