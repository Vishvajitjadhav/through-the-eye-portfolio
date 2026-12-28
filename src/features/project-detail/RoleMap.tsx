import { motion } from 'motion/react';
import type { RefObject } from 'react';
import type { ProjectRole } from '@/types/content';
import styles from './RoleMap.module.css';

interface RoleMapProps {
  role: ProjectRole;
  scrollRoot: RefObject<HTMLElement | null>;
}

const rise = (i: number) => ({
  initial: { opacity: 0, y: 18 },
  whileInView: { opacity: 1, y: 0 },
  transition: { duration: 0.6, delay: i * 0.08, ease: [0.16, 1, 0.3, 1] as const },
});

/**
 * My part in a team project: the system as a chain of boxes a request flows through, with
 * the ones I built lit up, then a handful of cards on what I did.
 */
export function RoleMap({ role, scrollRoot }: RoleMapProps) {
  const viewport = { once: true, root: scrollRoot, amount: 0.3 };

  return (
    <div className={styles.role}>
      <div className={styles.intro}>
        <p className={styles.title}>{role.title}</p>
        <p className={styles.summary}>{role.summary}</p>
      </div>

      <figure className={styles.diagram}>
        <ol className={styles.flow}>
          {role.flow.map((node, i) => (
            <motion.li
              key={node.label}
              className={styles.node}
              data-mine={node.mine || undefined}
              viewport={viewport}
              {...rise(i)}
            >
              <span className={styles.nodeLabel}>{node.label}</span>
              <span className={styles.nodeTech}>{node.tech}</span>
              {node.mine && <span className={styles.tag}>My part</span>}
            </motion.li>
          ))}
        </ol>
        <figcaption className={styles.legend}>
          <span>
            <i className={styles.keyMine} aria-hidden="true" /> Built by me
          </span>
          <span>
            <i className={styles.keyTeam} aria-hidden="true" /> Team
          </span>
          <span className={styles.flowHint}>Request flow →</span>
        </figcaption>
      </figure>

      <ul className={styles.cards}>
        {role.contributions.map((item, i) => (
          <motion.li key={item.title} className={styles.card} viewport={viewport} {...rise(i)}>
            <span className={styles.cardIndex} aria-hidden="true">
              {String(i + 1).padStart(2, '0')}
            </span>
            <h4>{item.title}</h4>
            <p>{item.detail}</p>
          </motion.li>
        ))}
      </ul>
    </div>
  );
}
