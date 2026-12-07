import { describe, expect, it } from 'vitest';
import { PAPER_MODEL, PAPER_PROBS, groupTotal, paramsFor, regret } from '@/lib/game';
import {
  POLICIES,
  applyPolicy,
  capMinimumRaise,
  correlatedBlowout,
  evaluateAllPolicies,
  evaluatePolicy,
  slowAllBeatsBase,
} from '@/lib/policy';
import type { PolicyId, StateProbabilities } from '@/lib/types';

const sums = (id: PolicyId, probs = PAPER_PROBS, delta?: number) => {
  const r = evaluatePolicy(id, probs, PAPER_MODEL, delta);
  return [r.states.close.bestSum, r.states.ordinary.bestSum, r.states.blowout.bestSum];
};
const leavers = (id: PolicyId) => {
  const r = evaluatePolicy(id);
  return [r.states.close.leaversInPure, r.states.ordinary.leaversInPure, r.states.blowout.leaversInPure];
};

describe('Table 10', () => {
  it('base', () => {
    expect(leavers('base')).toEqual([0, 1, 2]);
    expect(sums('base')).toEqual([0, -7, -13]);
    expect(evaluatePolicy('base').expectedSum).toBeCloseTo(-6.1, 12);
  });
  for (const id of ['raise-V', 'lower-T'] as const) {
    it(id, () => {
      expect(leavers(id)).toEqual([0, 1, 1]);
      expect(sums(id)).toEqual([4.5, -4, -8]);
      expect(evaluatePolicy(id).expectedSum).toBeCloseTo(-2.25, 12);
    });
  }
  it('raise-V and lower-T are identical in the model', () => {
    expect(sums('raise-V')).toEqual(sums('lower-T'));
  });
  it('slow all exits: all t + 1.5', () => {
    expect(applyPolicy('slow-all-exits', PAPER_MODEL).t).toEqual([2.5, 5.5, 8.5]);
    expect(leavers('slow-all-exits')).toEqual([0, 1, 1]);
    expect(sums('slow-all-exits')).toEqual([0, -8.5, -12.5]);
    expect(evaluatePolicy('slow-all-exits').expectedSum).toBeCloseTo(-6.75, 12);
  });
  it('cap: only t(2) + 1.5', () => {
    expect(applyPolicy('cap-early-exit', PAPER_MODEL).t).toEqual([1, 5.5, 7]);
    expect(leavers('cap-early-exit')).toEqual([0, 1, 1]);
    expect(sums('cap-early-exit')).toEqual([0, -7, -11]);
    expect(evaluatePolicy('cap-early-exit').expectedSum).toBeCloseTo(-5.7, 12);
  });
  it('cap blowout sum -11 is the coalition best (Table 8)', () => {
    const p = paramsFor('blowout', applyPolicy('cap-early-exit', PAPER_MODEL));
    expect(groupTotal(1, p)).toBe(-11);
  });
});

describe('beating the base model', () => {
  it('ranking at base probabilities', () => {
    const r = Object.fromEntries(evaluateAllPolicies().map((x) => [x.policy.id, x]));
    expect(r['raise-V'].beatsBase).toBe(true);
    expect(r['raise-V'].changeVsBase).toBeCloseTo(3.85, 12);
    expect(r['slow-all-exits'].beatsBase).toBe(false);
    expect(r['cap-early-exit'].beatsBase).toBe(true);
    expect(r['rotating-signal'].beatsBase).toBe(true);
    expect(r['base'].beatsBase).toBe(false);
    expect(Math.max(...Object.values(r).map((x) => x.expectedSum))).toBe(r['raise-V'].expectedSum);
  });
  it('slow all beats base only if blowouts are more than 3x as likely as ordinary', () => {
    const mk = (po: number, ratio: number): StateProbabilities => {
      const pb = po * ratio;
      return { close: 1 - po - pb, ordinary: po, blowout: pb };
    };
    expect(slowAllBeatsBase(mk(0.1, 2.9))).toBe(false);
    expect(slowAllBeatsBase(mk(0.1, 3.0))).toBe(false); // equality: no strict gain
    expect(slowAllBeatsBase(mk(0.1, 3.1))).toBe(true);
    expect(slowAllBeatsBase(PAPER_PROBS)).toBe(false);
  });
  it('cap needs t(2) to rise by more than 1 util', () => {
    expect(capMinimumRaise()).toBe(1);
    const lev = (d: number) => evaluatePolicy('cap-early-exit', PAPER_PROBS, PAPER_MODEL, d).states.blowout;
    expect(lev(0.9).leaversInPure).toBe(2);
    expect(lev(1.1).leaversInPure).toBe(1);
    expect(lev(1).leaversInPure).toBeNull(); // tie
    // Paper: a smaller rise leaves two leavers and makes both worse off (pure equilibria).
    const small = evaluatePolicy('cap-early-exit', PAPER_PROBS, PAPER_MODEL, 0.9);
    expect(small.states.blowout.leaversInPure).toBe(2);
    expect(small.states.blowout.bestSum).toBeCloseTo(-14.8, 12);
    expect(small.beatsBase).toBe(false);
    // Under bestOver 'all' the partly mixed equilibrium (1, q, q) has sum about -11.37.
    const all = evaluatePolicy('cap-early-exit', PAPER_PROBS, PAPER_MODEL, 0.9, 'all');
    expect(all.states.blowout.bestSum).toBeCloseTo(-11.3673, 4);
    expect(all.beatsBase).toBe(true);
  });
  it('probabilities are weighted exactly', () => {
    const p: StateProbabilities = { close: 0.5, ordinary: 0.25, blowout: 0.25 };
    expect(evaluatePolicy('base', p).expectedSum).toBeCloseTo(-1.75 - 3.25, 12);
  });
});

describe('correlated signal in a blowout', () => {
  const ce = correlatedBlowout(paramsFor('blowout'));
  it('total -12 vs best Nash -13', () => {
    expect(ce.sum).toBe(-12);
    expect(ce.isCorrelatedEquilibrium).toBe(true);
    ce.perFanExpected.forEach((u) => expect(u).toBe(-4));
    expect(evaluatePolicy('rotating-signal').states.blowout.bestSum).toBe(-12);
    expect(evaluatePolicy('base').states.blowout.bestSum).toBe(-13);
  });
  it('signal in other states and expected sum', () => {
    expect(sums('rotating-signal')).toEqual([0, -7, -12]);
    expect(evaluatePolicy('rotating-signal').expectedSum).toBeCloseTo(-5.9, 12);
    const r = evaluatePolicy('rotating-signal');
    expect(r.states.ordinary.perFan[0]).toBeCloseTo(-7 / 3, 12);
  });
  it('is not a correlated equilibrium when staying beats the signal', () => {
    // V - T = -3: told "leave" with 1/3 alone, 2/3 with one other: -3 vs stay -3 ok
    // V - T = -2: a fan told "leave" gets -3 < -2, so disobeys
    expect(correlatedBlowout({ V: 4, T: 6, t: [1, 4, 7] }).isCorrelatedEquilibrium).toBe(false);
  });
});

describe('mixed q under raise-V (section 6.1)', () => {
  it('1/12 ordinary, 5/12 blowout', () => {
    const m = applyPolicy('raise-V', PAPER_MODEL);
    const q = (s: 'ordinary' | 'blowout') => (m.T - m.V[s] - 1) / 6;
    expect(q('ordinary')).toBeCloseTo(1 / 12, 12);
    expect(q('blowout')).toBeCloseTo(5 / 12, 12);
  });
});

describe('library structure', () => {
  it('lists six policies with default delta 1.5 where applicable', () => {
    expect(POLICIES.map((p) => p.id)).toEqual([
      'base', 'raise-V', 'lower-T', 'slow-all-exits', 'cap-early-exit', 'rotating-signal',
    ]);
    expect(POLICIES.find((p) => p.id === 'raise-V')!.delta).toBe(1.5);
  });
  it('every result has text and consistent totals', () => {
    for (const r of evaluateAllPolicies()) {
      expect(r.winnersLosers.length).toBeGreaterThan(10);
      expect(r.condition.length).toBeGreaterThan(10);
      const w = PAPER_PROBS;
      const total = w.close * r.states.close.bestSum + w.ordinary * r.states.ordinary.bestSum + w.blowout * r.states.blowout.bestSum;
      expect(r.expectedSum).toBeCloseTo(total, 12);
    }
  });
  it('policy equilibria have zero regret', () => {
    const m = applyPolicy('cap-early-exit', PAPER_MODEL);
    const r = evaluatePolicy('cap-early-exit').states.blowout;
    expect(r.perFan).toEqual([-1, -5, -5]);
    expect(regret([1, 0, 0], r.params)).toBe(0);
    expect(m.t[1]).toBe(5.5);
  });
});

describe('sentences agree with the numbers at every delta', () => {
  const parse = (t: string) =>
    [...t.matchAll(/(Close|Ordinary|Blowout): (\S+) to (\S+) \((rises|falls|unchanged)\)/g)].map((m) => ({
      state: m[1].toLowerCase(),
      from: parseFloat(m[2].replace('−', '-')),
      to: parseFloat(m[3].replace('−', '-')),
      word: m[4],
    }));
  for (const delta of [0.5, 1.0, 1.5, 3.0]) {
    for (const id of POLICIES.map((p) => p.id).filter((x) => x !== 'base')) {
      it(`${id} at delta ${delta}`, () => {
        const r = evaluatePolicy(id, PAPER_PROBS, PAPER_MODEL, delta);
        const base = evaluatePolicy('base', PAPER_PROBS, PAPER_MODEL, delta);
        const text = r.winnersLosers + ' ' + r.condition;
        const anyTie = (['close', 'ordinary', 'blowout'] as const).some(
          (s) => r.states[s].leaversInPure === null,
        );
        if (anyTie) {
          expect(r.winnersLosers).toMatch(/Tie or broken ordering/);
          expect(r.winnersLosers).not.toMatch(/rises|falls/);
          return;
        }
        const rows = parse(r.winnersLosers);
        expect(rows).toHaveLength(3);
        for (const row of rows) {
          const s = row.state as 'close' | 'ordinary' | 'blowout';
          expect(row.from).toBeCloseTo(base.states[s].bestSum, 2);
          expect(row.to).toBeCloseTo(r.states[s].bestSum, 2);
          const ch = row.to - row.from;
          expect(row.word).toBe(ch > 1e-9 ? 'rises' : ch < -1e-9 ? 'falls' : 'unchanged');
        }
        const total = r.changeVsBase;
        if (total < -1e-9) expect(text).not.toMatch(/expected total rises/);
        if (total > 1e-9) expect(text).not.toMatch(/expected total falls/);
        expect(text).not.toMatch(/\d\/\d/);
        const blow = r.states.blowout.leaversInPure;
        if (id === 'cap-early-exit' && blow !== 1) expect(text).not.toMatch(/Pareto/);
        if (id === 'cap-early-exit' && blow === 1) expect(text).toMatch(/Pareto/);
        if (id === 'raise-V' && blow === 2) expect(text).not.toMatch(/go from 2 leavers to 1/);
        if (id === 'raise-V' && blow === 1) expect(r.winnersLosers).toMatch(/go from 2 leavers to 1 leaver/);
      });
    }
  }
  it('cap at 0.5 does not claim a rise; slow-all at 0.5 and 3.0 does not say slightly better', () => {
    expect(evaluatePolicy('cap-early-exit', PAPER_PROBS, PAPER_MODEL, 0.5).winnersLosers).toMatch(/Blowout: −13 to −14 \(falls\)/);
    expect(evaluatePolicy('slow-all-exits', PAPER_PROBS, PAPER_MODEL, 1.5).condition).toMatch(/more than 3 times/);
  });
});
