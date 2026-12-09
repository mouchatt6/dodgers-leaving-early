import type { ScoreState } from '@/lib/types';

export interface Linescore {
  away: { abbr: string; color: string; innings: readonly number[]; r: number; h: number; e: number };
  home: { abbr: string; color: string; innings: readonly number[]; r: number; h: number; e: number };
  /** Balls, strikes, outs currently shown on the lamps. */
  count: { b: number; s: number; o: number };
  label: string;
}

/**
 * Invented, internally consistent linescores for the hero. Illustrative only: they are not
 * real games and not data from the paper. Both rows list innings 1-7; the home 7th is the
 * inning in progress (bottom of the 7th).
 */
export const LINESCORES: Record<ScoreState, Linescore> = {
  close: {
    away: { abbr: 'SF', color: '#f4f6fb', innings: [0, 1, 0, 0, 2, 0, 0], r: 3, h: 7, e: 0 },
    home: { abbr: 'LAD', color: '#1f5fd1', innings: [1, 0, 0, 2, 0, 0, 1], r: 4, h: 8, e: 1 },
    count: { b: 2, s: 1, o: 1 },
    label: 'Close game',
  },
  ordinary: {
    away: { abbr: 'TOR', color: '#f4f6fb', innings: [0, 0, 1, 0, 0, 2, 0], r: 3, h: 6, e: 1 },
    home: { abbr: 'LAD', color: '#1f5fd1', innings: [2, 0, 1, 0, 2, 0, 1], r: 6, h: 10, e: 0 },
    count: { b: 1, s: 2, o: 2 },
    label: 'Ordinary game',
  },
  blowout: {
    away: { abbr: 'NYY', color: '#f4f6fb', innings: [0, 0, 0, 1, 0, 0, 0], r: 1, h: 4, e: 2 },
    home: { abbr: 'LAD', color: '#1f5fd1', innings: [3, 0, 2, 0, 4, 1, 1], r: 11, h: 14, e: 0 },
    count: { b: 3, s: 0, o: 0 },
    label: 'Blowout',
  },
};
