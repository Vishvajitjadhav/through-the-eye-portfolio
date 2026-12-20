import { createContext, useContext, useSyncExternalStore } from 'react';
import type { StoryStore } from './storyStore';

export interface ScrollOptions {
  immediate?: boolean;
  /** Seconds the smooth scroll takes. */
  duration?: number;
  /** Ignore the visitor's own scrolling until it arrives. */
  lock?: boolean;
  /** Progress over time, 0 to 1 in and out. Defaults to Lenis' ease-out. */
  easing?: (t: number) => number;
  /** Called on arrival. */
  onComplete?: () => void;
}

export interface StoryControls {
  store: StoryStore;
  scrollToProgress: (progress: number, options?: ScrollOptions) => void;
  setScrollLocked: (locked: boolean) => void;
  /** True while a scroll started by `scrollToProgress` is still travelling. */
  isAutoScrolling: () => boolean;
  /** True while the opening sequence holds the page still. */
  isScrollLocked: () => boolean;
}

export const StoryContext = createContext<StoryControls | null>(null);

export function useStory(): StoryControls {
  const story = useContext(StoryContext);
  if (!story) throw new Error('useStory must be used inside <StoryProvider>');
  return story;
}

/** Re-renders only when the selected value changes. Return primitives from `select`. */
export function useStoryValue<T>(select: (progress: number) => T): T {
  const { store } = useStory();
  return useSyncExternalStore(store.subscribe, () => select(store.getProgress()));
}
