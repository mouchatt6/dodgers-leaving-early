import type { ReactNode } from 'react';
import { SegmentNumber } from './SegmentNumber';
import styles from './Scoreboard.module.css';

export interface ScoreboardRow {
  label: string;
  /** CSS color for the row's swatch (e.g. var(--c-section-1)). */
  color?: string;
  value: number | string;
  note?: string;
  arrow?: 'up' | 'down' | null;
  /** Shown next to the arrow, e.g. "+3". Also read by screen readers. */
  arrowLabel?: string;
}

export interface ScoreboardProps {
  title?: string;
  rows: readonly ScoreboardRow[];
  /** Lit status line, e.g. "NASH EQUILIBRIUM". */
  status?: string;
  /** Announce status changes to screen readers (role="status"). Off for decorative boards like the hero. */
  live?: boolean;
  /** Inning marker, e.g. "BOTTOM 7". */
  inning?: string;
  /** Digit cells per row so numbers align (default 2). */
  digits?: number;
  className?: string;
  children?: ReactNode;
}

/** Scoreboard-style panel. Sizes scale with its own width (container units). */
export function Scoreboard({ title, rows, status, inning, digits = 2, live = true, className, children }: ScoreboardProps) {
  return (
    <div className={[styles.board, className].filter(Boolean).join(' ')}>
      {(title || inning) && (
        <div className={styles.head}>
          {title && <span className={styles.title}>{title}</span>}
          {inning && <span className={styles.inning}>{inning}</span>}
        </div>
      )}
      <ul className={styles.rows}>
        {rows.map((r) => (
          <li key={r.label} className={styles.row}>
            <span className={styles.swatch} style={{ background: r.color ?? 'var(--c-royal-400)' }} aria-hidden="true" />
            <span className={styles.label}>
              {r.label}
              {r.note && <span className={styles.note}>{r.note}</span>}
            </span>
            <SegmentNumber value={r.value} digits={digits} height="clamp(22px, 7.4cqw, 64px)" />
            <span className={styles.arrow} data-dir={r.arrow ?? 'none'}>
              {r.arrow && (
                <>
                  <span aria-hidden="true">{r.arrow === 'up' ? '▲' : '▼'}</span>
                  {r.arrowLabel && <span className={styles.arrowLabel}>{r.arrowLabel}</span>}
                  {!r.arrowLabel && (
                    <span className="sr-only">{r.arrow === 'up' ? 'would gain by switching' : 'would lose by switching'}</span>
                  )}
                </>
              )}
            </span>
          </li>
        ))}
      </ul>
      {children}
      {status && (
        <div className={styles.status} role={live ? 'status' : undefined}>
          <span className={styles.statusText}>{status}</span>
        </div>
      )}
    </div>
  );
}
