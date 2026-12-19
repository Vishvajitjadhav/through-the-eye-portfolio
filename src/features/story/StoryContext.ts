import { createContext, useContext, useSyncExternalStore } from 'react';
import type { StoryStore } from './storyStore';

export interface StoryControls {
  store: StoryStore;
  scrollToProgress: (progress: number, options?: { immediate?: boolean }) => void;
  setScrollLocked: (locked: boolean) => void;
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
