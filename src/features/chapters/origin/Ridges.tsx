import styles from './Origin.module.css';

const RIDGES = [
  {
    depth: 'far',
    crest:
      'M0,220 C120,190 220,150 340,170 C470,192 560,120 700,135 C860,152 950,200 1080,180 C1220,158 1320,110 1460,140 C1530,155 1570,170 1600,175',
    fill: ['#0a1428', '#04060c'],
    rim: 0.35,
  },
  {
    depth: 'mid',
    crest:
      'M0,260 C160,230 260,250 420,215 C560,185 680,240 820,230 C980,218 1080,170 1240,200 C1380,226 1480,250 1600,235',
    fill: ['#081020', '#04060b'],
    rim: 0.2,
  },
  {
    depth: 'near',
    crest: 'M0,300 C200,280 340,320 520,290 C700,262 820,300 980,310 C1160,322 1300,280 1600,300',
    fill: ['#050a14', '#030408'],
    rim: 0.1,
  },
] as const;

/** Three layers of planet ridges with lit crests, like paper-craft depth. */
export function Ridges() {
  return (
    <>
      {RIDGES.map(({ depth, crest, fill, rim }) => (
        <svg
          key={depth}
          className={`${styles.ridge} ${styles[depth]}`}
          data-ridge={depth}
          viewBox="0 0 1600 400"
          preserveAspectRatio="none"
        >
          <defs>
            <linearGradient id={`ridge-${depth}`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor={fill[0]} />
              <stop offset="0.5" stopColor={fill[1]} />
            </linearGradient>
          </defs>
          <path d={`${crest} L1600,400 L0,400 Z`} fill={`url(#ridge-${depth})`} />
          <path d={crest} fill="none" stroke={`rgb(143 182 255 / ${rim})`} strokeWidth="1.5" />
        </svg>
      ))}
    </>
  );
}
