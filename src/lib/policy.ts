/**
 * Stadium policies from paper §6 (Table 10). Pure functions, no side effects.
 */
import {
  PAPER_MODEL,
  classifyRegime,
  PAPER_PROBS,
  expectedOverStates,
  groupTotal,
  paramsFor,
  solveEquilibria,
} from './game';
import type {
  Equilibrium,
  GameParams,
  ModelParams,
  Payoffs,
  Policy,
  PolicyId,
  PolicyResult,
  PolicyStateOutcome,
  ScoreState,
  StateProbabilities,
} from './types';
import { SCORE_STATES } from './types';

const EPS = 1e-9;
const DEFAULT_DELTA = 1.5;

export const POLICIES: Policy[] = [
  {
    id: 'base',
    label: 'Base model',
    section: '§6',
    description: 'No intervention: the paper’s base values.',
  },
  {
    id: 'raise-V',
    label: 'Post-game events',
    section: '§6.1',
    description: 'Fireworks, concerts or appearances after the final out raise V in every state.',
    delta: DEFAULT_DELTA,
  },
  {
    id: 'lower-T',
    label: 'Faster post-game exit',
    section: '§6.2',
    description: 'More exit lanes, traffic control or transit lower the post-game cost T.',
    delta: DEFAULT_DELTA,
  },
  {
    id: 'slow-all-exits',
    label: 'Close exits until the final out',
    section: '§6.3',
    description: 'Keeping exits closed slows every early leaver: all t(k) rise.',
    delta: DEFAULT_DELTA,
  },
  {
    id: 'cap-early-exit',
    label: 'Cap the early exit',
    section: '§6.3',
    description: 'Open lanes for one third of the crowd only: t(1) unchanged, t(2) rises.',
    delta: DEFAULT_DELTA,
  },
  {
    id: 'rotating-signal',
    label: 'Rotating early-exit signal',
    section: '§6.4',
    description: 'A signal tells groups of parking lots when to leave; no payoff changes.',
  },
];

function policyFor(id: PolicyId, delta: number): Policy {
  const p = POLICIES.find((x) => x.id === id)!;
  return p.delta === undefined ? p : { ...p, delta };
}

export function applyPolicy(
  id: PolicyId,
  model: ModelParams,
  delta: number = DEFAULT_DELTA,
): ModelParams {
  switch (id) {
    case 'raise-V':
      return {
        ...model,
        V: {
          close: model.V.close + delta,
          ordinary: model.V.ordinary + delta,
          blowout: model.V.blowout + delta,
        },
      };
    case 'lower-T':
      return { ...model, T: model.T - delta };
    case 'slow-all-exits':
      return { ...model, t: [model.t[0] + delta, model.t[1] + delta, model.t[2] + delta] };
    case 'cap-early-exit':
      return { ...model, t: [model.t[0], model.t[1] + delta, model.t[2]] };
    default:
      return model;
  }
}

/** Minimum rise in t(2) for a cap to remove the second leaver in a blowout: strictly more than this. */
export function capMinimumRaise(model: ModelParams = PAPER_MODEL): number {
  return model.T - model.V.blowout - model.t[1];
}

/**
 * Correlated signal in a blowout: with prob 1/2 one group is told to leave, with
 * prob 1/2 two groups (each of the six profiles has prob 1/6; groups are told privately).
 * Obedience is checked from each fan's posterior over what the others do.
 */
export function correlatedBlowout(params: GameParams): {
  sum: number;
  perFanExpected: Payoffs;
  isCorrelatedEquilibrium: boolean;
} {
  const T = params.T;
  const stay = params.V - T;
  const t = params.t;
  // Fan 0 (by symmetry). Told L: alone w.p. 1/3 (profile LSS), with one other w.p. 2/3.
  const leaveIfL = (1 / 3) * -t[0] + (2 / 3) * -t[1];
  // Told S: one other leaver w.p. 2/3 (profiles SLS, SSL), two others w.p. 1/3 (SLL).
  const leaveIfS = (2 / 3) * -t[1] + (1 / 3) * -t[2];
  const isCorrelatedEquilibrium = leaveIfL >= stay - EPS && stay >= leaveIfS - EPS;
  const sum = 0.5 * groupTotal(1, params) + 0.5 * groupTotal(2, params);
  const each = sum / 3;
  return { sum, perFanExpected: [each, each, each], isCorrelatedEquilibrium };
}

const KIND_RANK = { pure: 0, 'partly-mixed': 1, 'fully-mixed': 2 } as const;

/** The most beneficial equilibrium: highest sum, then purest, then leavers listed first. */
function bestEquilibrium(eqs: Equilibrium[]): Equilibrium {
  const top = Math.max(...eqs.map((e) => e.sum));
  const cands = eqs.filter((e) => e.sum > top - EPS);
  const sorted = (e: Equilibrium) => e.q[0] >= e.q[1] - EPS && e.q[1] >= e.q[2] - EPS;
  return [...cands].sort(
    (a, b) =>
      KIND_RANK[a.kind] - KIND_RANK[b.kind] || Number(sorted(b)) - Number(sorted(a)),
  )[0];
}

/** Which equilibria count as "most beneficial": pure ones (the paper's §6 argument) or all Nash equilibria. */
export type BestOver = 'pure' | 'all';

function stateOutcome(
  id: PolicyId,
  state: ScoreState,
  params: GameParams,
  bestOver: BestOver,
): PolicyStateOutcome {
  const res = solveEquilibria(params);
  const pure = res.all.filter((e) => e.kind === 'pure');
  const usePure = bestOver === 'pure' && pure.length > 0;
  const best = bestEquilibrium(usePure ? pure : res.all);
  const leaversInPure = res.regime.leavers;
  const fallback =
    bestOver === 'pure' && !usePure ? 'No pure equilibrium; best over all Nash equilibria.' : undefined;
  if (id !== 'rotating-signal') {
    return {
      state,
      params,
      leaversInPure,
      bestSum: best.sum,
      perFan: best.payoffs,
      ...(fallback ? { note: fallback } : {}),
    };
  }
  // Signal: payoffs unchanged. It picks the best equilibrium fairly, and in a
  // two-leaver state it can do better than any Nash equilibrium.
  let sum = best.sum;
  let note = 'Expected per-fan payoff under the signal (every fan is treated alike).';
  if (leaversInPure === 2) {
    const ce = correlatedBlowout(params);
    if (ce.isCorrelatedEquilibrium && ce.sum > sum + EPS) {
      sum = ce.sum;
      note = 'Correlated equilibrium: one or two groups leave, 1/2 each. Expected per-fan payoff.';
    }
  }
  return { state, params, leaversInPure, bestSum: sum, perFan: [sum / 3, sum / 3, sum / 3], note };
}

function fmt(x: number): string {
  const s = String(+x.toFixed(2));
  return s.startsWith('-') ? `−${s.slice(1)}` : s;
}

const LABELS: Record<ScoreState, string> = { close: 'Close', ordinary: 'Ordinary', blowout: 'Blowout' };

function word(change: number): 'rises' | 'falls' | 'unchanged' {
  return change > EPS ? 'rises' : change < -EPS ? 'falls' : 'unchanged';
}

function plural(n: number | null): string {
  return n === 1 ? '1 leaver' : `${n} leavers`;
}

/** "Close: 0 to 0 (unchanged); Ordinary: ..." built from the computed per-state sums. */
function ledger(
  states: Record<ScoreState, PolicyStateOutcome>,
  base: Record<ScoreState, PolicyStateOutcome>,
): string {
  return SCORE_STATES.map(
    (s) =>
      `${LABELS[s]}: ${fmt(base[s].bestSum)} to ${fmt(states[s].bestSum)} (${word(states[s].bestSum - base[s].bestSum)})`,
  ).join('; ');
}

/** Sentences are built from the computed results, so they stay true at every delta. */
function describe(
  id: PolicyId,
  states: Record<ScoreState, PolicyStateOutcome>,
  base: Record<ScoreState, PolicyStateOutcome>,
  delta: number,
  changeVsBase: number,
): { winnersLosers: string; condition: string } {
  const d = fmt(delta);
  if (id === 'base') {
    return {
      winnersLosers: 'Reference case: nobody gains or loses.',
      condition: 'Not applicable; this is the benchmark.',
    };
  }
  const bad = SCORE_STATES.filter((s) => {
    const r = classifyRegime(states[s].params);
    return r.tie || (r.leavers === null && r.label.startsWith('invalid'));
  });
  if (bad.length > 0) {
    const names = bad.map((s) => LABELS[s].toLowerCase()).join(', ');
    const msg = `Tie or broken ordering of payoffs in: ${names}. The number of leavers is not pinned down there, so no verdict is given; try a slightly different size.`;
    return { winnersLosers: msg, condition: msg };
  }
  const led = ledger(states, base);
  const bl = (s: ScoreState) => `${plural(base[s].leaversInPure)} to ${plural(states[s].leaversInPure)}`;
  const blowoutMoved = base.blowout.leaversInPure !== states.blowout.leaversInPure;
  const leaverSentence = blowoutMoved
    ? `In a blowout the pure equilibria go from ${bl('blowout')}.`
    : `In a blowout the pure equilibria stay at ${plural(states.blowout.leaversInPure)}.`;
  const verdict =
    Math.abs(changeVsBase) <= EPS
      ? 'At these probabilities the expected total is unchanged.'
      : changeVsBase > 0
        ? 'At these probabilities the expected total rises.'
        : 'At these probabilities the expected total falls.';
  const dBy = (s: ScoreState) => states[s].bestSum - base[s].bestSum;
  const diffs = SCORE_STATES.map(dBy);
  const allUp = diffs.every((x) => x > EPS);
  const allNotDown = diffs.every((x) => x > -EPS);

  switch (id) {
    case 'raise-V':
    case 'lower-T': {
      const lead =
        id === 'raise-V'
          ? `Every fan who stays gains ${d} directly.`
          : `Identical to raising V by ${d}: payoffs depend on V \u2212 T only. A faster exit is paid for once, a post-game event every night.`;
      return {
        winnersLosers: `${lead} Best sums: ${led}. ${leaverSentence} ${verdict}${
          delta === DEFAULT_DELTA ? ' At the paper\u2019s size of 1.5 this is the largest improvement of the policies compared.' : ''
        }`,
        condition: allUp
          ? `Helps in every state here (every best sum rises), so it beats the base model at any state probabilities.`
          : allNotDown
            ? 'No state gets worse here, so it never falls below the base model.'
            : 'Some state gets worse here, so whether it beats the base model depends on the state probabilities.',
      };
    }
    case 'slow-all-exits': {
      const dC = dBy('close');
      const dO = dBy('ordinary');
      const dB = dBy('blowout');
      let condition: string;
      if (Math.abs(dC) <= EPS && dO < -EPS && dB > EPS) {
        const r = fmt(-dO / dB);
        condition = `A blanket closure beats the base values only if blowouts are more than ${r} times as likely as ordinary games${delta === DEFAULT_DELTA ? ' (the paper\u2019s three times at 1.5 utils)' : ''}.`;
      } else if (allNotDown && diffs.some((x) => x > EPS)) {
        condition = 'No state gets worse here, so it beats the base model at any state probabilities.';
      } else if (diffs.every((x) => x < EPS)) {
        condition = 'No state gets better here, so it never beats the base model.';
      } else {
        condition = 'Depends on the state probabilities: some states improve and some get worse.';
      }
      return {
        winnersLosers: `Fans who do leave pay ${d} more. Best sums: ${led}. ${leaverSentence} ${verdict}`,
        condition,
      };
    }
    case 'cap-early-exit': {
      const minRaise = base.blowout.params.T - base.blowout.params.V - base.blowout.params.t[1];
      const enough = delta > minRaise + EPS;
      const second = `the fan who would have been the second leaver goes from ${fmt(-base.blowout.params.t[1])} to ${fmt(states.blowout.params.V - states.blowout.params.T)}`;
      const tail =
        base.blowout.leaversInPure === 2 && states.blowout.leaversInPure === 1
          ? ` Not a Pareto improvement: ${second}. No fan pays the higher t(2) in equilibrium; the prospect of the crowded exit keeps the second third seated.`
          : '';
      return {
        winnersLosers: `Only t(2) rises, by ${d}. Best sums: ${led}. ${leaverSentence}${tail} ${verdict}`,
        condition: `Needs the cap to raise t(2) by more than ${fmt(minRaise)} ${minRaise === 1 ? 'util' : 'utils'} (T \u2212 V \u2212 t(2) in a blowout); a smaller rise leaves two leavers in a blowout and makes both worse off. Here the rise is ${d}, which is ${enough ? 'enough' : 'not enough'}.`,
      };
    }
    case 'rotating-signal': {
      const dB = dBy('blowout');
      const blow =
        Math.abs(dB) <= EPS
          ? 'In a blowout the expected sum is unchanged.'
          : `In a blowout the expected sum ${word(dB) === 'rises' ? 'rises' : 'falls'} from ${fmt(base.blowout.bestSum)} to ${fmt(states.blowout.bestSum)}${dB > 0 ? ', better than any Nash equilibrium' : ''}.`;
      return {
        winnersLosers: `Changes no payoff. It makes the best equilibrium fair: each fan gets the same expected payoff. Best sums: ${led}. ${blow}`,
        condition:
          'Requires only that obeying the signal is an equilibrium (checked for blowouts); it never lowers the total.',
      };
    }
  }
}

export function evaluatePolicy(
  id: PolicyId,
  probs: StateProbabilities = PAPER_PROBS,
  model: ModelParams = PAPER_MODEL,
  delta: number = DEFAULT_DELTA,
  bestOver: BestOver = 'pure',
): PolicyResult {
  const build = (pid: PolicyId) => {
    const m = applyPolicy(pid, model, delta);
    const states = {} as Record<ScoreState, PolicyStateOutcome>;
    for (const s of SCORE_STATES) states[s] = stateOutcome(pid, s, paramsFor(s, m), bestOver);
    const sums = {} as Record<ScoreState, number>;
    for (const s of SCORE_STATES) sums[s] = states[s].bestSum;
    return { states, expectedSum: expectedOverStates(sums, probs) };
  };
  const base = build('base');
  const cur = id === 'base' ? base : build(id);
  const changeVsBase = cur.expectedSum - base.expectedSum;
  const beatsBase = changeVsBase > EPS;
  return {
    policy: policyFor(id, delta),
    states: cur.states,
    expectedSum: cur.expectedSum,
    changeVsBase,
    beatsBase,
    ...describe(id, cur.states, base.states, delta, changeVsBase),
  };
}

export function evaluateAllPolicies(
  probs: StateProbabilities = PAPER_PROBS,
  model: ModelParams = PAPER_MODEL,
  delta: number = DEFAULT_DELTA,
  bestOver: BestOver = 'pure',
): PolicyResult[] {
  return POLICIES.map((p) => evaluatePolicy(p.id, probs, model, delta, bestOver));
}

/** Blanket closure beats the base model only if blowouts are > 3x as likely as ordinary games (at 1.5). */
export function slowAllBeatsBase(
  probs: StateProbabilities,
  model: ModelParams = PAPER_MODEL,
  delta: number = DEFAULT_DELTA,
): boolean {
  return evaluatePolicy('slow-all-exits', probs, model, delta).beatsBase;
}
