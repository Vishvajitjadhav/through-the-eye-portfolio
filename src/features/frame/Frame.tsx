import { useEffect } from 'react';
import { useStoryValue } from '@/features/story/StoryContext';
import { BottomBar } from './BottomBar';
import { ChapterRail } from './ChapterRail';
import styles from './Frame.module.css';
import { TopBar } from './TopBar';

/** Until the portrait fills the screen the page is the landing card; after that it is space. */
const LIGHT_UNTIL = 0.05;
/** From here the end card has pulled back into view, so the frame returns to its landing look. */
export const END_CARD_FROM = 0.978;

/** The film frame drawn above every scene: vignette, grain, letterbox and chrome. */
export function Frame() {
  const tone = useStoryValue((progress) =>
    progress < LIGHT_UNTIL || progress > END_CARD_FROM ? 'light' : 'space',
  );

  useEffect(() => {
    document.documentElement.dataset.tone = tone;
  }, [tone]);

  return (
    <>
      <div className={styles.vignette} aria-hidden="true" />
      <div className={styles.grain} aria-hidden="true" />
      <div className={`${styles.bar} ${styles.top}`} aria-hidden="true" />
      <div className={`${styles.bar} ${styles.bottom}`} aria-hidden="true" />
      <TopBar />
      <ChapterRail />
      <BottomBar />
    </>
  );
}
