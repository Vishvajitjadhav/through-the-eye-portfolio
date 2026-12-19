import { profile } from '@/content/profile';
import { useStory } from '@/features/story/StoryContext';
import styles from './chrome.module.css';

export function TopBar() {
  const { scrollToProgress } = useStory();

  return (
    <header className={`${styles.bar} ${styles.top}`} data-anim="chrome">
      <a
        className={styles.monogram}
        href="/"
        aria-label="Back to the beginning"
        data-cursor="Top"
        onClick={(event) => {
          event.preventDefault();
          scrollToProgress(0);
        }}
      >
        <img className={styles.avatar} src={profile.portrait.mobile.src} alt="" />
        <span className={styles.monogramName}>
          {profile.firstName} {profile.lastName}
        </span>
      </a>
      <a
        className={styles.resume}
        href={profile.resumeUrl}
        download={profile.resumeFileName}
        data-cursor="Save"
      >
        Resume
      </a>
    </header>
  );
}
