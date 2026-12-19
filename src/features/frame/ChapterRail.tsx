import { chapters } from '@/content/chapters';
import { useStory, useStoryValue } from '@/features/story/StoryContext';
import { chapterIndexAt, chapterStart } from '@/features/story/storyboard';
import styles from './ChapterRail.module.css';
import { END_CARD_FROM } from './Frame';

export function ChapterRail() {
  const { scrollToProgress } = useStory();
  const activeIndex = useStoryValue(chapterIndexAt);
  const onLanding = useStoryValue((progress) => progress < 0.01 || progress > END_CARD_FROM);

  return (
    <nav
      className={`${styles.rail} ${onLanding ? styles.resting : ''}`}
      aria-label="Chapters"
      data-anim="chrome"
    >
      <ol>
        {chapters.map((chapter, index) => (
          <li key={chapter.id}>
            <button
              type="button"
              className={styles.chapter}
              aria-current={index === activeIndex ? 'step' : undefined}
              data-cursor="Go"
              onClick={() => scrollToProgress(chapterStart(chapter))}
            >
              {chapter.label}
            </button>
          </li>
        ))}
      </ol>
    </nav>
  );
}
