import { motion } from 'motion/react';
import type { CSSProperties, RefObject } from 'react';
import type { ArchitectureLayer, ArchitectureLayerName } from '@/types/content';
import styles from './ArchitectureRings.module.css';

const ORDER: ArchitectureLayerName[] = ['UI', 'API', 'AI', 'Data'];
const SMALLEST = 34;
const LIFT = 30;

interface ArchitectureRingsProps {
  layers: ArchitectureLayer[];
  scrollRoot: RefObject<HTMLElement | null>;
}

/**
 * The app as concentric rings, UI outside and data at the core. When scrolled into view the
 * rings lift apart in 3D like an exploded watch movement, then settle flat and readable.
 */
export function ArchitectureRings({ layers, scrollRoot }: ArchitectureRingsProps) {
  const ordered = ORDER.flatMap((name) => layers.filter((layer) => layer.name === name));
  const step = ordered.length > 1 ? (100 - SMALLEST) / (ordered.length - 1) : 0;

  return (
    <div className={styles.architecture}>
      <div className={styles.orbit} aria-hidden="true">
        {ordered.map((layer, i) => {
          const size = `${100 - i * step}%`;
          const color = {
            '--layer-color': `var(--layer-${layer.name.toLowerCase()})`,
          } as CSSProperties;
          return (
            <motion.div
              key={layer.name}
              className={styles.ring}
              style={{ width: size, height: size, ...color }}
              initial={{ rotateX: 72, y: 0, opacity: 0 }}
              whileInView={{ rotateX: [72, 66, 0], y: [0, -i * LIFT, 0], opacity: [0, 1, 1] }}
              viewport={{ once: true, root: scrollRoot, amount: 0.5 }}
              transition={{
                duration: 1.4,
                times: [0, 0.5, 1],
                delay: i * 0.07,
                ease: [0.16, 1, 0.3, 1],
              }}
            >
              <span className={styles.ringLabel}>{layer.name}</span>
            </motion.div>
          );
        })}
      </div>

      <dl className={styles.legend}>
        {ordered.map((layer) => (
          <div
            key={layer.name}
            className={styles.layer}
            style={{ '--layer-color': `var(--layer-${layer.name.toLowerCase()})` } as CSSProperties}
          >
            <dt>{layer.name}</dt>
            <dd>
              <ul>
                {layer.notes.map((note) => (
                  <li key={note}>{note}</li>
                ))}
              </ul>
            </dd>
          </div>
        ))}
      </dl>
    </div>
  );
}
