import { chapters } from '@/content/chapters';
import { useStoryValue } from '@/features/story/StoryContext';
import { chapterIndexAt } from '@/features/story/storyboard';
import styles from './chrome.module.css';
import { Timecode } from './Timecode';

export function BottomBar() {
  const chapterIndex = useStoryValue(chapterIndexAt);
  const hasScrolled = useStoryValue((progress) => progress > 0.004);
  const chapter = chapters[chapterIndex];

  return (
    <footer className={`${styles.bar} ${styles.bottom}`} data-anim="chrome">
      <span className={styles.scene}>
        {String(chapterIndex).padStart(2, '0')} · {chapter?.label}
      </span>
      <span className={`${styles.cue} ${hasScrolled ? styles.cueHidden : ''}`} aria-hidden="true">
        Scroll to enter
      </span>
      <Timecode className={styles.timecode} />
    </footer>
  );
}
