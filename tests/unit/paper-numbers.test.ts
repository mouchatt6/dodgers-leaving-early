import { describe, expect, it } from 'vitest';
import * as N from '@/data/paper-numbers';
import {
  PAPER_MODEL,
  PAPER_PROBS,
  PAPER_T_BY_STAYERS,
  classifyRegime,
  expectedOverStates,
  groupTotal,
  paramsFor,
  repeatedGameThreshold,
  safetyValue,
  solveEquilibria,
  symmetricMixedQ,
  variableTParamsFor,
} from '@/lib/game';
import { applyPolicy, correlatedBlowout, evaluatePolicy } from '@/lib/policy';
import { SCORE_STATES, type ScoreState } from '@/lib/types';

const states = SCORE_STATES as readonly ScoreState[];
const kindName = { pure: 'pure', 'partly-mixed': 'partly mixed', 'fully-mixed': 'fully mixed' } as const;

describe('library vs src/data/paper-numbers.ts', () => {
  it('parameters', () => {
    expect(PAPER_MODEL.T).toBe(N.PARAMS.T);
    expect(PAPER_MODEL.t).toEqual(N.PARAMS.t);
    expect(PAPER_MODEL.V).toEqual(N.V_BY_STATE);
    expect(PAPER_PROBS).toEqual(N.STATE_PROBABILITIES);
    for (const s of states) {
      const p = paramsFor(s);
      expect(p.V - p.T).toBe(N.STAYER_PAYOFF[s]);
      expect(p.T - p.V).toBe(N.COST_OF_STAYING[s]);
      expect(classifyRegime(p).leavers).toBe(N.PURE_LEAVERS[s]);
      expect(solveEquilibria(p).pure).toHaveLength(N.PURE_EQUILIBRIUM_COUNT[s]);
      expect(safetyValue(p)).toBe(N.SAFETY_VALUE[s]);
      expect(solveEquilibria(p).groupTotalByLeavers).toEqual(N.TABLE_8[s]);
      const tot = N.TABLE_8[s];
      expect(tot.indexOf(Math.max(...tot))).toBe(N.TABLE_8_BEST_K[s]);
    }
  });

  it('Table 7: every row, with copies', () => {
    for (const row of N.TABLE_7) {
      const r = solveEquilibria(paramsFor(row.state));
      const sortDesc = (a: readonly number[]) => [...a].sort((x, y) => y - x);
      const matches = r.all.filter(
        (e) =>
          kindName[e.kind] === row.type &&
          sortDesc(e.q).every((x, i) => Math.abs(x - sortDesc(row.q)[i]) < 1e-9),
      );
      expect(matches, `${row.state} ${row.type}`).toHaveLength(row.copies);
      for (const e of matches) {
        expect(e.sum).toBeCloseTo(row.sum, 9);
        sortDesc(e.payoffs).forEach((u, i) => expect(u).toBeCloseTo(sortDesc(row.payoffs)[i], 9));
      }
    }
    for (const s of states) {
      const copies = N.TABLE_7.filter((r) => r.state === s).reduce((a, r) => a + r.copies, 0);
      expect(solveEquilibria(paramsFor(s)).all).toHaveLength(copies);
    }
    expect(solveEquilibria(paramsFor('ordinary')).all.length + solveEquilibria(paramsFor('blowout')).all.length).toBe(
      N.EQUILIBRIA_COUNT_ORDINARY_AND_BLOWOUT,
    );
  });

  it('fully mixed q and expected sums', () => {
    expect(symmetricMixedQ(paramsFor('ordinary'))).toBeCloseTo(N.FULLY_MIXED.ordinaryQ.value, 12);
    expect(symmetricMixedQ(paramsFor('blowout'))).toBeCloseTo(N.FULLY_MIXED.blowoutQ.value, 12);
    const bestFromLib = Object.fromEntries(states.map((s) => [s, solveEquilibria(paramsFor(s)).bestEquilibriumSum]));
    expect(expectedOverStates(bestFromLib as Record<ScoreState, number>, PAPER_PROBS)).toBeCloseTo(N.EXPECTED_SUMS.bestEquilibriumExpectedSum, 9);
    const sym = { close: 0, ordinary: -3, blowout: -5 };
    expect(expectedOverStates(sym, PAPER_PROBS)).toBeCloseTo(N.EXPECTED_SUMS.symmetricPerFan, 12);
    expect(3 * expectedOverStates(sym, PAPER_PROBS)).toBeCloseTo(N.EXPECTED_SUMS.symmetricSum, 12);
  });

  it('one-vs-two threshold', () => {
    expect(2 * PAPER_MODEL.t[1] - PAPER_MODEL.t[0]).toBe(N.ONE_VS_TWO_THRESHOLD.baseValue);
  });

  it('repeated game threshold', () => {
    expect(+repeatedGameThreshold().toFixed(3)).toBe(N.REPEATED_BLOWOUT.wThreshold);
    expect(Math.round(repeatedGameThreshold() * 100)).toBe(N.REPEATED_BLOWOUT.wThresholdPercent);
  });

  it('Table 10', () => {
    const ids = {
      base: 'base',
      'raise-V-or-lower-T': 'raise-V',
      'all-t-plus': 'slow-all-exits',
      'only-t2-plus': 'cap-early-exit',
    } as const;
    for (const row of N.TABLE_10) {
      const r = evaluatePolicy(ids[row.id], PAPER_PROBS, PAPER_MODEL, N.POLICY_DELTA);
      for (const s of states) {
        expect(r.states[s].leaversInPure).toBe(row.leavers[s]);
        expect(r.states[s].bestSum).toBeCloseTo(row.bestSum[s], 9);
      }
      expect(r.expectedSum).toBeCloseTo(row.expectedSum, 9);
    }
    expect(applyPolicy('slow-all-exits', PAPER_MODEL, N.POLICY_DELTA).t).toEqual(N.SLOW_ALL_EXITS.t);
    expect(applyPolicy('cap-early-exit', PAPER_MODEL, N.POLICY_DELTA).t[1]).toBe(N.CAP_EARLY_EXIT.t2After);
  });

  it('correlated signal', () => {
    const ce = correlatedBlowout(paramsFor('blowout'));
    expect(ce.sum).toBe(N.CORRELATED_BLOWOUT.expectedSum);
    expect(solveEquilibria(paramsFor('blowout')).bestEquilibriumSum).toBeCloseTo(N.CORRELATED_BLOWOUT.bestNashSum, 9);
  });

  it('section 7 extension', () => {
    expect(PAPER_T_BY_STAYERS).toEqual([
      N.EXTENSION_VARIABLE_T.tByStayers.one,
      N.EXTENSION_VARIABLE_T.tByStayers.two,
      N.EXTENSION_VARIABLE_T.tByStayers.three,
    ]);
    const o = variableTParamsFor('ordinary');
    expect(symmetricMixedQ(o)).toBeCloseTo(N.EXTENSION_VARIABLE_T.ordinaryQ.value, 12);
    expect(safetyValue(o)).toBeCloseTo(N.EXTENSION_VARIABLE_T.ordinaryPayoff.value, 12);
    expect(groupTotal(1, variableTParamsFor('close'))).toBe(N.EXTENSION_VARIABLE_T.closeSumOneLeaver);
  });
});
