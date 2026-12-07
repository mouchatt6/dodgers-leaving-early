'use client';

import { useEffect, useMemo, useState, type ReactNode } from 'react';
import { useReducedMotion } from 'motion/react';
import type { ScoreState } from '@/lib/types';
import { Scoreboard } from './Scoreboard';
import { Stadium, type CrowdState, type SectionState } from './Stadium';
import styles from './HeroScene.module.css';

export interface HeroSceneProps {
  state?: ScoreState;
  /** Cycle close, ordinary, blowout on a timer (ignored under reduced motion). */
  cycle?: boolean;
  cycleMs?: number;
  className?: string;
  /** Title, byline, etc. Rendered above the stadium. */
  children?: ReactNode;
}

const ORDER: readonly ScoreState[] = ['close', 'ordinary', 'blowout'];

/** Illustrative scores for the scoreboard; not data from the paper. */
const SCORES: Record<ScoreState, { home: number; away: number; label: string }> = {
  close: { home: 4, away: 3, label: 'CLOSE GAME' },
  ordinary: { home: 6, away: 3, label: 'ORDINARY GAME' },
  blowout: { home: 11, away: 1, label: 'BLOWOUT' },
};

/** Which sections have started leaving in each state (1 / 2 leavers for ordinary / blowout). */
const LEAVING: Record<ScoreState, readonly boolean[]> = {
  close: [false, false, false],
  ordinary: [false, true, false],
  blowout: [false, true, true],
};

// Deterministic star field (no runtime randomness, so server and client markup agree).
const STARS = (() => {
  let s = 7;
  const rnd = () => ((s = (s * 16807) % 2147483647) / 2147483647);
  return Array.from({ length: 90 }, (_, i) => ({
    x: Math.round(rnd() * 1200 * 10) / 10,
    y: Math.round(rnd() * 520 * 10) / 10,
    r: Math.round((0.6 + rnd() * 1.3) * 10) / 10,
    twinkle: i % 4 === 0,
    delay: -Math.round(rnd() * 60) / 10,
  }));
})();

/** Full-viewport night hero: stars, glowing stadium, scoreboard reading the inning and score state. */
export function HeroScene({ state = 'ordinary', cycle = false, cycleMs = 4500, className, children }: HeroSceneProps) {
  const reduced = useReducedMotion();
  const [cycled, setCycled] = useState<ScoreState>(state);
  const [paused, setPaused] = useState(false);
  const cycling = cycle && !reduced && !paused;

  useEffect(() => {
    if (!cycling) return;
    const t = setInterval(() => {
      setCycled((c) => ORDER[(ORDER.indexOf(c) + 1) % ORDER.length]);
    }, cycleMs);
    return () => clearInterval(t);
  }, [cycling, cycleMs]);

  const current = cycle && !reduced ? cycled : state;
  const score = SCORES[current];

  const sections = useMemo(
    () =>
      LEAVING[current].map((leaving): SectionState => ({ state: (leaving ? 'emptying' : 'full') as CrowdState })) as unknown as readonly [
        SectionState,
        SectionState,
        SectionState,
      ],
    [current],
  );

  return (
    <section className={[styles.hero, className].filter(Boolean).join(' ')} aria-label="Bottom of the 7th at a night game">
      <svg className={styles.sky} viewBox="0 0 1200 700" preserveAspectRatio="xMidYMin slice" aria-hidden="true" focusable="false">
        {STARS.map((s, i) => (
          <circle
            key={i}
            cx={s.x}
            cy={s.y}
            r={s.r}
            fill="var(--c-white)"
            opacity={0.35 + s.r * 0.25}
            className={s.twinkle ? styles.twinkle : undefined}
            style={s.twinkle ? { animationDelay: `${s.delay}s` } : undefined}
          />
        ))}
      </svg>
      <div className={styles.horizon} aria-hidden="true" />
      <div className={styles.scrim} aria-hidden="true" />
      <div className={styles.content}>{children}</div>
      <p className={styles.chip} aria-hidden="true">
        <span>Bottom 7</span>
        <span aria-hidden="true">·</span>
        <span>{score.label.toLowerCase()}</span>
      </p>
      <div className={styles.stage}>
        <Stadium
          bare
          showNotToScale
          notToScaleSize="compact"
          sections={sections}
          title="Illustrated night stadium during the bottom of the 7th inning; the scoreboard shows a game score that changes between close, ordinary and blowout states"
          scoreboard={
            <Scoreboard
              live={false}
              inning="BOT 7"
              rows={[
                { label: 'Home', value: score.home, color: 'var(--c-royal-400)' },
                { label: 'Visitors', value: score.away, color: 'var(--c-white)' },
              ]}
              status={score.label}
              digits={2}
            />
          }
        />
      </div>
      {cycle && !reduced && (
        <button
          type="button"
          className={styles.pause}
          aria-pressed={paused}
          aria-label={paused ? 'Play scoreboard animation' : 'Pause scoreboard animation'}
          onClick={() => setPaused((p) => !p)}
        >
          <svg width="14" height="14" viewBox="0 0 14 14" aria-hidden="true" focusable="false" fill="currentColor">
            {paused ? <path d="M3 1.5v11l9-5.5z" /> : <path d="M2.5 1.5h3v11h-3zM8.5 1.5h3v11h-3z" />}
          </svg>
        </button>
      )}
    </section>
  );
}
