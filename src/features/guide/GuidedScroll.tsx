import { useGuidedScroll } from './useGuidedScroll';

/** Turns every scroll gesture into a calm glide to the next stop in the story. */
export function GuidedScroll() {
  useGuidedScroll();
  return null;
}
