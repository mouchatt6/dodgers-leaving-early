import styles from './LandingScene.module.css';

/** Deterministic star field (x, y in a 1000 x 500 box, radius). */
const STARS: ReadonlyArray<readonly [number, number, number]> = Array.from({ length: 46 }, (_, i) => {
  const x = (i * 337 + (i % 5) * 91) % 1000;
  const y = (i * 211 + (i % 7) * 53) % 480;
  return [x, y, i % 6 === 0 ? 1.7 : i % 3 === 0 ? 1.2 : 0.9] as const;
});

/** Car x-offsets within one 800-unit period for the two jam rows (irregular spacing). */
const ROW_A = [8, 118, 226, 347, 452, 585, 698];
const ROW_B = [58, 172, 296, 404, 523, 641, 748];
const ROW_C = [40, 190, 330, 470, 640];
const PERIOD = 800;

function jamCars(offsets: number[], y: number) {
  const out: React.ReactNode[] = [];
  for (const shift of [-PERIOD, 0, PERIOD]) {
    for (const o of offsets) out.push(<JamCar key={`${shift}-${o}`} x={o + shift} y={y} />);
  }
  return out;
}

function JamCar({ x, y }: { x: number; y: number }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <circle className={styles.tailGlow} cx="2" cy="6" r="14" opacity="0.7" />
      <rect className={styles.body} width="50" height="12" rx="5" />
      <rect className={styles.tail} x="0" y="2.5" width="4" height="7" rx="1.6" />
      <rect x="46" y="3.5" width="3.2" height="5" rx="1.2" fill="#c9d6ff" opacity="0.35" />
    </g>
  );
}

function Tower({ x, delay }: { x: number; delay: number }) {
  const lamps: React.ReactNode[] = [];
  for (let r = 0; r < 3; r++) for (let c = 0; c < 4; c++) lamps.push(<rect key={`${r}${c}`} className={styles.lamp} x={x - 30 + c * 15.5} y={46 + r * 15} width="11" height="10" rx="2" />);
  return (
    <g>
      <rect className={styles.pole} x={x - 5} y="112" width="10" height="290" />
      <rect className={styles.pole} x={x - 18} y="390" width="36" height="10" />
      <g className={styles.bank} style={{ '--d': `${delay}s` } as React.CSSProperties}>
        <circle className={styles.glow} cx={x} cy="68" r="96" />
        <polygon className={styles.beam} points={`${x - 30},106 ${x + 30},106 ${x + 70},400 ${x - 70},400`} />
        <rect className={styles.lampFrame} x={x - 36} y="38" width="72" height="56" rx="5" />
        {lamps}
      </g>
    </g>
  );
}

function Towers({ side, xs, delays }: { side: 'L' | 'R'; xs: [number, number]; delays: [number, number] }) {
  return (
    <svg className={`${styles.towers} ${side === 'L' ? styles.towersL : styles.towersR}`} viewBox="0 0 300 400" preserveAspectRatio="xMidYMin meet" aria-hidden="true" focusable="false">
      <g className={side === 'R' ? styles.inner : undefined}><Tower x={xs[0]} delay={delays[0]} /></g>
      <g className={side === 'L' ? styles.inner : undefined}><Tower x={xs[1]} delay={delays[1]} /></g>
    </svg>
  );
}

/**
 * Decorative backdrop for the title page: stars, four light-tower banks that switch on in turn
 * when `intro` is true, and the paper's thesis at the bottom, a jammed main road beside a free early-exit lane.
 */
export function LandingScene({ intro }: { intro: boolean }) {
  return (
    <div className={`${styles.scene} ${intro ? styles.intro : ''}`} aria-hidden="true">
      <svg width="0" height="0" style={{ position: 'absolute' }} focusable="false">
        <defs>
          <radialGradient id="lt-glow">
            <stop offset="0" stopColor="#ffe39a" stopOpacity="0.5" />
            <stop offset="0.35" stopColor="#ffd15c" stopOpacity="0.16" />
            <stop offset="1" stopColor="#ffd15c" stopOpacity="0" />
          </radialGradient>
          <linearGradient id="lt-beam" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#ffe39a" stopOpacity="0.2" />
            <stop offset="1" stopColor="#ffe39a" stopOpacity="0" />
          </linearGradient>
          <radialGradient id="lt-red">
            <stop offset="0" stopColor="#ff3b3b" stopOpacity="0.7" />
            <stop offset="1" stopColor="#ff3b3b" stopOpacity="0" />
          </radialGradient>
        </defs>
      </svg>

      <svg className={`${styles.stars} ${intro ? styles.starsIn : ''}`} viewBox="0 0 1000 500" preserveAspectRatio="xMidYMid slice" focusable="false">
        {STARS.map(([x, y, r], i) => (
          <circle key={i} className={`${styles.star} ${i % 4 === 0 ? styles.twinkle : ''}`} style={i % 4 === 0 ? { animationDelay: `${(i % 7) * 0.7}s` } : undefined} cx={x} cy={y} r={r} opacity={0.35 + (i % 4) * 0.12} />
        ))}
      </svg>

      <Towers side="L" xs={[84, 214]} delays={[0.15, 0.85]} />
      <Towers side="R" xs={[86, 216]} delays={[0.5, 1.15]} />

      <svg className={styles.road} viewBox="0 0 1600 160" preserveAspectRatio="xMidYMax slice" focusable="false">
        <defs>
          <linearGradient id="lt-asphalt" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#050b1f" stopOpacity="0" />
            <stop offset="0.45" stopColor="#050b1f" stopOpacity="0.85" />
            <stop offset="1" stopColor="#03071a" stopOpacity="1" />
          </linearGradient>
        </defs>
        <rect x="0" y="20" width="1600" height="140" fill="url(#lt-asphalt)" />
        {/* lane dividers: early-exit lane (gold dashes) above the jammed main road */}
        <line x1="0" y1="70" x2="1600" y2="70" stroke="#ffd15c" strokeOpacity="0.28" strokeWidth="1.2" strokeDasharray="16 14" />
        <line x1="0" y1="106" x2="1600" y2="106" stroke="#e8eefc" strokeOpacity="0.1" strokeWidth="1" strokeDasharray="10 16" />

        {/* post-game jam: two slow rows */}
        <line x1="0" y1="134" x2="1600" y2="134" stroke="#e8eefc" strokeOpacity="0.1" strokeWidth="1" strokeDasharray="10 16" />
        <g className={styles.crawl}>{jamCars(ROW_A, 84)}</g>
        <g className={`${styles.crawl} ${styles.crawlB}`}>{jamCars(ROW_B, 112)}</g>
        <g className={`${styles.crawl} ${styles.crawlC}`}>{jamCars(ROW_C, 140)}</g>

        {/* the early exit: one car, moving freely */}
        <g className={styles.cruise}>
          <g transform="translate(0 44)">
            <polygon points="54,5 190,-10 190,22" fill="#e8f0ff" opacity="0.12" />
            <circle className={styles.tailGlow} cx="2" cy="6" r="14" opacity="0.9" />
            <rect fill="#16224d" width="54" height="13" rx="5.5" />
            <rect className={styles.tail} x="0" y="2.5" width="4" height="8" rx="1.6" />
            <rect x="50" y="3" width="4.5" height="6" rx="1.6" fill="#fff" />
          </g>
        </g>
      </svg>
    </div>
  );
}
