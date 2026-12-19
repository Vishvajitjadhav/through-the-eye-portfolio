import { useEffect, useRef } from 'react';
import { useStory } from '@/features/story/StoryContext';
import { FILM_SECONDS, formatTimecode } from '@/features/story/storyboard';

/** Writes straight to the DOM: it changes every frame, so it skips React renders. */
export function Timecode({ className }: { className?: string }) {
  const { store } = useStory();
  const ref = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const render = () => {
      if (ref.current) ref.current.textContent = formatTimecode(store.getProgress() * FILM_SECONDS);
    };
    render();
    return store.subscribe(render);
  }, [store]);

  return <span ref={ref} className={className} aria-hidden="true" />;
}
