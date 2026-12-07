import { describe, expect, it } from 'vitest';
import {
  adjustPath,
  allProfiles,
  bestResponseStep,
  classifyRegime,
  displacementField,
  expectedOverStates,
  expectedPayoffs,
  gainFromSwitching,
  graceDeviate,
  graceFollow,
  groupTotal,
  isPureNash,
  nashMap,
  numLeavers,
  oneLeaverBeatsTwo,
  paramsFor,
  payoff,
  pureEquilibria,
  PAPER_PROBS,
  regret,
  repeatedGameThreshold,
  safetyValue,
  singlePopulationGain,
  solveEquilibria,
  symmetricMixedQ,
  validateParams,
  variableTParamsFor,
} from '@/lib/game';
import type { GameParams, Profile, ScoreState } from '@/lib/types';

const close = paramsFor('close');
const ordinary = paramsFor('ordinary');
const blowout = paramsFor('blowout');
const P = (s: string) => s.split('') as unknown as Profile;
const key = (p: Profile) => p.join('');

function mulberry32(a: number) {
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

describe('payoffs (Table 3)', () => {
  it('stayer gets V - T, leaver gets -t(k)', () => {
    expect(payoff(P('SSS'), ordinary)).toEqual([-3, -3, -3]);
    expect(payoff(P('LSS'), ordinary)).toEqual([-1, -3, -3]);
    expect(payoff(P('LLS'), ordinary)).toEqual([-4, -4, -3]);
    expect(payoff(P('LLL'), ordinary)).toEqual([-7, -7, -7]);
    expect(payoff(P('SLS'), blowout)).toEqual([-5, -1, -5]);
    expect(payoff(P('LSL'), blowout)).toEqual([-4, -5, -4]);
  });
  it('stayer payoffs are 0 / -3 / -5', () => {
    expect([close, ordinary, blowout].map((p) => payoff(P('SSS'), p)[0])).toEqual([0, -3, -5]);
  });
  it('has 8 profiles', () => expect(allProfiles()).toHaveLength(8));
});

describe('pure equilibria', () => {
  it('0 / 1 / 2 leavers', () => {
    expect(pureEquilibria(close).map(key)).toEqual(['SSS']);
    expect(pureEquilibria(ordinary).map(key).sort()).toEqual(['LSS', 'SLS', 'SSL']);
    expect(pureEquilibria(blowout).map(key).sort()).toEqual(['LLS', 'LSL', 'SLL']);
  });
  it('switching gains from the paper', () => {
    // ordinary: one leaver gets -1, a second would get -4 (< -3)
    expect(gainFromSwitching(1, P('LSS'), ordinary).gain).toBe(-1);
    expect(gainFromSwitching(0, P('SSS'), ordinary).gain).toBe(2);
    // blowout: second leaver gets -4 (> -5), a third would get -7 (< -5)
    expect(gainFromSwitching(1, P('LSS'), blowout).gain).toBe(1);
    expect(gainFromSwitching(2, P('LLS'), blowout).gain).toBe(-2);
    expect(gainFromSwitching(0, P('LLS'), blowout).gain).toBe(-1);
  });
  it('close game: S strictly dominant', () => {
    for (const p of allProfiles()) {
      for (const i of [0, 1, 2] as const) {
        if (p[i] === 'S') expect(gainFromSwitching(i, p, close).gain).toBeLessThan(0);
      }
    }
  });
});

describe('best-response dynamics', () => {
  it('ordinary from SSS: section 1 leaves, then equilibrium', () => {
    const s1 = bestResponseStep(P('SSS'), ordinary);
    expect(key(s1.profile)).toBe('LSS');
    expect(s1.switched?.player).toBe(0);
    expect(bestResponseStep(s1.profile, ordinary).switched).toBeNull();
  });
  it('blowout from SSS: section 1 leaves, then section 2, then equilibrium', () => {
    expect(adjustPath(P('SSS'), blowout).map(key)).toEqual(['SSS', 'LSS', 'LLS']);
  });
  it('largest gain moves first', () => {
    // blowout LLL: everyone would gain 2 by staying (-5 vs -7) -> lowest index
    const r = bestResponseStep(P('LLL'), blowout);
    expect(key(r.profile)).toBe('SLL');
  });
  it('close game from LLL ends at SSS', () => {
    const path = adjustPath(P('LLL'), close);
    expect(key(path[path.length - 1])).toBe('SSS');
  });
});

describe('mixed equilibria (Table 7)', () => {
  const byKind = (params: GameParams) => {
    const r = solveEquilibria(params);
    const g: Record<string, typeof r.all> = {};
    for (const e of r.all) (g[e.kind] ??= []).push(e);
    return { r, g };
  };

  it('close: only (0,0,0)', () => {
    const { r } = byKind(close);
    expect(r.all).toHaveLength(1);
    expect(r.all[0].q).toEqual([0, 0, 0]);
    expect(r.all[0].sum).toBe(0);
    expect(r.symmetricQ).toBe(0);
    expect(r.notes).toEqual([]);
  });

  it('ordinary: 3 pure, 3 partly mixed, 1 fully mixed', () => {
    const { r, g } = byKind(ordinary);
    expect(r.all).toHaveLength(7);
    expect(g['pure']).toHaveLength(3);
    for (const e of g['pure']) {
      expect([...e.payoffs].sort((a, b) => a - b)).toEqual([-3, -3, -1]);
      expect(e.sum).toBe(-7);
    }
    expect(g['partly-mixed']).toHaveLength(3);
    for (const e of g['partly-mixed']) {
      expect([...e.q].sort((a, b) => a - b).map((x) => +x.toFixed(9))).toEqual([0, +(2 / 3).toFixed(9), +(2 / 3).toFixed(9)]);
      e.payoffs.forEach((u) => expect(u).toBeCloseTo(-3, 9));
      expect(e.sum).toBeCloseTo(-9, 9);
    }
    expect(g['fully-mixed']).toHaveLength(1);
    g['fully-mixed'][0].q.forEach((x) => expect(x).toBeCloseTo(1 / 3, 9));
    g['fully-mixed'][0].payoffs.forEach((u) => expect(u).toBeCloseTo(-3, 9));
    expect(r.symmetricQ).toBeCloseTo(1 / 3, 12);
    expect(r.bestEquilibriumSum).toBe(-7);
  });

  it('blowout: 3 pure, 3 partly mixed (1,1/3,1/3), 1 fully mixed 2/3', () => {
    const { r, g } = byKind(blowout);
    expect(r.all).toHaveLength(7);
    for (const e of g['pure']) {
      expect([...e.payoffs].sort((a, b) => a - b)).toEqual([-5, -4, -4]);
      expect(e.sum).toBe(-13);
    }
    expect(g['pure']).toHaveLength(3);
    expect(g['partly-mixed']).toHaveLength(3);
    for (const e of g['partly-mixed']) {
      expect([...e.q].sort((a, b) => a - b).map((x) => +x.toFixed(9))).toEqual([+(1 / 3).toFixed(9), +(1 / 3).toFixed(9), 1]);
      expect([...e.payoffs].sort((a, b) => b - a).map((x) => +x.toFixed(9))).toEqual([-3, -5, -5]);
      expect(e.sum).toBeCloseTo(-13, 9);
    }
    expect(g['fully-mixed']).toHaveLength(1);
    g['fully-mixed'][0].q.forEach((x) => expect(x).toBeCloseTo(2 / 3, 9));
    expect(g['fully-mixed'][0].sum).toBeCloseTo(-15, 9);
    expect(r.symmetricQ).toBeCloseTo(2 / 3, 12);
    expect(r.bestEquilibriumSum).toBeCloseTo(-13, 9);
  });

  it('P3 checks of section 4.2: -5 and -3', () => {
    // ordinary (2/3,2/3,0): P3 leaving gives -5, staying -3
    const o = expectedPayoffs([2 / 3, 2 / 3, 1], ordinary);
    expect(o[2]).toBeCloseTo(-5, 9);
    // blowout (1/3,1/3,1): P3 leaving gives -3, staying -5
    const b = expectedPayoffs([1 / 3, 1 / 3, 1], blowout);
    expect(b[2]).toBeCloseTo(-3, 9);
  });

  it('q = (T - V - 1)/6 for evenly spaced t', () => {
    for (const V of [0, 1, 2, 3, 4, 5.5]) {
      const T = 6;
      const q = symmetricMixedQ({ V, T, t: [1, 4, 7] });
      const expected = (T - V - 1) / 6;
      if (expected > 0 && expected < 1) expect(q).toBeCloseTo(expected, 12);
      else expect(q).toBeNull();
    }
    expect(symmetricMixedQ(close)).toBeNull();
  });

  it('no interior solution for T - V > t(3) or < t(1)', () => {
    expect(symmetricMixedQ({ V: -2, T: 6, t: [1, 4, 7] })).toBeNull();
    expect(symmetricMixedQ({ V: 7, T: 6, t: [1, 4, 7] })).toBeNull();
  });

  it('uneven t: quadratic symmetric q has zero regret', () => {
    const params: GameParams = { V: 2, T: 6, t: [1, 3, 7] };
    const q = symmetricMixedQ(params)!;
    expect(q).not.toBeNull();
    expect(regret([q, q, q], params)).toBeLessThan(1e-9);
    const exact = (4 - Math.sqrt(40)) / -4;
    expect(q).toBeCloseTo(exact, 12);
  });

  it('tie T - V = t(2): regime.tie and notes', () => {
    const params: GameParams = { V: 2, T: 6, t: [1, 4, 7] };
    const r = solveEquilibria(params);
    expect(r.regime.tie).toBe(true);
    expect(r.regime.leavers).toBeNull();
    expect(r.notes.length).toBeGreaterThan(0);
    expect(r.notes.join(' ')).toMatch(/t\(2\)/);
    // pure profiles with 1 and 2 leavers are both equilibria (ties = no gain)
    expect(pureEquilibria(params).map(numLeavers).sort()).toEqual([1, 1, 1, 2, 2, 2]);
  });

  it('every equilibrium returned has regret < 1e-9 (random generic params)', () => {
    const rnd = mulberry32(7);
    for (let n = 0; n < 300; n++) {
      const t1 = 0.5 + rnd() * 2;
      const t2 = t1 + 0.2 + rnd() * 4;
      const t3 = t2 + 0.2 + rnd() * 4;
      const T = t1 + 0.5 + rnd() * 8;
      const V = rnd() * 8;
      const params: GameParams = { V, T, t: [t1, t2, t3] };
      const r = solveEquilibria(params);
      expect(r.all.length).toBeGreaterThan(0); // Nash: always at least one
      for (const e of r.all) expect(regret(e.q, params)).toBeLessThan(1e-9);
    }
  });
});

describe('safety value', () => {
  it('0 / -3 / -5', () => {
    expect(safetyValue(close)).toBe(0);
    expect(safetyValue(ordinary)).toBe(-3);
    expect(safetyValue(blowout)).toBe(-5);
  });
  it('mixers get exactly the safety value', () => {
    for (const p of [ordinary, blowout]) {
      const q = symmetricMixedQ(p)!;
      expect(expectedPayoffs([q, q, q], p)[0]).toBeCloseTo(safetyValue(p), 9);
    }
  });
  it('general case: V - T < -t(3) makes leaving the safe choice', () => {
    expect(safetyValue({ V: -2, T: 6, t: [1, 4, 7] })).toBeCloseTo(-7, 9);
  });
});

describe('regimes (Table 9)', () => {
  it('base states', () => {
    expect(classifyRegime(close).leavers).toBe(0);
    expect(classifyRegime(ordinary).leavers).toBe(1);
    expect(classifyRegime(blowout).leavers).toBe(2);
    expect(classifyRegime({ V: -2, T: 6, t: [1, 4, 7] }).leavers).toBe(3);
    expect(classifyRegime(ordinary).label).toBe('t(1) < T - V < t(2)');
    expect(classifyRegime(blowout).costOfStaying).toBe(5);
  });
  it('invalid order is flagged', () => {
    const r = classifyRegime({ V: 3, T: 6, t: [4, 1, 7] });
    expect(r.leavers).toBeNull();
    expect(validateParams({ V: 3, T: 6, t: [4, 1, 7] }).length).toBeGreaterThan(0);
  });
  it('paper values are warning-free', () => {
    for (const p of [close, ordinary, blowout]) expect(validateParams(p)).toEqual([]);
  });
  it('random params with the same order of payoffs keep the number of leavers', () => {
    const rnd = mulberry32(42);
    for (let n = 0; n < 400; n++) {
      const t1 = 0.5 + rnd() * 2;
      const t2 = t1 + 0.3 + rnd() * 4;
      const t3 = t2 + 0.3 + rnd() * 4;
      const ts = [-Infinity, t1, t2, t3, Infinity];
      const k = Math.floor(rnd() * 4);
      const lo = Math.max(ts[k], -5);
      const hi = Math.min(ts[k + 1], t3 + 5);
      const c = lo + (0.05 + 0.9 * rnd()) * (hi - lo);
      const T = 3 + rnd() * 10;
      const params: GameParams = { V: T - c, T, t: [t1, t2, t3] };
      const eq = pureEquilibria(params);
      expect(classifyRegime(params).leavers).toBe(k);
      expect(eq.length).toBe(k === 0 || k === 3 ? 1 : 3);
      for (const p of eq) expect(numLeavers(p)).toBe(k);
      for (const p of eq)
        for (const i of [0, 1, 2] as const) expect(gainFromSwitching(i, p, params).gain).toBeLessThanOrEqual(1e-9);
      // non-equilibria have a profitable switch
      const eqKeys = new Set(eq.map(key));
      for (const p of allProfiles())
        if (!eqKeys.has(key(p))) expect(isPureNash(p, params)).toBe(false);
    }
  });
  it('adjustPath always terminates at a pure equilibrium', () => {
    const rnd = mulberry32(99);
    for (let n = 0; n < 300; n++) {
      const t1 = 0.5 + rnd() * 2;
      const t2 = t1 + 0.1 + rnd() * 4;
      const t3 = t2 + 0.1 + rnd() * 4;
      const params: GameParams = { V: rnd() * 8, T: t1 + 0.5 + rnd() * 8, t: [t1, t2, t3] };
      for (const p of allProfiles()) {
        const path = adjustPath(p, params);
        expect(path.length).toBeLessThanOrEqual(5);
        expect(isPureNash(path[path.length - 1], params)).toBe(true);
      }
    }
  });
});

describe('group totals (Table 8)', () => {
  const table: Record<ScoreState, number[]> = {
    close: [0, -1, -8, -21],
    ordinary: [-9, -7, -11, -21],
    blowout: [-15, -11, -13, -21],
  };
  for (const s of ['close', 'ordinary', 'blowout'] as const) {
    it(s, () => {
      const p = paramsFor(s);
      [0, 1, 2, 3].forEach((k) => expect(groupTotal(k as 0 | 1 | 2 | 3, p)).toBe(table[s][k]));
      expect(solveEquilibria(p).groupTotalByLeavers).toEqual(table[s]);
    });
  }
  it('expected sums -6.1 (best eq) and -7.5 (symmetric eq)', () => {
    const best = { close: 0, ordinary: -7, blowout: -13 };
    expect(expectedOverStates(best, PAPER_PROBS)).toBeCloseTo(-6.1, 12);
    const sym = { close: 0, ordinary: -9, blowout: -15 };
    expect(expectedOverStates(sym, PAPER_PROBS)).toBeCloseTo(-7.5, 12);
    expect(expectedOverStates({ close: 0, ordinary: -3, blowout: -5 }, PAPER_PROBS)).toBeCloseTo(-2.5, 12);
  });
  it('one leaver beats two iff T - V < 2t(2) - t(1)', () => {
    expect(oneLeaverBeatsTwo(blowout)).toBe(true);
    expect(oneLeaverBeatsTwo({ V: -4, T: 6, t: [1, 4, 7] })).toBe(false); // T-V = 10 > 7
    const rnd = mulberry32(5);
    for (let n = 0; n < 200; n++) {
      const t1 = 1 + rnd() * 2;
      const t2 = t1 + 0.2 + rnd() * 3;
      const t3 = t2 + 0.2 + rnd() * 3;
      const params: GameParams = { V: rnd() * 8, T: 2 + rnd() * 8, t: [t1, t2, t3] };
      expect(oneLeaverBeatsTwo(params)).toBe(groupTotal(1, params) > groupTotal(2, params));
    }
  });
});

describe('stability (section 5.5)', () => {
  it('equilibria are fixed points of the map B', () => {
    for (const p of [ordinary, blowout])
      for (const e of solveEquilibria(p).all) {
        const b = nashMap(e.q, p);
        b.forEach((x, i) => expect(x).toBeCloseTo(e.q[i], 9));
      }
  });
  it('displacement field has n*n points and zero at fixed points', () => {
    const f = displacementField(ordinary, 7);
    expect(f).toHaveLength(49);
    const corner = f.find((d) => d.x === 0 && d.y === 1)!; // (0,0,1) is a PNE
    expect(Math.hypot(corner.dx, corner.dy)).toBeLessThan(1e-12);
  });
  it('mixed equilibria are unstable: pushing away leads to the PNE', () => {
    let q: [number, number, number] = [2 / 3 + 0.01, 2 / 3, 0];
    for (let i = 0; i < 20000; i++) q = [...nashMap(q, ordinary)] as [number, number, number];
    expect(Math.abs(q[0] - 1) < 0.01 || Math.abs(q[1] - 1) < 0.01).toBe(true);
  });
  it('single-population gain 2 - 6q and 4 - 6q', () => {
    for (const q of [0, 0.2, 1 / 3, 0.5, 2 / 3, 1]) {
      expect(singlePopulationGain(q, ordinary)).toBeCloseTo(2 - 6 * q, 12);
      expect(singlePopulationGain(q, blowout)).toBeCloseTo(4 - 6 * q, 12);
    }
    expect(singlePopulationGain(1 / 3, ordinary)).toBeCloseTo(0, 12);
    expect(singlePopulationGain(2 / 3, blowout)).toBeCloseTo(0, 12);
  });
});

describe('repeated game (section 5.6)', () => {
  it('threshold rounds to 0.473 and solves w^3 + 4w^2 - 1 = 0', () => {
    const w = repeatedGameThreshold();
    expect(w.toFixed(3)).toBe('0.473');
    expect(w ** 3 + 4 * w ** 2 - 1).toBeCloseTo(0, 12);
  });
  it('F >= C iff w^3 + 4w^2 - 1 >= 0', () => {
    for (const w of [0.05, 0.2, 0.4, 0.47, 0.4728, 0.473, 0.5, 0.7, 0.9, 0.99]) {
      expect(graceFollow(w) >= graceDeviate(w)).toBe(w ** 3 + 4 * w ** 2 - 1 >= 0);
    }
  });
  it('F = C at the threshold', () => {
    const w = repeatedGameThreshold();
    expect(graceFollow(w)).toBeCloseTo(graceDeviate(w), 9);
  });
});

describe('extension: T depends on number of stayers (section 7)', () => {
  const o = variableTParamsFor('ordinary');
  const b = variableTParamsFor('blowout');
  const c = variableTParamsFor('close');
  it('ordinary: pure equilibria still have one leaver', () => {
    expect(pureEquilibria(o).map(numLeavers)).toEqual([1, 1, 1]);
  });
  it('ordinary: fully mixed q = 1/5, payoff -11/5 = safety value', () => {
    expect(symmetricMixedQ(o)).toBeCloseTo(1 / 5, 12);
    const q = 0.2;
    expectedPayoffs([q, q, q], o).forEach((u) => expect(u).toBeCloseTo(-11 / 5, 12));
    expect(safetyValue(o)).toBeCloseTo(-11 / 5, 12);
    expect(regret([q, q, q], o)).toBeLessThan(1e-9);
  });
  it('blowout: pure equilibria have one leaver, which is the coalition best', () => {
    expect(pureEquilibria(b).map(numLeavers)).toEqual([1, 1, 1]);
    const tot = [0, 1, 2, 3].map((k) => groupTotal(k as 0 | 1 | 2 | 3, b));
    expect(Math.max(...tot)).toBe(tot[1]);
  });
  it('close: everyone stays with sum 0, one leaver would give -1 + 2 + 2 = 3', () => {
    expect(pureEquilibria(c).map(key)).toEqual(['SSS']);
    expect(groupTotal(0, c)).toBe(0);
    expect(groupTotal(1, c)).toBe(3);
  });
  it('equilibria have zero regret', () => {
    for (const p of [o, b, c]) for (const e of solveEquilibria(p).all) expect(regret(e.q, p)).toBeLessThan(1e-9);
  });
});
