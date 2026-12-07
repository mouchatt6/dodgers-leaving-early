'use client';

import { useId, type ReactNode } from 'react';
import type { PlayerIndex } from '@/lib/types';
import {
  BEACON_ANCHORS,
  BOWL,
  FEEDERS,
  GATE_POINTS,
  LIGHT_TOWERS,
  LOTS,
  ROADS,
  ROAD_WIDTH,
  SCOREBOARD_SLOT,
  SECTION_BADGES,
  STADIUM_VIEWBOX,
  STADIUM_VIEWBOX_STRING,
  TOWER_HEIGHT,
  rowLines,
  sectorPath,
} from './geometry';
import styles from './Stadium.module.css';

export type CrowdState = 'full' | 'emptying' | 'empty';
export interface SectionState {
  state: CrowdState;
  highlight?: boolean;
}
export type GateState = 'open' | 'closed' | 'capped';

export interface StadiumProps {
  sections: readonly [SectionState, SectionState, SectionState];
  /** Rendered in a foreignObject over the center-field slot (see SCOREBOARD_SLOT). */
  scoreboard?: ReactNode;
  gates?: { early: GateState; main: 'open' };
  /** Sections whose lots show a rotating "LEAVE NOW" beacon. */
  signal?: readonly PlayerIndex[];
  showNotToScale?: boolean;
  /** 'compact' for large renderings (the hero), where the default badge would dominate. */
  notToScaleSize?: 'default' | 'compact';
  /** Drop the ground rectangle so the scene sits on a page-level sky. */
  bare?: boolean;
  className?: string;
  title?: string;
  desc?: string;
  /** Overlay layer in viewBox coordinates (cars, labels). */
  children?: ReactNode;
}

const SECTION_VARS = ['var(--c-section-1)', 'var(--c-section-2)', 'var(--c-section-3)'] as const;
const BASE_OPACITY: Record<CrowdState, number> = { full: 0.92, emptying: 0.62, empty: 0.22 };
const DOT_OPACITY: Record<CrowdState, number> = { full: 1, emptying: 0.45, empty: 0 };
const LOT_CARS_OPACITY: Record<CrowdState, number> = { full: 1, emptying: 0.5, empty: 0.1 };
const SECTIONS = [0, 1, 2] as const;

const ELLIPSE = (rx: number, ry: number, dy = 0) => ({ cx: BOWL.cx, cy: BOWL.cy + dy, rx, ry });

/** Original 3/4 top-down night stadium. All art is SVG drawn from scratch. */
export function Stadium({
  sections,
  scoreboard,
  gates,
  signal = [],
  showNotToScale = true,
  notToScaleSize = 'default',
  bare = false,
  className,
  title = 'Illustrated night stadium with three seating sections, parking lots, and two exit roads',
  desc,
  children,
}: StadiumProps) {
  const uid = useId().replace(/:/g, '');
  const id = (n: string) => `${n}-${uid}`;
  const { cx, cy, inner, outer, facade } = BOWL;

  return (
    <svg
      className={[styles.svg, className].filter(Boolean).join(' ')}
      viewBox={STADIUM_VIEWBOX_STRING}
      role="img"
      aria-labelledby={id('t')}
      aria-describedby={desc ? id('d') : undefined}
      preserveAspectRatio="xMidYMid meet"
    >
      <title id={id('t')}>{title}</title>
      {desc && <desc id={id('d')}>{desc}</desc>}
      <defs>
        <linearGradient id={id('ground')} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="var(--c-night-800)" />
          <stop offset="1" stopColor="var(--c-night-900)" />
        </linearGradient>
        <radialGradient id={id('glow')}>
          <stop offset="0" stopColor="var(--c-light-300)" stopOpacity="0.9" />
          <stop offset="0.35" stopColor="var(--c-light-400)" stopOpacity="0.35" />
          <stop offset="1" stopColor="var(--c-light-400)" stopOpacity="0" />
        </radialGradient>
        <radialGradient id={id('fieldlight')}>
          <stop offset="0" stopColor="var(--c-light-300)" stopOpacity="0.28" />
          <stop offset="1" stopColor="var(--c-light-300)" stopOpacity="0" />
        </radialGradient>
        <radialGradient id={id('brake')}>
          <stop offset="0" stopColor="var(--c-brake-500)" stopOpacity="0.7" />
          <stop offset="1" stopColor="var(--c-brake-500)" stopOpacity="0" />
        </radialGradient>
        <clipPath id={id('field')}>
          <ellipse {...ELLIPSE(inner.rx, inner.ry)} />
        </clipPath>
        <pattern id={id('crowd')} width="9" height="9" patternUnits="userSpaceOnUse">
          <circle cx="2" cy="2.2" r="1.5" fill="#050b1f" opacity="0.55" />
          <circle cx="6.5" cy="6.4" r="1.5" fill="#ffffff" opacity="0.55" />
          <circle cx="6.6" cy="1.6" r="0.9" fill="#050b1f" opacity="0.35" />
        </pattern>
        <pattern id={id('lotcars')} width="26" height="22" patternUnits="userSpaceOnUse">
          <rect x="3" y="3" width="8" height="14" rx="2.4" fill="#4a82ec" opacity="0.55" />
          <rect x="15" y="3" width="8" height="14" rx="2.4" fill="#e8eefc" opacity="0.5" />
        </pattern>
        <pattern id={id('stalls')} width="13" height="22" patternUnits="userSpaceOnUse">
          <rect x="0" y="0" width="1" height="22" fill="#a9b4d0" opacity="0.25" />
        </pattern>
        <filter id={id('soft')} x="-20%" y="-20%" width="140%" height="140%">
          <feGaussianBlur stdDeviation="5" />
        </filter>
      </defs>

      {bare && <ellipse cx={600} cy={490} rx={620} ry={490} fill="#050b1f" opacity={0.55} />}
      {!bare && <rect width={STADIUM_VIEWBOX.width} height={STADIUM_VIEWBOX.height} fill={`url(#${id('ground')})`} />}

      {/* Roads */}
      <g fill="none" strokeLinecap="butt">
        {FEEDERS.map((d, i) => (
          <g key={i}>
            <path d={d} stroke="#3b4f9a" strokeWidth={ROAD_WIDTH['feeder-1'] + 4} />
            <path d={d} stroke="#2a3b7a" strokeWidth={ROAD_WIDTH['feeder-1']} />
          </g>
        ))}
        {(['main', 'early'] as const).map((k) => (
          <g key={k}>
            <path d={ROADS[k]} stroke="#3b4f9a" strokeWidth={ROAD_WIDTH[k] + 6} />
            <path d={ROADS[k]} stroke="#2a3b7a" strokeWidth={ROAD_WIDTH[k]} />
            {k === 'main' && (
              <path d={ROADS.main} stroke="#5d6b99" strokeWidth={2} strokeDasharray="16 14" opacity={0.55} transform="translate(0 -14)" />
            )}
            {k === 'main' && (
              <path d={ROADS.main} stroke="#5d6b99" strokeWidth={2} strokeDasharray="16 14" opacity={0.55} transform="translate(0 14)" />
            )}
            <path d={ROADS[k]} stroke="var(--c-light-400)" strokeWidth={2.4} strokeDasharray="16 14" opacity={k === 'early' ? 0.7 : 0.0} />
          </g>
        ))}
        <circle cx={600} cy={730} r={36} fill="#2a3b7a" stroke="#0c1431" strokeWidth={3} />
      </g>

      {/* Road labels */}
      <g className={styles.roadLabel}>
        <text x={150} y={950} textAnchor="middle">EARLY EXIT</text>
        <text x={1050} y={950} textAnchor="middle">MAIN EXIT</text>
      </g>

      {/* Parking lots */}
      {SECTIONS.map((i) => {
        const lot = LOTS[i];
        const st = sections[i].state;
        return (
          <g key={i}>
            <rect x={lot.x} y={lot.y} width={lot.width} height={lot.height} rx={14} fill="#111d45" stroke={SECTION_VARS[i]} strokeOpacity={0.6} strokeWidth={2.5} />
            <rect x={lot.x + 6} y={lot.y + 6} width={lot.width - 12} height={lot.height - 12} rx={10} fill={`url(#${id('stalls')})`} />
            <rect
              x={lot.x + 6}
              y={lot.y + 6}
              width={lot.width - 12}
              height={lot.height - 12}
              rx={10}
              fill={`url(#${id('lotcars')})`}
              style={{ opacity: LOT_CARS_OPACITY[st], transition: 'opacity var(--dur-slow) var(--ease-out)' }}
            />
            {/* Lots 1 and 3 are labeled above, flush with their outer edge, clear of the lower light towers. */}
            <text
              x={i === 0 ? lot.x : i === 1 ? lot.x - 12 : lot.x + lot.width}
              y={i === 1 ? lot.y + lot.height / 2 + 12 : lot.y - 14}
              textAnchor={i === 0 ? 'start' : 'end'}
              className={styles.lotLabel}
              fill={SECTION_VARS[i]}
            >
              {`LOT ${i + 1}`}
            </text>
          </g>
        );
      })}

      {/* Facade (the near wall of the bowl) and concourse */}
      <path
        d={`M ${cx - outer.rx} ${cy} A ${outer.rx} ${outer.ry} 0 0 0 ${cx + outer.rx} ${cy} L ${cx + outer.rx} ${cy + facade} A ${outer.rx} ${outer.ry} 0 0 1 ${cx - outer.rx} ${cy + facade} Z`}
        fill="#16245a"
      />
      <ellipse {...ELLIPSE(outer.rx + 8, outer.ry + 8)} fill="#0c1431" />
      <ellipse {...ELLIPSE(outer.rx, outer.ry)} fill="#0c1431" stroke="#2c3f86" strokeWidth={2} />

      {/* Seating sections */}
      {SECTIONS.map((i) => {
        const { state, highlight } = sections[i];
        const d = sectorPath(i);
        const tr = 'opacity var(--dur-slow) var(--ease-out)';
        return (
          <g key={i} data-section={i + 1} data-state={state}>
            <path d={d} fill="#111d45" />
            <path d={d} fill={SECTION_VARS[i]} style={{ opacity: BASE_OPACITY[state], transition: tr }} />
            <path d={d} fill={`url(#${id('crowd')})`} style={{ opacity: DOT_OPACITY[state], transition: tr }} />
            <path d={rowLines(i)} fill="none" stroke="#050b1f" strokeOpacity={0.45} strokeWidth={1.5} />
            {highlight && (
              <>
                <path d={d} fill="none" stroke="var(--c-white)" strokeWidth={9} opacity={0.45} filter={`url(#${id('soft')})`} />
                <path d={d} fill="none" stroke="var(--c-white)" strokeWidth={3.5} strokeLinejoin="round" />
              </>
            )}
            <g transform={`translate(${SECTION_BADGES[i].x} ${SECTION_BADGES[i].y})`}>
              <circle r={21} fill="#050b1f" stroke="var(--c-white)" strokeWidth={2.5} />
              <text y={9} textAnchor="middle" className={styles.badge}>{i + 1}</text>
            </g>
          </g>
        );
      })}

      {/* Field */}
      <ellipse {...ELLIPSE(inner.rx + 5, inner.ry + 5)} fill="#8a5a38" />
      <ellipse {...ELLIPSE(inner.rx, inner.ry)} fill="var(--c-field-600)" />
      <g clipPath={`url(#${id('field')})`}>
        {Array.from({ length: 9 }, (_, k) => (
          <rect key={k} x={cx - inner.rx + k * 52} y={cy - inner.ry} width={26} height={inner.ry * 2} fill="var(--c-field-500)" opacity={0.55} />
        ))}
        {/* foul lines */}
        <path d={`M ${cx} ${cy + 78} L ${cx + 205} ${cy - 62} M ${cx} ${cy + 78} L ${cx - 205} ${cy - 62}`} stroke="#ffffff" strokeOpacity={0.75} strokeWidth={2} fill="none" />
        {/* infield dirt */}
        <path d={`M ${cx} ${cy + 80} L ${cx + 104} ${cy + 8} L ${cx} ${cy - 54} L ${cx - 104} ${cy + 8} Z`} fill="var(--c-dirt)" />
        <path d={`M ${cx} ${cy + 50} L ${cx + 62} ${cy + 8} L ${cx} ${cy - 26} L ${cx - 62} ${cy + 8} Z`} fill="var(--c-field-600)" />
        <ellipse cx={cx} cy={cy + 12} rx={11} ry={6} fill="var(--c-dirt)" />
        <ellipse cx={cx} cy={cy + 78} rx={22} ry={11} fill="var(--c-dirt)" />
        {([[0, 78], [104, 8], [0, -54], [-104, 8]] as const).map(([dx, dy], k) => (
          <rect key={k} x={cx + dx - 5.5} y={cy + dy - 3.5} width={11} height={7} rx={1.4} fill="#ffffff" />
        ))}
      </g>
      <ellipse {...ELLIPSE(inner.rx, inner.ry)} fill={`url(#${id('fieldlight')})`} />

      {/* Scoreboard slot */}
      <g>
        <rect x={SCOREBOARD_SLOT.x + 120} y={SCOREBOARD_SLOT.y + SCOREBOARD_SLOT.height - 2} width={8} height={22} fill="#16245a" />
        <rect x={SCOREBOARD_SLOT.x + SCOREBOARD_SLOT.width - 128} y={SCOREBOARD_SLOT.y + SCOREBOARD_SLOT.height - 2} width={8} height={22} fill="#16245a" />
        {scoreboard ? (
          <foreignObject {...SCOREBOARD_SLOT}>
            <div className={styles.slot}>{scoreboard}</div>
          </foreignObject>
        ) : (
          <g>
            <rect {...SCOREBOARD_SLOT} rx={10} fill="#050b1f" stroke="var(--c-royal-500)" strokeWidth={4} />
            {Array.from({ length: 24 }, (_, k) => (
              <circle key={k} cx={SCOREBOARD_SLOT.x + 28 + (k % 12) * 31} cy={SCOREBOARD_SLOT.y + 70 + Math.floor(k / 12) * 50} r={6} fill="var(--c-segment-on)" opacity={0.3 + ((k * 7) % 5) * 0.1} />
            ))}
          </g>
        )}
      </g>

      {/* Light towers */}
      {LIGHT_TOWERS.map((t, k) => {
        const hy = t.y - TOWER_HEIGHT;
        return (
          <g key={k} className={styles.tower} style={{ animationDelay: `${k * -1.7}s` }}>
            <circle cx={t.x} cy={hy} r={92} fill={`url(#${id('glow')})`} className={styles.towerGlow} />
            <line x1={t.x} y1={t.y} x2={t.x} y2={hy + 14} stroke="#2c3f86" strokeWidth={5} />
            <ellipse cx={t.x} cy={t.y + 1} rx={11} ry={5} fill="#0c1431" />
            <rect x={t.x - 34} y={hy - 14} width={68} height={28} rx={4} fill="#0c1431" stroke="#2c3f86" strokeWidth={2} />
            {Array.from({ length: 8 }, (_, m) => (
              <circle key={m} cx={t.x - 25 + (m % 4) * 16.6} cy={hy - 6 + Math.floor(m / 4) * 12} r={4.6} fill="var(--c-light-300)" />
            ))}
          </g>
        );
      })}

      {/* Gates */}
      {gates && (
        <g>
          <Gate at={GATE_POINTS.early} width={ROAD_WIDTH.early} state={gates.early} />
          <Gate at={GATE_POINTS.main} width={ROAD_WIDTH.main} state="open" />
        </g>
      )}

      {/* Rotating early-exit signal */}
      {signal.map((i) => {
        const b = BEACON_ANCHORS[i];
        return (
          <g key={i} transform={`translate(${b.x} ${b.y})`} data-signal={i + 1}>
            <circle r={46} fill={`url(#${id('glow')})`} className={styles.towerGlow} />
            <g className={styles.rays}>
              {Array.from({ length: 8 }, (_, k) => (
                <rect key={k} x={-2} y={-38} width={4} height={16} rx={2} fill="var(--c-light-400)" transform={`rotate(${k * 45})`} />
              ))}
            </g>
            <circle r={13} fill="var(--c-light-400)" stroke="var(--c-white)" strokeWidth={3} />
            <g transform="translate(0 40)">
              <rect x={-52} y={-13} width={104} height={26} rx={13} fill="#050b1f" stroke="var(--c-light-400)" strokeWidth={2.5} />
              <text y={6} textAnchor="middle" className={styles.pill}>LEAVE NOW</text>
            </g>
          </g>
        );
      })}

      {/* Overlay layer for the interactives */}
      <g data-layer="overlay">{children}</g>

      {showNotToScale && (
        notToScaleSize === 'compact' ? (
          <g>
            <rect x={18} y={18} width={150} height={30} rx={15} fill="#050b1f" stroke="#2c3f86" strokeWidth={1.2} opacity={0.92} />
            <text x={93} y={38.5} textAnchor="middle" className={`${styles.tag} ${styles.tagCompact}`}>NOT TO SCALE</text>
          </g>
        ) : (
          <g>
            <rect x={18} y={18} width={290} height={52} rx={26} fill="#050b1f" stroke="#2c3f86" strokeWidth={1.5} opacity={0.92} />
            <text x={163} y={53} textAnchor="middle" className={styles.tag}>NOT TO SCALE</text>
          </g>
        )
      )}
    </svg>
  );
}

function Gate({ at, width, state }: { at: { x: number; y: number }; width: number; state: GateState }) {
  const post = { x: at.x, y: at.y + width / 2 + 7 };
  const full = width + 10;
  const arm = state === 'capped' ? full / 2 : full;
  const rotate = state === 'open' ? -90 : 0;
  const lamp = state === 'open' ? 'var(--good)' : state === 'capped' ? 'var(--c-light-400)' : 'var(--c-brake-500)';
  return (
    <g data-gate-state={state}>
      <g style={{ transform: `rotate(${rotate}deg)`, transformOrigin: `${post.x}px ${post.y}px`, transition: 'transform var(--dur-med) var(--ease-out)' }}>
        <line x1={post.x} y1={post.y} x2={post.x} y2={post.y - arm} stroke="#ffffff" strokeWidth={9} strokeLinecap="round" />
        <line x1={post.x} y1={post.y} x2={post.x} y2={post.y - arm} stroke="var(--c-brake-500)" strokeWidth={9} strokeDasharray="10 10" />
      </g>
      <rect x={post.x - 9} y={post.y - 4} width={18} height={20} rx={3} fill="#0c1431" stroke="#2c3f86" strokeWidth={1.5} />
      <circle cx={post.x} cy={post.y + 4} r={5} fill={lamp} />
      {state === 'closed' && (
        <>
          <path d={`M ${at.x - 24} ${at.y - width / 2 - 14} l 9 -18 l 9 18 Z`} fill="var(--c-brake-400)" />
          <path d={`M ${at.x - 24} ${at.y + width / 2 + 34} l 9 -18 l 9 18 Z`} fill="var(--c-brake-400)" />
        </>
      )}
      {state === 'capped' && <path d={`M ${at.x - 24} ${at.y + width / 2 + 34} l 9 -18 l 9 18 Z`} fill="var(--c-light-400)" />}
    </g>
  );
}

