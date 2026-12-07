'use client';

import { useId, useMemo, useState } from 'react';
import { STATE_LABELS, displacementField, paramsFor, solveEquilibria } from '@/lib/game';
import type { ScoreState } from '@/lib/types';
import { tuple } from './format';

const N = 21; // grid points per side, as in the paper's figure
const SIZE = 460;
const PAD = { l: 64, r: 20, t: 16, b: 56 };
const W = SIZE + PAD.l + PAD.r;
const H = SIZE + PAD.t + PAD.b;
const ARROW = (SIZE / (N - 1)) * 0.62;

const sx = (x: number) => PAD.l + x * SIZE;
const sy = (y: number) => PAD.t + (1 - y) * SIZE;

/** §5.5 figure: displacement field of map B on the square q1 = q2, recomputed from the library. */
export function NashField() {
  const [state, setState] = useState<Extract<ScoreState, 'ordinary' | 'blowout'>>('ordinary');
  const titleId = useId();
  const { arrows, dots } = useMemo(() => {
    const params = paramsFor(state);
    const arrows = displacementField(params, N).map((v) => {
      const len = Math.hypot(v.dx, v.dy);
      return { ...v, ux: len > 1e-9 ? v.dx / len : 0, uy: len > 1e-9 ? v.dy / len : 0, still: len <= 1e-9 };
    });
    const dots = solveEquilibria(params).all.filter((e) => Math.abs(e.q[0] - e.q[1]) < 1e-9);
    return { arrows, dots };
  }, [state]);

  return (
    <div className="nash-field">
      <div className="segmented" role="group" aria-label="Score state">
        {(['ordinary', 'blowout'] as const).map((s) => (
          <button key={s} type="button" aria-pressed={state === s} onClick={() => setState(s)}>
            {STATE_LABELS[s]} (V = {paramsFor(s).V})
          </button>
        ))}
      </div>
      <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-labelledby={titleId} className="nash-field__svg">
        <title id={titleId}>
          {`Displacement field of map B for the ${STATE_LABELS[state].toLowerCase()}. Nash equilibria in the square: ${dots
            .map((d) => tuple(d.q))
            .join(', ')}.`}
        </title>
        <defs>
          <marker id="nf-head" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="5" markerHeight="5" orient="auto-start-reverse">
            <path d="M0,0 L10,5 L0,10 z" fill="var(--c-royal-300)" />
          </marker>
        </defs>
        <rect x={sx(0)} y={sy(1)} width={SIZE} height={SIZE} fill="var(--c-night-900)" stroke="var(--border)" />
        {[0, 0.25, 0.5, 0.75, 1].map((v) => (
          <g key={v} className="nash-field__tick">
            <text x={sx(v)} y={sy(0) + 22} textAnchor="middle">
              {v.toFixed(2)}
            </text>
            <text x={sx(0) - 10} y={sy(v) + 5} textAnchor="end">
              {v.toFixed(2)}
            </text>
          </g>
        ))}
        <text className="nash-field__axis" x={sx(0.5)} y={H - 8} textAnchor="middle">
          q used by both Section 1 and Section 2 (probability of leaving)
        </text>
        <text className="nash-field__axis" transform={`translate(16 ${sy(0.5)}) rotate(-90)`} textAnchor="middle">
          q used by Section 3
        </text>
        {arrows.map((a, i) =>
          a.still ? null : (
            <line
              key={i}
              x1={sx(a.x) - (a.ux * ARROW) / 2}
              y1={sy(a.y) + (a.uy * ARROW) / 2}
              x2={sx(a.x) + (a.ux * ARROW) / 2}
              y2={sy(a.y) - (a.uy * ARROW) / 2}
              stroke="var(--c-royal-300)"
              strokeWidth={1.6}
              markerEnd="url(#nf-head)"
            />
          ),
        )}
        {dots.map((d, i) => {
          const x = sx(d.q[0]);
          const y = sy(d.q[2]);
          const right = d.q[0] < 0.5;
          const label = `${tuple(d.q)} · ${d.kind.replace('-', ' ')}`;
          return (
            <g key={i}>
              <circle cx={x} cy={y} r={8} fill="var(--c-light-400)" stroke="var(--c-night-900)" strokeWidth={2} />
              <rect
                x={right ? x + 8 : x - 14 - label.length * 7.4 - 6}
                y={y + (d.q[2] > 0.9 ? 22 : -12) - 15}
                width={label.length * 7.4 + 12}
                height={21}
                rx={4}
                fill="var(--c-night-900)"
                opacity={0.9}
              />
              <text
                className="nash-field__label"
                x={x + (right ? 14 : -14)}
                y={y + (d.q[2] > 0.9 ? 22 : -12)}
                textAnchor={right ? 'start' : 'end'}
              >
                {label}
              </text>
            </g>
          );
        })}
      </svg>
      <p className="nash-field__legend">
        All non-zero arrows are drawn at the same length to show direction only. Yellow dots are the Nash equilibria that lie in the square.
      </p>
    </div>
  );
}
