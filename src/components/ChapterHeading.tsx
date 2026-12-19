import type { ReactNode } from 'react';
import styles from './ChapterHeading.module.css';

interface ChapterHeadingProps {
  label: string;
  title: ReactNode;
  lead?: string;
  id?: string;
  as?: 'h1' | 'h2';
}

export function ChapterHeading({
  label,
  title,
  lead,
  id,
  as: Heading = 'h2',
}: ChapterHeadingProps) {
  return (
    <header>
      <p className={styles.label}>{label}</p>
      <Heading id={id} className={styles.title}>
        {title}
      </Heading>
      {lead && <p className={styles.lead}>{lead}</p>}
    </header>
  );
}
