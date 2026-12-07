import type { ReactNode } from 'react';
import styles from './Editorial.module.css';

const ORD = ['1st', '2nd', '3rd', '4th', '5th', '6th', '7th', '8th', '9th'];

export interface InningHeaderProps {
  /** Inning number 1-9. */
  n: number;
  title: string;
  id?: string;
}

/** Section header styled as an inning: mini linescore plus an h2 with an anchor link. */
export function InningHeader({ n, title, id = `inning-${n}` }: InningHeaderProps) {
  return (
    <header className={styles.inning}>
      <div className={styles.linescore} aria-hidden="true">
        {Array.from({ length: 9 }, (_, k) => (
          <span key={k} className={styles.cell} data-state={k + 1 === n ? 'now' : k + 1 < n ? 'past' : 'future'}>
            {k + 1}
          </span>
        ))}
      </div>
      <h2 id={id} className={styles.h2}>
        <span className={styles.ord}>{ORD[n - 1] ?? `${n}th`} inning</span>
        <span className={styles.dash} aria-hidden="true"> — </span>
        <span className="sr-only"> — </span>
        <span className={styles.titleText}>{title}</span>
        <a className={styles.anchor} href={`#${id}`} aria-label={`Link to ${ORD[n - 1] ?? n} inning: ${title}`}>#</a>
      </h2>
    </header>
  );
}

export interface FigureFrameProps {
  /** Anchor id, e.g. "figure-3". */
  id: string;
  number: number;
  title: string;
  caption?: ReactNode;
  /** Break out of the text column to the wide layout. */
  wide?: boolean;
  children: ReactNode;
}

/** Numbered figure with a hover/focus anchor link. */
export function FigureFrame({ id, number, title, caption, wide = false, children }: FigureFrameProps) {
  return (
    <figure id={id} className={styles.figure} data-wide={wide || undefined}>
      <div className={styles.figHead}>
        <span className={styles.figNum}>Figure {number}</span>
        <span className={styles.figTitle}>{title}</span>
        <a className={styles.anchor} href={`#${id}`} aria-label={`Link to Figure ${number}`}>#</a>
      </div>
      <div className={styles.figBody}>{children}</div>
      {caption && <figcaption className={styles.caption}>{caption}</figcaption>}
    </figure>
  );
}

export interface TldrCardProps {
  items: readonly ReactNode[];
  title?: string;
}

/** Scoreboard-styled summary card with numbered lamps. */
export function TldrCard({ items, title = 'TL;DR' }: TldrCardProps) {
  return (
    <aside className={styles.tldr} aria-label={title}>
      <div className={styles.tldrHead}>{title}</div>
      <ol className={styles.tldrList}>
        {items.map((it, i) => (
          <li key={i}>
            <span className={styles.lamp} aria-hidden="true">{i + 1}</span>
            <span>{it}</span>
          </li>
        ))}
      </ol>
    </aside>
  );
}

export interface CalloutProps {
  title?: string;
  tone?: 'note' | 'caveat';
  children: ReactNode;
}

/** Note-style aside; use tone "caveat" for the hedges the paper insists on. */
export function Callout({ title, tone = 'note', children }: CalloutProps) {
  const label = title ?? (tone === 'caveat' ? 'Caveat' : 'Note');
  return (
    <aside className={styles.callout} data-tone={tone}>
      <div className={styles.calloutTitle}>{label}</div>
      <div>{children}</div>
    </aside>
  );
}
