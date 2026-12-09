import type { ScoreState } from '@/lib/types';
import { LINESCORES, type Linescore } from './linescores';
import styles from './LineScore.module.css';

export interface LineScoreProps {
  state: ScoreState;
  className?: string;
}

const INNINGS = [1, 2, 3, 4, 5, 6, 7, 8, 9] as const;
const CURRENT = 7;

function Lamps({ label, n, max, tone }: { label: string; n: number; max: number; tone: 'ball' | 'strike' | 'out' }) {
  return (
    <div className={styles.lampRow}>
      <span className={styles.lampLabel}>{label}</span>
      <span className={styles.lamps}>
        {Array.from({ length: max }, (_, i) => (
          <span key={i} className={[styles.lamp, i < n ? styles[tone] : ''].join(' ')} />
        ))}
      </span>
    </div>
  );
}

function TeamRow({ side, team, role }: { side: 'away' | 'home'; team: Linescore['away']; role: string }) {
  const isHome = side === 'home';
  return (
    <tr>
      <th scope="row" className={styles.team}>
        <span className={styles.role}>{role}</span>
        <span className={styles.chip} style={{ background: team.color, color: isHome ? '#fff' : '#0a1743' }}>
          {team.abbr}
        </span>
      </th>
      {INNINGS.map((n) => {
        const v = team.innings[n - 1];
        const live = isHome && n === CURRENT;
        return (
          <td key={n} className={[styles.cell, live ? styles.live : ''].join(' ')}>
            {v === undefined ? <span className={styles.blank}>&nbsp;</span> : v}
          </td>
        );
      })}
      <td className={[styles.cell, styles.total, isHome ? styles.live : ''].join(' ')}>{team.r}</td>
      <td className={[styles.cell, styles.total].join(' ')}>{team.h}</td>
      <td className={[styles.cell, styles.total].join(' ')}>{team.e}</td>
    </tr>
  );
}

/**
 * Ballpark-style linescore ribbon. Deliberately not a live region: the hero cycles through
 * states, and the caption stays static.
 */
export function LineScore({ state, className }: LineScoreProps) {
  const l = LINESCORES[state];
  return (
    <div className={[styles.ribbon, className].filter(Boolean).join(' ')}>
      <div className={styles.scroll}>
        <table className={styles.table}>
          <caption className={styles.srOnly}>
            Illustrative linescore for the bottom of the 7th inning. The game shown cycles between a close game, an
            ordinary game and a blowout; none of these are real games.
          </caption>
          <thead>
            <tr>
              <th scope="col" className={styles.corner}>
                <span className={styles.srOnly}>Team</span>
              </th>
              {INNINGS.map((n) => (
                <th key={n} scope="col" className={[styles.head, n === CURRENT ? styles.headLive : ''].join(' ')}>
                  {n === CURRENT && <span className={styles.marker} aria-hidden="true">▼</span>}
                  {n}
                </th>
              ))}
              <th scope="col" className={[styles.head, styles.headTotal].join(' ')}>R</th>
              <th scope="col" className={[styles.head, styles.headTotal].join(' ')}>H</th>
              <th scope="col" className={[styles.head, styles.headTotal].join(' ')}>E</th>
            </tr>
          </thead>
          <tbody>
            <TeamRow side="away" team={l.away} role="Away" />
            <TeamRow side="home" team={l.home} role="Home" />
          </tbody>
        </table>
        <div className={styles.count} aria-hidden="true">
          <Lamps label="B" n={l.count.b} max={3} tone="ball" />
          <Lamps label="S" n={l.count.s} max={2} tone="strike" />
          <Lamps label="O" n={l.count.o} max={2} tone="out" />
        </div>
      </div>
      <p className={styles.state} aria-hidden="true">
        <span>BOTTOM 7</span>
        <span>{l.label}</span>
      </p>
    </div>
  );
}
