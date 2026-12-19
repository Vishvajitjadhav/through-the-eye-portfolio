type Listener = () => void;

/** Holds scroll progress outside React so per-frame updates don't re-render the tree. */
export interface StoryStore {
  getProgress: () => number;
  setProgress: (progress: number) => void;
  subscribe: (listener: Listener) => () => void;
}

export function createStoryStore(): StoryStore {
  let progress = 0;
  const listeners = new Set<Listener>();

  return {
    getProgress: () => progress,
    setProgress: (next) => {
      if (next === progress) return;
      progress = next;
      listeners.forEach((listener) => listener());
    },
    subscribe: (listener) => {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
  };
}
