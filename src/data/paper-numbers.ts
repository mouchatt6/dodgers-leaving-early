/**
 * Every number shown on the site, with its location in paper/main.tex.
 * The paper is the source of truth; computed values elsewhere (src/lib) are
 * tested against these constants.
 */
import type { ScoreState } from '../lib/types';

/** A fraction as printed in the paper, with its decimal value and display text. */
export interface Frac {
  num: number;
  den: number;
  value: number;
  display: string;
}

const frac = (num: number, den: number): Frac => ({
  num,
  den,
  value: num / den,
  display: `${num}/${den}`,
});

// ---------------------------------------------------------------------------
// Stadium facts
// ---------------------------------------------------------------------------

/** main.tex §2.1: opened 1962, listed capacity 56,000, parking for about 16,000 cars. */
export const STADIUM_FACTS = {
  opened: 1962,
  capacity: 56000,
  parkingCars: 16000,
} as const;

// ---------------------------------------------------------------------------
// Parameters (Table 1, Table 4, §3.2-3.4)
// ---------------------------------------------------------------------------

/** main.tex Table 1 (tab:params): T = 6, t(1) = 1, t(2) = 4, t(3) = 7. */
export const PARAMS = {
  T: 6,
  t: [1, 4, 7] as const,
} as const;

/** main.tex Table 1 and Table 4 (tab:fortuna): V = 6 / 3 / 1 for close / ordinary / blowout. */
export const V_BY_STATE: Readonly<Record<ScoreState, number>> = {
  close: 6,
  ordinary: 3,
  blowout: 1,
};

/** main.tex Table 4 (tab:fortuna): state probabilities 0.3 / 0.5 / 0.2 (illustrative). */
export const STATE_PROBABILITIES: Readonly<Record<ScoreState, number>> = {
  close: 0.3,
  ordinary: 0.5,
  blowout: 0.2,
};

/** main.tex §3.4: with T = 6, staying pays V - T = 0 / -3 / -5. */
export const STAYER_PAYOFF: Readonly<Record<ScoreState, number>> = {
  close: 0,
  ordinary: -3,
  blowout: -5,
};

/** main.tex Table 9 / §5.7: cost of staying T - V = 0 / 3 / 5 in the three states. */
export const COST_OF_STAYING: Readonly<Record<ScoreState, number>> = {
  close: 0,
  ordinary: 3,
  blowout: 5,
};

/** main.tex §3.3: t(1) < T (leaving alone beats the jam); t(3) is "slightly above" T = 6. */
export const ASSUMPTION_CHECKS = {
  t1LessThanT: true,
  t3: 7,
  T: 6,
} as const;

/** main.tex §3.1: three players, each a third of the crowd; shares 0, 1/3, 2/3, 1 of the crowd. */
export const PLAYERS = {
  count: 3,
  shareOfCrowdPerPlayer: frac(1, 3),
  possibleLeavingShares: [frac(0, 1), frac(1, 3), frac(2, 3), frac(1, 1)],
} as const;

// ---------------------------------------------------------------------------
// Pure equilibria (§4.1, Tables 5-6, abstract)
// ---------------------------------------------------------------------------

/** main.tex Table 9 / §4.1 / abstract: leavers in every pure equilibrium, 0 / 1 / 2. */
export const PURE_LEAVERS: Readonly<Record<ScoreState, number>> = {
  close: 0,
  ordinary: 1,
  blowout: 2,
};

/** main.tex §4.1 and Table 7: number of pure equilibria (copies): 1 / 3 / 3. */
export const PURE_EQUILIBRIUM_COUNT: Readonly<Record<ScoreState, number>> = {
  close: 1,
  ordinary: 3,
  blowout: 3,
};

/** main.tex §4.1 (ordinary game, Table 5): leaver gets -1, stayers -3. */
export const ORDINARY_PURE = {
  leaverPayoff: -1,
  stayerPayoff: -3,
  /** A second leaver would get -t(2) = -4 < -3, so only one leaves. */
  secondLeaverPayoff: -4,
} as const;

/** main.tex §4.1 (blowout, Table 6): leavers get -4, stayer -5; a third leaver would get -7. */
export const BLOWOUT_PURE = {
  leaverPayoff: -4,
  stayerPayoff: -5,
  /** A lone leaver would get -t(1) = -1, so a stayer beside a single leaver switches (-4 > -5). */
  loneLeaverPayoff: -1,
  thirdLeaverPayoff: -7,
} as const;

/** main.tex §4.1 (close game): leaving pays -1, -4 or -7; staying pays 0; S strictly dominant. */
export const CLOSE_PURE = {
  stayPayoff: 0,
  leavePayoffs: [-1, -4, -7] as const,
  equilibriumPayoffs: [0, 0, 0] as const,
} as const;

// ---------------------------------------------------------------------------
// Mixed equilibria (§4.2)
// ---------------------------------------------------------------------------

/** main.tex §4.2, "P3 plays S": indifference -1 - 3 q1 = V - T. */
export const PARTLY_MIXED_P3_STAYS = {
  ordinaryQ: frac(2, 3),
  /** Blowout: q1 = 4/3 > 1, so no equilibrium of this kind. */
  blowoutQ: frac(4, 3),
  /** Distribution of leavers among P1, P2 in the ordinary check: 0, 1, 2 with 1/9, 4/9, 4/9. */
  ordinaryLeaverDistribution: [frac(1, 9), frac(4, 9), frac(4, 9)],
  /** P3's expected payoff from leaving in the check: -45/9 = -5, against -3 from staying. */
  ordinaryP3LeavePayoff: -5,
  ordinaryP3StayPayoff: -3,
  ordinaryPayoffs: [-3, -3, -3] as const,
} as const;

/** main.tex §4.2, "P3 plays L": indifference -4 - 3 q1 = V - T. */
export const PARTLY_MIXED_P3_LEAVES = {
  /** Ordinary: q1 = -1/3 < 0, so no equilibrium of this kind. */
  ordinaryQ: frac(-1, 3),
  blowoutQ: frac(1, 3),
  /** Distribution of leavers among P1, P2 in the blowout check: 4/9, 4/9, 1/9. */
  blowoutLeaverDistribution: [frac(4, 9), frac(4, 9), frac(1, 9)],
  /** P3's expected payoff from leaving: -27/9 = -3, better than -5 from staying. */
  blowoutP3LeavePayoff: -3,
  blowoutP3StayPayoff: -5,
  blowoutPayoffs: [-5, -5, -3] as const,
} as const;

/** main.tex §4.2: two pure, one mixing: never an equilibrium (V - T is -3 or -5, -t(1+m) is -1, -4, -7). */
export const ONE_MIXER_NEVER_EQUILIBRIUM = true;

/**
 * main.tex §4.2 (fully mixed): expanded indifference condition for P1 has constant 1,
 * coefficient 3 on q2 and on q3, and coefficient t(1) - 2 t(2) + t(3) = 1 - 8 + 7 = 0 on q2 q3.
 * Condition: 1 + 3 (q2 + q3) = T - V; system q_j + q_k = (T - V - 1)/3;
 * solution q = (T - V - 1)/6 (linear because t is evenly spaced).
 */
export const FULLY_MIXED = {
  constantTerm: 1,
  linearCoefficient: 3,
  crossTermCoefficient: 0,
  crossTermValues: { a: 1, b: -8, c: 7 },
  pairSumDenominator: 3,
  qDenominator: 6,
  ordinaryQ: frac(1, 3),
  blowoutQ: frac(2, 3),
  ordinaryPayoffs: [-3, -3, -3] as const,
  blowoutPayoffs: [-5, -5, -5] as const,
} as const;

/** main.tex §4.3: equilibria come in families; ordinary game has 7 = 3 pure + 3 partly mixed + 1 fully mixed. */
export const ORDINARY_EQUILIBRIUM_FAMILIES = { pure: 3, partlyMixed: 3, fullyMixed: 1, total: 7 } as const;

/** main.tex §5.1: 3^3 = 27 support cases. */
export const SUPPORT_CASES = 27;

// ---------------------------------------------------------------------------
// Table 7: all Nash equilibria (§5.2)
// ---------------------------------------------------------------------------

export interface EquilibriumRow {
  state: ScoreState;
  type: 'pure' | 'partly mixed' | 'fully mixed';
  copies: number;
  q: readonly [number, number, number];
  qDisplay: string;
  payoffs: readonly [number, number, number];
  sum: number;
}

/** main.tex Table 7 (tab:equilibria): T = 6, t = (1, 4, 7). */
export const TABLE_7: readonly EquilibriumRow[] = [
  { state: 'close', type: 'pure', copies: 1, q: [0, 0, 0], qDisplay: '(0, 0, 0)', payoffs: [0, 0, 0], sum: 0 },
  { state: 'ordinary', type: 'pure', copies: 3, q: [1, 0, 0], qDisplay: '(1, 0, 0)', payoffs: [-1, -3, -3], sum: -7 },
  { state: 'ordinary', type: 'partly mixed', copies: 3, q: [2 / 3, 2 / 3, 0], qDisplay: '(2/3, 2/3, 0)', payoffs: [-3, -3, -3], sum: -9 },
  { state: 'ordinary', type: 'fully mixed', copies: 1, q: [1 / 3, 1 / 3, 1 / 3], qDisplay: '(1/3, 1/3, 1/3)', payoffs: [-3, -3, -3], sum: -9 },
  { state: 'blowout', type: 'pure', copies: 3, q: [1, 1, 0], qDisplay: '(1, 1, 0)', payoffs: [-4, -4, -5], sum: -13 },
  { state: 'blowout', type: 'partly mixed', copies: 3, q: [1, 1 / 3, 1 / 3], qDisplay: '(1, 1/3, 1/3)', payoffs: [-3, -5, -5], sum: -13 },
  { state: 'blowout', type: 'fully mixed', copies: 1, q: [2 / 3, 2 / 3, 2 / 3], qDisplay: '(2/3, 2/3, 2/3)', payoffs: [-5, -5, -5], sum: -15 },
];

/** main.tex §5.5: fourteen equilibria in the ordinary game and the blowout together (7 + 7). */
export const EQUILIBRIA_COUNT_ORDINARY_AND_BLOWOUT = 14;

/**
 * main.tex §5.2: expected sum of the best equilibrium per state,
 * 0.3(0) + 0.5(-7) + 0.2(-13) = -6.1; fully symmetric equilibrium per state gives each fan
 * 0.3(0) + 0.5(-3) + 0.2(-5) = -2.5, a sum of -7.5 across the three fans.
 */
export const EXPECTED_SUMS = {
  bestEquilibriumExpectedSum: -6.1,
  symmetricPerFan: -2.5,
  symmetricSum: -7.5,
} as const;

// ---------------------------------------------------------------------------
// Table 8: coalition sums (§5.3)
// ---------------------------------------------------------------------------

/** main.tex Table 8 (tab:coalition): sum of payoffs for k = 0, 1, 2, 3 leavers, k(-t(k)) + (3 - k)(V - T). */
export const TABLE_8: Readonly<Record<ScoreState, readonly [number, number, number, number]>> = {
  close: [0, -1, -8, -21],
  ordinary: [-9, -7, -11, -21],
  blowout: [-15, -11, -13, -21],
};

/** main.tex Table 8: the bold (best) k in each row: 0 / 1 / 1. */
export const TABLE_8_BEST_K: Readonly<Record<ScoreState, number>> = {
  close: 0,
  ordinary: 1,
  blowout: 1,
};

/** main.tex §5.3 (ordinary): PNE with one leaver sums to -7, every mixed equilibrium to -9. */
export const ORDINARY_WELFARE = { pureSum: -7, mixedSum: -9 } as const;

/**
 * main.tex §5.3 (blowout): best group sum -11 with one leaver is not an equilibrium
 * (a stayer gets -5 and can get -4 by leaving); best equilibrium sum -13; second leaver gains 1
 * and lowers the first leaver from -1 to -4; the group ends up 2 utils worse off.
 */
export const BLOWOUT_WELFARE = {
  bestGroupSum: -11,
  bestEquilibriumSum: -13,
  stayerPayoff: -5,
  stayerPayoffIfLeaves: -4,
  secondLeaverGain: 1,
  firstLeaverBefore: -1,
  firstLeaverAfter: -4,
  groupLoss: 2,
} as const;

// ---------------------------------------------------------------------------
// Safety value (§5.4)
// ---------------------------------------------------------------------------

/**
 * main.tex §5.4: f(p) = -7p + (1 - p)(V - T); in all three states V - T > -7, so p = 0
 * and the safety value is V - T: 0 / -3 / -5.
 */
export const SAFETY_VALUE: Readonly<Record<ScoreState, number>> = {
  close: 0,
  ordinary: -3,
  blowout: -5,
};

/** main.tex §5.4: worst case for a leaver is m = 2 others leaving, payoff -7. */
export const SAFETY_WORST_CASE_LEAVE_PAYOFF = -7;

/**
 * main.tex §5.4: pure-strategy players who beat the safety value: single leaver in the ordinary
 * game (-1 vs -3), two leavers in the blowout (-4 vs -5), the sure leaver in the blowout's partly
 * mixed equilibria (-3 vs -5).
 */
export const BEATS_SAFETY_VALUE = [
  { who: 'single leaver, ordinary game', payoff: -1, safety: -3 },
  { who: 'each of two leavers, blowout', payoff: -4, safety: -5 },
  { who: 'sure leaver in blowout partly mixed equilibria', payoff: -3, safety: -5 },
] as const;

// ---------------------------------------------------------------------------
// Stability (§5.5)
// ---------------------------------------------------------------------------

/**
 * main.tex §5.5: the map B sends q_i to (q_i + c_iL)/(1 + c_iL + c_iS); fixed points are the Nash
 * equilibria. Experiment: perturbation at most 0.03 per coordinate, 20,000 applications of B,
 * "came back" means within 0.01, 20 trials for each of fourteen equilibria.
 */
export const STABILITY_EXPERIMENT = {
  maxPerturbation: 0.03,
  steps: 20000,
  returnTolerance: 0.01,
  trialsPerEquilibrium: 20,
  equilibria: 14,
  pureReturnedTrials: 20,
  mixedReturnedTrials: 0,
} as const;

/** main.tex §5.1: check on a grid of 61^3 profiles; beyond 0.05 of any equilibrium the largest gain c is about 0.03 or more. */
export const GRID_CHECK = {
  perAxis: 61,
  totalPoints: 61 ** 3,
  distanceFromEquilibria: 0.05,
  minLargestGain: 0.03,
} as const;

/** main.tex §5.5: at (2/3, 2/3, 0) Fan 2's gain from leaving is -1 - 3 q1, equal to -3 only at q1 = 2/3. */
export const STABILITY_EXAMPLE = {
  profile: '(2/3, 2/3, 0)',
  leavePayoffFormula: '-1 - 3 q1',
  stayPayoff: -3,
  qAtIndifference: frac(2, 3),
  endsAt: '(1, 0, 0)',
} as const;

/**
 * main.tex §5.5, single-population reading: expected gain from leaving is 2 - 6q (ordinary)
 * and 4 - 6q (blowout); symmetric equilibrium q = 1/3 (resp. 2/3) is the unique evolutionarily
 * stable state.
 */
export const SINGLE_POPULATION = {
  ordinaryGain: { constant: 2, slope: -6 },
  blowoutGain: { constant: 4, slope: -6 },
  ordinaryQ: frac(1, 3),
  blowoutQ: frac(2, 3),
} as const;

// ---------------------------------------------------------------------------
// Repeated game (§5.6)
// ---------------------------------------------------------------------------

/** main.tex §5.6, ordinary game: taking turns gives -1, -3, -3 over three games, average -7/3. */
export const REPEATED_ORDINARY = {
  turnPayoffs: [-1, -3, -3] as const,
  average: frac(-7, 3),
  symmetricEquilibrium: -3,
} as const;

/**
 * main.tex §5.6, blowout: turns at the two-leaver PNE average -13/3; turns at one leaver average
 * -11/3 but a stayer gets -4 instead of -5 by leaving. Punishment pays the deviator -5 per round.
 * Most tempted fan faces (-5, -5, -1): F = (-5 - 5w - w^2)/(1 - w^3), C = -4 - 5w/(1 - w).
 * F >= C simplifies to w^3 + 4 w^2 - 1 >= 0, which holds for w >= 0.473, about 47%.
 */
export const REPEATED_BLOWOUT = {
  twoLeaverAverage: frac(-13, 3),
  oneLeaverAverage: frac(-11, 3),
  stayerPayoff: -5,
  deviationPayoff: -4,
  punishmentPayoff: -5,
  followSequence: [-5, -5, -1] as const,
  cubic: { w3: 1, w2: 4, w1: 0, w0: -1 },
  wThreshold: 0.473,
  wThresholdPercent: 47,
} as const;

// ---------------------------------------------------------------------------
// Regimes (Table 9, §5.7)
// ---------------------------------------------------------------------------

export interface RegimeRow {
  /** Inequality on T - V, in plain text. */
  condition: string;
  leavers: number;
  example: string;
}

/** main.tex Table 9 (tab:regimes): number of leavers in a pure equilibrium vs T - V. */
export const TABLE_9: readonly RegimeRow[] = [
  { condition: 'T - V < t(1)', leavers: 0, example: 'close game, T - V = 0' },
  { condition: 't(1) < T - V < t(2)', leavers: 1, example: 'ordinary game, T - V = 3' },
  { condition: 't(2) < T - V < t(3)', leavers: 2, example: 'blowout, T - V = 5' },
  { condition: 'T - V > t(3)', leavers: 3, example: 'none' },
];

/**
 * main.tex §5.7: one leaver beats two (group) iff T - V < 2 t(2) - t(1). With t = (1, 4, 7) the
 * threshold is 2*4 - 1 = 7 = t(3), so it covers the whole two-leaver regime.
 */
export const ONE_VS_TWO_THRESHOLD = {
  formula: '2 t(2) - t(1)',
  baseValue: 2 * 4 - 1,
} as const;

// ---------------------------------------------------------------------------
// Policy (§6, Table 10)
// ---------------------------------------------------------------------------

/** main.tex §6: all policy changes are of size 1.5 utils (chosen so no state lands on a tie). */
export const POLICY_DELTA = 1.5;

export interface PolicyRow {
  id: 'base' | 'raise-V-or-lower-T' | 'all-t-plus' | 'only-t2-plus';
  label: string;
  leavers: Readonly<Record<ScoreState, number>>;
  bestSum: Readonly<Record<ScoreState, number>>;
  expectedSum: number;
}

/** main.tex Table 10 (tab:policy). */
export const TABLE_10: readonly PolicyRow[] = [
  {
    id: 'base',
    label: 'Base values',
    leavers: { close: 0, ordinary: 1, blowout: 2 },
    bestSum: { close: 0, ordinary: -7, blowout: -13 },
    expectedSum: -6.1,
  },
  {
    id: 'raise-V-or-lower-T',
    label: 'V + 1.5, or T - 1.5',
    leavers: { close: 0, ordinary: 1, blowout: 1 },
    bestSum: { close: 4.5, ordinary: -4, blowout: -8 },
    expectedSum: -2.25,
  },
  {
    id: 'all-t-plus',
    label: 'All t(k) + 1.5',
    leavers: { close: 0, ordinary: 1, blowout: 1 },
    bestSum: { close: 0, ordinary: -8.5, blowout: -12.5 },
    expectedSum: -6.75,
  },
  {
    id: 'only-t2-plus',
    label: 'Only t(2) + 1.5',
    leavers: { close: 0, ordinary: 1, blowout: 1 },
    bestSum: { close: 0, ordinary: -7, blowout: -11 },
    expectedSum: -5.7,
  },
];

/** main.tex §6.1: with V + 1.5 the blowout cost of staying falls from 5 to 3.5, below t(2) = 4. */
export const RAISE_V = {
  blowoutCostBefore: 5,
  blowoutCostAfter: 3.5,
  t2: 4,
  stayerDirectGain: 1.5,
  expectedSumBefore: -6.1,
  expectedSumAfter: -2.25,
  /** Fully mixed q = (T - V - 1)/6: ordinary 1/3 -> 1/12, blowout 2/3 -> 5/12. */
  mixedQOrdinary: { before: frac(1, 3), after: frac(1, 12) },
  mixedQBlowout: { before: frac(2, 3), after: frac(5, 12) },
} as const;

/** main.tex §6.3: slowing every early leaver by 1.5 gives t = (2.5, 5.5, 8.5). */
export const SLOW_ALL_EXITS = {
  t: [2.5, 5.5, 8.5] as const,
  /** A second leaver would get -5.5, worse than -5 from staying. */
  secondLeaverPayoff: -5.5,
  blowoutSumBefore: -13,
  blowoutSumAfter: -12.5,
  ordinarySumBefore: -7,
  ordinarySumAfter: -8.5,
  expectedSumBefore: -6.1,
  expectedSumAfter: -6.75,
  /** A blanket closure beats the base only if blowouts are more than three times as likely as ordinary games. */
  blowoutToOrdinaryRatioThreshold: 3,
} as const;

/** main.tex §6.3: capping early-exit capacity raises t(2) only, say to 5.5. */
export const CAP_EARLY_EXIT = {
  t2After: 5.5,
  blowoutSum: -11,
  /** The cap must raise t(2) by more than 1 util; a smaller rise leaves two leavers in a blowout. */
  minimumRaiseOverOneUtil: 1,
  expectedSumAfter: -5.7,
  /** The would-be second leaver goes from -4 to -5. */
  secondLeaverBefore: -4,
  secondLeaverAfter: -5,
} as const;

/** main.tex §6.4: correlated signal in a blowout, one group or two told to leave with probability 1/2 each. */
export const CORRELATED_BLOWOUT = {
  probabilityEachCase: frac(1, 2),
  expectedSum: -12,
  bestNashSum: -13,
} as const;

// ---------------------------------------------------------------------------
// Extension: post-game cost depends on the number of stayers (§7)
// ---------------------------------------------------------------------------

/**
 * main.tex §7: T = 6 if all three stay, 4 if two stay, 2 if one stays (illustrative). Ordinary
 * game: fully mixed q = 1/5, each fan gets -11/5 (better than -3), which is also the safety value.
 * Close game: everyone stays, sum 0, but with one leaver the sum would be -1 + 2 + 2 = 3.
 * Blowout: pure equilibria have one leaver (also best for the coalition).
 */
export const EXTENSION_VARIABLE_T = {
  tByStayers: { three: 6, two: 4, one: 2 },
  ordinaryQ: frac(1, 5),
  ordinaryPayoff: frac(-11, 5),
  baseOrdinaryPayoff: -3,
  closeSumAllStay: 0,
  closeSumOneLeaver: 3,
  closeOneLeaverTerms: [-1, 2, 2] as const,
  blowoutPureLeavers: 1,
  ordinaryPureLeavers: 1,
} as const;
