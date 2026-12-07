'use client';

import { useMemo, useState } from 'react';
import {
  ROAD_LANES,
  ROAD_PATHS,
  ROAD_WIDTH,
  placeAlongPath,
  type RoadKey,
} from './geometry';

const BODY = ['#e8eefc', '#4a82ec', '#ffd15c', '#8d9ac0'] as const;

export interface CarProps {
  x: number;
  y: number;
  /** Direction of travel in degrees (0 = toward +x). */
  angle?: number;
  variant?: 0 | 1 | 2 | 3;
  braking?: boolean;
  /** Scale factor (1 = 20 x 10 units; the widgets use 2.4). */
  scale?: number;
}

/** Top-down car sprite, 20 x 10 units, nose toward +x. */
export function Car({ x, y, angle = 0, variant = 0, braking = false, scale = 1 }: CarProps) {
  return (
    <g transform={`translate(${x} ${y}) rotate(${angle}) scale(${scale})`} aria-hidden="true">
      {braking && <ellipse cx={-12} cy={0} rx={13} ry={8} fill="var(--c-brake-500)" opacity={0.45} />}
      <rect x={-10} y={-5} width={20} height={10} rx={3} fill={BODY[variant]} stroke="rgb(5 11 31 / 0.7)" strokeWidth={0.8} />
      <rect x={-3.5} y={-3.6} width={8} height={7.2} rx={1.8} fill="rgb(5 11 31 / 0.78)" />
      <rect x={4.2} y={-3.2} width={1.6} height={6.4} rx={0.6} fill="rgb(143 178 245 / 0.9)" />
      <rect x={8.6} y={-4.2} width={1.6} height={2.2} rx={0.6} fill="var(--c-light-300)" />
      <rect x={8.6} y={2} width={1.6} height={2.2} rx={0.6} fill="var(--c-light-300)" />
      <rect x={-10.6} y={-4.4} width={2.4} height={2.8} rx={0.6} fill={braking ? 'var(--c-brake-500)' : '#7a2330'} />
      <rect x={-10.6} y={1.6} width={2.4} height={2.8} rx={0.6} fill={braking ? 'var(--c-brake-500)' : '#7a2330'} />
    </g>
  );
}

export interface CarStreamProps {
  path: RoadKey;
  count: number;
  /** 0..1, see pointsFromLength for how it maps to positions. */
  progress: number;
  /** Closeness of cars: spacing = baseSpacing / density. Default 1. */
  density?: number;
  braking?: boolean;
  /** 'pass' cars drive through and exit; 'queue' cars pile up behind the lead. */
  mode?: 'pass' | 'queue';
  /** Spacing at density 1, in viewBox units. */
  baseSpacing?: number;
  /** Variant offset so streams do not look identical. */
  seed?: number;
  scale?: number;
}

/** Renders `count` cars along a road. Measures the path with a hidden element. */
export function CarStream({
  path,
  count,
  progress,
  density = 1,
  braking = false,
  mode = 'pass',
  baseSpacing = 44,
  seed = 0,
  scale = 2.4,
}: CarStreamProps) {
  const [el, setEl] = useState<SVGPathElement | null>(null);
  const lanes = ROAD_LANES[path];
  const laneGap = lanes > 1 ? (ROAD_WIDTH[path] - 6) / lanes : 0;
  const spacing = Math.max(baseSpacing / Math.max(0.2, density), 26 * scale) / lanes;

  const cars = useMemo(() => {
    if (!el) return [];
    return placeAlongPath(el, count, progress, spacing, mode);
  }, [el, count, progress, spacing, mode]);

  return (
    <g>
      <path ref={setEl} d={ROAD_PATHS[path]} fill="none" stroke="none" />
      {cars.map((c, i) => {
        const lane = lanes > 1 ? (i % lanes) - (lanes - 1) / 2 : 0;
        const rad = ((c.angle + 90) * Math.PI) / 180;
        const dx = Math.cos(rad) * lane * laneGap;
        const dy = Math.sin(rad) * lane * laneGap;
        return (
          <Car
            key={i}
            x={c.x + dx}
            y={c.y + dy}
            angle={c.angle}
            variant={((i * 3 + seed) % 4) as 0 | 1 | 2 | 3}
            braking={braking}
            scale={scale}
          />
        );
      })}
    </g>
  );
}
