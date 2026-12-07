const MINUS = '−';

/** Formats a number as the paper prints it: integers, small-denominator fractions, else decimals. */
export function fmt(x: number, decimals = 2): string {
  if (!Number.isFinite(x)) return '—';
  const sign = x < 0 ? MINUS : '';
  const a = Math.abs(x);
  if (Math.abs(a - Math.round(a)) < 1e-9) return sign + String(Math.round(a));
  // The paper prints halves as decimals (4.5, −8.5) and other fractions as a/b (1/3, 11/5).
  if (Math.abs(a * 2 - Math.round(a * 2)) < 1e-9) return sign + a.toFixed(1);
  // Fractions only for thirds, sixths and twelfths (1/3, 2/3, 5/12), as the paper prints them;
  // anything else (4.9, 1.8, 14.8) stays a decimal.
  for (const den of [3, 6, 12]) {
    const num = a * den;
    if (Math.abs(num - Math.round(num)) < 1e-9 && Math.round(num) <= 12) return `${sign}${Math.round(num)}/${den}`;
  }
  return sign + a.toFixed(decimals).replace(/0+$/, '').replace(/\.$/, '');
}

/** Fixed decimals with a typographic minus (for expected sums like −6.10). */
export function fixed(x: number, decimals = 2): string {
  return (x < 0 ? MINUS : '') + Math.abs(x).toFixed(decimals);
}

export function tuple(xs: readonly number[]): string {
  return `(${xs.map((x) => fmt(x)).join(', ')})`;
}
