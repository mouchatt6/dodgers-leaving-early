import { describe, expect, it } from 'vitest';
import { LINESCORES } from '@/components/stadium/linescores';

const sum = (a: readonly number[]) => a.reduce((x, y) => x + y, 0);

describe('hero linescores', () => {
  const expected = { close: [3, 4], ordinary: [3, 6], blowout: [1, 11] } as const;
  for (const [state, [away, home]] of Object.entries(expected)) {
    it(`${state}: innings sum to R and totals are ${home}-${away}`, () => {
      const l = LINESCORES[state as keyof typeof LINESCORES];
      expect(sum(l.away.innings)).toBe(l.away.r);
      expect(sum(l.home.innings)).toBe(l.home.r);
      expect(l.away.r).toBe(away);
      expect(l.home.r).toBe(home);
      expect(l.away.innings).toHaveLength(7);
      expect(l.home.innings).toHaveLength(7);
    });
  }
});
