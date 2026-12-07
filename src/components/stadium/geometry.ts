/**
 * Stadium geometry: one fixed viewBox, path data for the roads, anchors for the lots.
 * Everything is original, drawn from scratch; coordinates are in viewBox units.
 */

export interface Point {
  x: number;
  y: number;
}

export const STADIUM_VIEWBOX = { width: 1200, height: 980 } as const;
export const STADIUM_VIEWBOX_STRING = `0 0 ${STADIUM_VIEWBOX.width} ${STADIUM_VIEWBOX.height}`;

export const SECTION_LABELS = ['Field level', 'Loge', 'Top deck'] as const;

/** Bowl ellipses (3/4 view: ry is about 55% of rx). */
export const BOWL = {
  cx: 600,
  cy: 385,
  outer: { rx: 330, ry: 180 },
  inner: { rx: 232, ry: 122 },
  facade: 16,
} as const;

/** Angular extent of each section, degrees, screen coordinates (90 = toward the viewer). */
export const SECTION_ARCS = [
  { start: 152, end: 268 }, // Section 1: left to back-left
  { start: 32, end: 148 }, // Section 2: front
  { start: 272, end: 388 }, // Section 3: back-right to right
] as const;

const rad = (deg: number) => (deg * Math.PI) / 180;
const ep = (rx: number, ry: number, deg: number): Point => ({
  x: BOWL.cx + rx * Math.cos(rad(deg)),
  y: BOWL.cy + ry * Math.sin(rad(deg)),
});
const f = (n: number) => Math.round(n * 10) / 10;
const P = (p: Point) => `${f(p.x)} ${f(p.y)}`;

/** Ring sector (a seating section) as an SVG path. */
export function sectorPath(i: 0 | 1 | 2, scale = { outer: 1, inner: 1 }): string {
  const { start, end } = SECTION_ARCS[i];
  const o = BOWL.outer;
  const n = BOWL.inner;
  const orx = o.rx * scale.outer;
  const ory = o.ry * scale.outer;
  const irx = n.rx * scale.inner;
  const iry = n.ry * scale.inner;
  return `M ${P(ep(orx, ory, start))} A ${f(orx)} ${f(ory)} 0 0 1 ${P(ep(orx, ory, end))} L ${P(ep(irx, iry, end))} A ${f(irx)} ${f(iry)} 0 0 0 ${P(ep(irx, iry, start))} Z`;
}

/** Concentric row lines inside a section. */
export function rowLines(i: 0 | 1 | 2, fractions: readonly number[] = [0.33, 0.66]): string {
  const { start, end } = SECTION_ARCS[i];
  return fractions
    .map((t) => {
      const rx = BOWL.inner.rx + (BOWL.outer.rx - BOWL.inner.rx) * t;
      const ry = BOWL.inner.ry + (BOWL.outer.ry - BOWL.inner.ry) * t;
      return `M ${P(ep(rx, ry, start + 1.5))} A ${f(rx)} ${f(ry)} 0 0 1 ${P(ep(rx, ry, end - 1.5))}`;
    })
    .join(' ');
}

/** Center of each section's seats (for number badges). */
export const SECTION_BADGES: readonly [Point, Point, Point] = SECTION_ARCS.map((a) => {
  const mid = (a.start + a.end) / 2;
  const rx = (BOWL.outer.rx + BOWL.inner.rx) / 2;
  const ry = (BOWL.outer.ry + BOWL.inner.ry) / 2;
  return ep(rx, ry, mid);
}) as unknown as readonly [Point, Point, Point];

/** Parking lots: one per section. */
export const LOTS = [
  { x: 30, y: 235, width: 190, height: 190 },
  { x: 450, y: 605, width: 300, height: 85 },
  { x: 980, y: 235, width: 190, height: 190 },
] as const;

/** Where each section's cars start (lot centers). */
export const LOT_ANCHORS: readonly [Point, Point, Point] = [
  { x: 125, y: 330 },
  { x: 600, y: 647 },
  { x: 1075, y: 330 },
];

/** Junction where the three feeders meet and the two exit roads fork. */
export const JUNCTION: Point = { x: 600, y: 730 };

/** Road lane paths, from the lots outward. Both run horizontally to the sides of the viewBox, with the gates well inside it. */
export const ROADS = {
  early: 'M 600 730 C 600 830 520 880 400 880 L -30 880',
  main: 'M 600 730 C 600 830 680 880 800 880 L 1230 880',
} as const;

/** Connector roads from each lot to the junction (cars start at LOT_ANCHORS[i]). */
export const FEEDERS = [
  'M 125 330 L 125 425 C 125 600 380 690 600 730',
  'M 600 647 L 600 730',
  'M 1075 330 L 1075 425 C 1075 600 820 690 600 730',
] as const;

export type RoadKey = 'early' | 'main' | 'feeder-1' | 'feeder-2' | 'feeder-3';

export const ROAD_PATHS: Readonly<Record<RoadKey, string>> = {
  early: ROADS.early,
  main: ROADS.main,
  'feeder-1': FEEDERS[0],
  'feeder-2': FEEDERS[1],
  'feeder-3': FEEDERS[2],
};

/** Road widths in viewBox units. */
export const ROAD_WIDTH: Readonly<Record<RoadKey, number>> = {
  early: 40,
  main: 92,
  'feeder-1': 26,
  'feeder-2': 26,
  'feeder-3': 26,
};

/** Number of lanes cars are spread across on each road. */
export const ROAD_LANES: Readonly<Record<RoadKey, number>> = {
  early: 1,
  main: 3,
  'feeder-1': 1,
  'feeder-2': 1,
  'feeder-3': 1,
};

/** Gate (road-mouth barrier) positions. */
export const GATE_POINTS = {
  early: { x: 300, y: 880 },
  main: { x: 900, y: 880 },
} as const;

/** Slot for the center-field scoreboard (viewBox units). */
export const SCOREBOARD_SLOT = { x: 380, y: 4, width: 440, height: 196 } as const;

/** Where the "LEAVE NOW" beacon sits for each section. */
export const BEACON_ANCHORS: readonly [Point, Point, Point] = [
  { x: 125, y: 205 },
  { x: 810, y: 647 },
  { x: 1075, y: 205 },
];

/** Light tower bases (head sits TOWER_HEIGHT above). */
export const LIGHT_TOWERS: readonly Point[] = [
  { x: 290, y: 205 },
  { x: 910, y: 205 },
  { x: 215, y: 545 },
  { x: 985, y: 545 },
];
export const TOWER_HEIGHT = 112;

export interface CarPose {
  x: number;
  y: number;
  /** degrees, direction of travel */
  angle: number;
}

/**
 * Pure placement of n cars along a path of known length.
 * mode 'pass': the lead car sits at distance progress*(L + (n-1)*spacing) - (n-1)*spacing,
 *   so progress 0 has every car still behind the start and 1 has every car past the end.
 * mode 'queue': the lead car sits at progress*L and followers queue behind it.
 * Cars off the path are omitted.
 */
export function pointsFromLength(
  pointAt: (length: number) => Point,
  total: number,
  n: number,
  progress: number,
  spacing: number,
  mode: 'pass' | 'queue' = 'pass',
): CarPose[] {
  const p = Math.min(1, Math.max(0, progress));
  const lead = mode === 'queue' ? p * total : p * (total + (n - 1) * spacing);
  const out: CarPose[] = [];
  for (let i = 0; i < n; i++) {
    const d = lead - i * spacing;
    if (d < 0 || d > total) continue;
    const a = pointAt(Math.max(0, d - 1));
    const b = pointAt(Math.min(total, d + 1));
    const c = pointAt(d);
    out.push({ x: c.x, y: c.y, angle: (Math.atan2(b.y - a.y, b.x - a.x) * 180) / Math.PI });
  }
  return out;
}

/** DOM version of pointsFromLength using an SVG path element. */
export function placeAlongPath(
  pathEl: SVGPathElement,
  n: number,
  progress: number,
  spacing: number,
  mode: 'pass' | 'queue' = 'pass',
): CarPose[] {
  const total = pathEl.getTotalLength();
  return pointsFromLength((l) => pathEl.getPointAtLength(l), total, n, progress, spacing, mode);
}
