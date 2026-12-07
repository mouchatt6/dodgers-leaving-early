import type { CSSProperties } from 'react';
import type * as React from 'react';

const T = 4.5;
const H = 40;
const CELL = 22;

const hseg = (cy: number) => {
  const x0 = 4.5;
  const x1 = 17.5;
  return `${x0},${cy} ${x0 + T / 2},${cy - T / 2} ${x1 - T / 2},${cy - T / 2} ${x1},${cy} ${x1 - T / 2},${cy + T / 2} ${x0 + T / 2},${cy + T / 2}`;
};
const vseg = (cx: number, y0: number, y1: number) =>
  `${cx},${y0} ${cx + T / 2},${y0 + T / 2} ${cx + T / 2},${y1 - T / 2} ${cx},${y1} ${cx - T / 2},${y1 - T / 2} ${cx - T / 2},${y0 + T / 2}`;

const SEG: Record<string, string> = {
  a: hseg(3),
  g: hseg(20),
  d: hseg(37),
  f: vseg(3, 4.5, 18.5),
  b: vseg(19, 4.5, 18.5),
  e: vseg(3, 21.5, 35.5),
  c: vseg(19, 21.5, 35.5),
};
const MASK: Record<string, string> = {
  '0': 'abcdef', '1': 'bc', '2': 'abged', '3': 'abgcd', '4': 'fgbc',
  '5': 'afgcd', '6': 'afgedc', '7': 'abc', '8': 'abcdefg', '9': 'abcdfg',
};

export function formatSegmentValue(value: number | string): string {
  if (typeof value === 'string') return value.replace(/−/g, '-');
  if (Number.isInteger(value)) return String(value);
  return String(Math.round(value * 100) / 100);
}

export interface SegmentNumberProps {
  value: number | string;
  /** Lit-segment color (any CSS color); defaults to the scoreboard amber. */
  color?: string;
  /** CSS height of the digits. */
  height?: string;
  /** Minimum digit cells; shorter values are padded with unlit blanks on the left. */
  digits?: number;
  /** Text read by assistive tech instead of the value. */
  label?: string;
  className?: string;
}

/** Seven-segment numerals drawn as SVG. Supports digits, minus, decimal point and "/". */
export function SegmentNumber({ value, color = 'var(--c-segment-on)', height = '1.5em', digits, label, className }: SegmentNumberProps) {
  const text = formatSegmentValue(value);
  const chars = text.split('');
  const padCells = Math.max(0, (digits ?? 0) - chars.filter((c) => /[0-9-]/.test(c)).length);
  const cells: string[] = [...Array<string>(padCells).fill('_'), ...chars];

  let x = 0;
  const off: React.ReactNode[] = [];
  const on: React.ReactNode[] = [];
  cells.forEach((ch, i) => {
    let width = CELL + 3;
    const t = `translate(${x} 0)`;
    const isDigit = ch === '_' || ch === '-' || /[0-9]/.test(ch);
    if (isDigit) {
      const lit = ch === '-' ? 'g' : (MASK[ch] ?? '');
      off.push(
        <g key={i} transform={t}>
          {Object.entries(SEG).filter(([k]) => !lit.includes(k)).map(([k, pts]) => (
            <polygon key={k} points={pts} />
          ))}
        </g>,
      );
      on.push(
        <g key={i} transform={t}>
          {Object.entries(SEG).filter(([k]) => lit.includes(k)).map(([k, pts]) => (
            <polygon key={k} points={pts} />
          ))}
        </g>,
      );
    } else if (ch === '.') {
      width = 9;
      on.push(<rect key={i} x={x + 2} y={H - 7} width={5} height={5} />);
    } else if (ch === '/') {
      width = 15;
      on.push(<polygon key={i} points="9,2 13,2 5,38 1,38" transform={t} />);
    } else {
      width = 10;
    }
    x += width;
  });
  const total = Math.max(x - 3, 1);
  const style: CSSProperties = { height, width: 'auto', color, display: 'inline-block', verticalAlign: 'middle', overflow: 'visible' };
  return (
    <span className={className} style={{ display: 'inline-flex', alignItems: 'center' }}>
      <svg viewBox={`0 0 ${total} ${H}`} style={style} aria-hidden="true" focusable="false">
        <g transform="skewX(-6) translate(3 0)">
          <g fill="var(--c-segment-off)" opacity={0.7}>{off}</g>
          <g fill="currentColor" style={{ filter: 'drop-shadow(0 0 2.5px currentColor)' }}>{on}</g>
        </g>
      </svg>
      <span className="sr-only">{label ?? text.replace(/-/g, '−')}</span>
    </span>
  );
}
