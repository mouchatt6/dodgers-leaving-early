/**
 * Three-player early-exit game (paper §3-§5). Pure functions, no side effects.
 *
 * Index convention: `m` is the number of the OTHER two fans who leave, so a
 * leaver faces k = m + 1 leavers and a stayer faces 3 - m stayers.
 */
import type {
  Equilibrium,
  EquilibriumKind,
  EquilibriumResult,
  GameParams,
  MixedProfile,
  ModelParams,
  Payoffs,
  PlayerIndex,
  Profile,
  Regime,
  ScoreState,
  StateProbabilities,
  Strategy,
  SwitchGain,
} from './types';

const EPS = 1e-9;

export const PAPER_MODEL: ModelParams = {
  T: 6,
  t: [1, 4, 7],
  V: { close: 6, ordinary: 3, blowout: 1 },
};

export const PAPER_PROBS: StateProbabilities = { close: 0.3, ordinary: 0.5, blowout: 0.2 };

export const STATE_LABELS: Record<ScoreState, string> = {
  close: 'Close game',
  ordinary: 'Ordinary game',
  blowout: 'Blowout',
};

/** §7 extension: post-game cost with 1, 2, 3 fans staying (illustrative, from the paper). */
export const PAPER_T_BY_STAYERS: readonly [number, number, number] = [2, 4, 6];

export function paramsFor(state: ScoreState, model: ModelParams = PAPER_MODEL): GameParams {
  return { V: model.V[state], T: model.T, t: model.t };
}

/** The §7 variable-T game for a state (T = 2/4/6 for 1/2/3 stayers). */
export function variableTParamsFor(state: ScoreState, model: ModelParams = PAPER_MODEL): GameParams {
  return { ...paramsFor(state, model), Tbystayers: PAPER_T_BY_STAYERS };
}

/** Stayer payoff when `stayers` fans (including the stayer) stay. */
function stayValue(params: GameParams, stayers: number): number {
  const T = params.Tbystayers ? params.Tbystayers[stayers - 1] : params.T;
  return params.V - T;
}

/** Gain from leaving over staying when m of the others leave: [g(0), g(1), g(2)]. */
function leaveGains(params: GameParams): [number, number, number] {
  const g = [0, 1, 2].map((m) => -params.t[m] - stayValue(params, 3 - m));
  return [g[0], g[1], g[2]];
}

export function numLeavers(p: Profile): number {
  return p.filter((s) => s === 'L').length;
}

export function payoff(p: Profile, params: GameParams): Payoffs {
  const k = numLeavers(p);
  const stay = k < 3 ? stayValue(params, 3 - k) : 0;
  const leave = k > 0 ? -params.t[k - 1] : 0;
  return [0, 1, 2].map((i) => (p[i] === 'L' ? leave : stay)) as unknown as Payoffs;
}

export function allProfiles(): Profile[] {
  const out: Profile[] = [];
  for (const a of ['S', 'L'] as const)
    for (const b of ['S', 'L'] as const) for (const c of ['S', 'L'] as const) out.push([a, b, c]);
  return out;
}

function withStrategy(p: Profile, i: PlayerIndex, s: Strategy): Profile {
  const next = [...p] as [Strategy, Strategy, Strategy];
  next[i] = s;
  return next;
}

export function gainFromSwitching(player: PlayerIndex, p: Profile, params: GameParams): SwitchGain {
  const from = p[player];
  const to: Strategy = from === 'S' ? 'L' : 'S';
  const gain = payoff(withStrategy(p, player, to), params)[player] - payoff(p, params)[player];
  return { player, from, to, gain };
}

/** Ties (gain exactly 0) count as no gain; see `validateParams` for the tie warning. */
export function isPureNash(p: Profile, params: GameParams): boolean {
  return ([0, 1, 2] as const).every((i) => gainFromSwitching(i, p, params).gain <= EPS);
}

export function pureEquilibria(params: GameParams): Profile[] {
  return allProfiles().filter((p) => isPureNash(p, params));
}

/**
 * One player switches: the one with the largest strictly positive gain
 * (ties go to the lowest index). `switched` is null at an equilibrium.
 */
export function bestResponseStep(
  p: Profile,
  params: GameParams,
): { profile: Profile; switched: SwitchGain | null } {
  let best: SwitchGain | null = null;
  for (const i of [0, 1, 2] as const) {
    const g = gainFromSwitching(i, p, params);
    if (g.gain > EPS && (best === null || g.gain > best.gain + EPS)) best = g;
  }
  if (!best) return { profile: p, switched: null };
  return { profile: withStrategy(p, best.player, best.to), switched: best };
}

/**
 * Best-response path from `p`, including the start. This is a symmetric singleton
 * congestion game, so every improving switch raises Rosenthal's potential and
 * the path is finite; `maxSteps` is only a guard.
 */
export function adjustPath(p: Profile, params: GameParams, maxSteps = 50): Profile[] {
  const path: Profile[] = [p];
  let cur = p;
  for (let i = 0; i < maxSteps; i++) {
    const { profile, switched } = bestResponseStep(cur, params);
    if (!switched) break;
    path.push(profile);
    cur = profile;
  }
  return path;
}

/** Probabilities that m = 0, 1, 2 of the two other fans leave. */
function othersDistribution(q: MixedProfile, i: PlayerIndex): [number, number, number] {
  const [a, b] = ([0, 1, 2] as const).filter((j) => j !== i).map((j) => q[j]);
  return [(1 - a) * (1 - b), a * (1 - b) + b * (1 - a), a * b];
}

/** Fan i's expected payoff from leaving and from staying against the others' q. */
export function options(
  i: PlayerIndex,
  q: MixedProfile,
  params: GameParams,
): { leave: number; stay: number } {
  const pr = othersDistribution(q, i);
  let leave = 0;
  let stay = 0;
  for (let m = 0; m < 3; m++) {
    leave += pr[m] * -params.t[m];
    stay += pr[m] * stayValue(params, 3 - m);
  }
  return { leave, stay };
}

export function expectedPayoffs(q: MixedProfile, params: GameParams): Payoffs {
  return ([0, 1, 2] as const).map((i) => {
    const o = options(i, q, params);
    return q[i] * o.leave + (1 - q[i]) * o.stay;
  }) as unknown as Payoffs;
}

/** Largest gain any fan gets by deviating alone; zero iff q is a Nash equilibrium. */
export function regret(q: MixedProfile, params: GameParams): number {
  let worst = 0;
  for (const i of [0, 1, 2] as const) {
    const o = options(i, q, params);
    const now = q[i] * o.leave + (1 - q[i]) * o.stay;
    worst = Math.max(worst, Math.max(o.leave, o.stay) - now);
  }
  return worst;
}

/** Roots in (0, 1) of g0 (1-q)^2 + 2 g1 q (1-q) + g2 q^2 = 0 (all three fans indifferent). */
function symmetricRoots(params: GameParams): number[] {
  const g = leaveGains(params);
  const a = g[0] - 2 * g[1] + g[2];
  const b = 2 * (g[1] - g[0]);
  const c = g[0];
  let roots: number[] = [];
  if (Math.abs(a) < 1e-12) {
    if (Math.abs(b) > 1e-12) roots = [-c / b];
  } else {
    const disc = b * b - 4 * a * c;
    if (disc >= -1e-12) {
      const r = Math.sqrt(Math.max(disc, 0));
      roots = [(-b + r) / (2 * a), (-b - r) / (2 * a)];
    }
  }
  return roots.filter((x) => x > EPS && x < 1 - EPS).sort((x, y) => x - y);
}

/**
 * Symmetric fully mixed equilibrium q in (0, 1), or null. With the cross term
 * a = t(1) - 2t(2) + t(3) = 0 it is linear, q = (T - V - t(1)) / (2 (t(2) - t(1)))
 * = (T - V - 1)/6 for the paper's values. Otherwise quadratic; if two roots lie
 * in (0, 1) the smaller is returned.
 */
export function symmetricMixedQ(params: GameParams): number | null {
  const roots = symmetricRoots(params);
  return roots.length ? roots[0] : null;
}

/** max over p of min over the others' behaviour m of the expected payoff (§5.4). */
export function safetyValue(params: GameParams): number {
  const lines = [0, 1, 2].map((m) => ({ l: -params.t[m], s: stayValue(params, 3 - m) }));
  const h = (p: number) => Math.min(...lines.map((x) => p * x.l + (1 - p) * x.s));
  const cands = [0, 1];
  for (let i = 0; i < 3; i++)
    for (let j = i + 1; j < 3; j++) {
      // p (l_i - s_i) + s_i = p (l_j - s_j) + s_j
      const den = lines[i].l - lines[i].s - (lines[j].l - lines[j].s);
      if (Math.abs(den) > 1e-12) {
        const p = (lines[j].s - lines[i].s) / den;
        if (p > 0 && p < 1) cands.push(p);
      }
    }
  return Math.max(...cands.map(h));
}

function fmtNum(x: number): string {
  return String(+x.toFixed(4));
}

/** Warnings about the parameters; empty for the paper's values. */
export function validateParams(params: GameParams): string[] {
  const out: string[] = [];
  const { t } = params;
  const g = leaveGains(params);
  if (!params.Tbystayers) {
    if (!(t[0] < t[1] && t[1] < t[2]))
      out.push('t(1) < t(2) < t(3) fails: early traffic should get worse with every extra leaver.');
    if (!(t[0] < params.T))
      out.push('t(1) < T fails: leaving alone should beat the post-game jam.');
  } else if (!(g[0] > g[1] && g[1] > g[2])) {
    out.push('Leaving should get less attractive as more fans leave; this fails here.');
  }
  g.forEach((gm, m) => {
    if (Math.abs(gm) < EPS) {
      out.push(
        params.Tbystayers
          ? `Tie: with ${m} other leaver(s), leaving and staying pay the same.`
          : `Tie: T - V = t(${m + 1}) = ${fmtNum(t[m])}; a fan is indifferent and there is a continuum of equilibria.`,
      );
    }
  });
  return out;
}

export function classifyRegime(params: GameParams): Regime {
  const c = params.T - params.V;
  const [t1, t2, t3] = params.t;
  const valid = t1 < t2 && t2 < t3;
  if (params.Tbystayers) {
    const eq = pureEquilibria(params);
    const ks = new Set(eq.map(numLeavers));
    const tie = leaveGains(params).some((x) => Math.abs(x) < EPS);
    const leavers = !tie && ks.size === 1 ? ([...ks][0] as 0 | 1 | 2 | 3) : null;
    return { leavers, costOfStaying: c, tie, label: 'variable post-game cost T(stayers)' };
  }
  if (!valid) {
    return { leavers: null, costOfStaying: c, tie: false, label: 'invalid: t(1) < t(2) < t(3) fails' };
  }
  const tieIdx = params.t.findIndex((x) => Math.abs(x - c) < EPS);
  if (tieIdx >= 0) {
    return { leavers: null, costOfStaying: c, tie: true, label: `T - V = t(${tieIdx + 1})` };
  }
  if (c < t1) return { leavers: 0, costOfStaying: c, tie: false, label: 'T - V < t(1)' };
  if (c < t2) return { leavers: 1, costOfStaying: c, tie: false, label: 't(1) < T - V < t(2)' };
  if (c < t3) return { leavers: 2, costOfStaying: c, tie: false, label: 't(2) < T - V < t(3)' };
  return { leavers: 3, costOfStaying: c, tie: false, label: 'T - V > t(3)' };
}

/** Sum of the three payoffs with k leavers: k(-t(k)) + (3-k)(V-T) (Table 8). */
export function groupTotal(k: 0 | 1 | 2 | 3, params: GameParams): number {
  const leave = k > 0 ? k * -params.t[k - 1] : 0;
  const stay = k < 3 ? (3 - k) * stayValue(params, 3 - k) : 0;
  return leave + stay;
}

/** One leaver beats two for the group iff T - V < 2t(2) - t(1). */
export function oneLeaverBeatsTwo(params: GameParams): boolean {
  return params.T - params.V < 2 * params.t[1] - params.t[0];
}

/**
 * Support enumeration (port of the paper's appendix): each fan plays S, L or mixes
 * (27 supports). Lists every copy of every equilibrium.
 */
export function solveEquilibria(params: GameParams): EquilibriumResult {
  const g = leaveGains(params);
  const found: { q: MixedProfile; kind: EquilibriumKind }[] = [];
  const notes = validateParams(params);
  const supports: string[][] = [];
  for (const a of 'SLM') for (const b of 'SLM') for (const c of 'SLM') supports.push([a, b, c]);

  for (const support of supports) {
    const mixers = support.filter((s) => s === 'M').length;
    const m = support.filter((s) => s === 'L').length;
    let candidates: (number | null)[] = [];
    if (mixers === 0) candidates = [null];
    else if (mixers === 1) {
      if (Math.abs(g[m]) < EPS) {
        notes.push(
          `Degenerate tie: support ${support.join('')} is an equilibrium for a whole range of q (not listed).`,
        );
      }
      continue;
    } else if (mixers === 2) {
      const den = g[m] - g[m + 1];
      if (Math.abs(den) > 1e-12) candidates = [g[m] / den];
    } else {
      candidates = symmetricRoots(params);
    }
    for (const x of candidates) {
      if (x !== null && !(x > EPS && x < 1 - EPS)) continue;
      const q = support.map((s) => (s === 'M' ? (x as number) : s === 'L' ? 1 : 0)) as unknown as MixedProfile;
      if (regret(q, params) > EPS) continue;
      if (found.some((f) => f.q.every((v, i) => Math.abs(v - q[i]) < EPS))) continue;
      found.push({ q, kind: mixers === 0 ? 'pure' : mixers === 2 ? 'partly-mixed' : 'fully-mixed' });
    }
  }

  const all: Equilibrium[] = found.map(({ q, kind }) => {
    const payoffs = expectedPayoffs(q, params);
    return { kind, q, payoffs, sum: payoffs[0] + payoffs[1] + payoffs[2] };
  });
  const groupTotalByLeavers = [0, 1, 2, 3].map((k) => groupTotal(k as 0 | 1 | 2 | 3, params)) as unknown as
    readonly [number, number, number, number];
  const interior = symmetricMixedQ(params);
  const symmetricQ =
    interior !== null
      ? interior
      : regret([0, 0, 0], params) < EPS
        ? 0
        : regret([1, 1, 1], params) < EPS
          ? 1
          : null;

  return {
    params,
    pure: pureEquilibria(params),
    all,
    regime: classifyRegime(params),
    symmetricQ,
    safetyValue: safetyValue(params),
    groupTotalByLeavers,
    bestEquilibriumSum: all.length ? Math.max(...all.map((e) => e.sum)) : NaN,
    notes: [...new Set(notes)],
  };
}

/** The map B of §5.5: q_i -> (q_i + cL) / (1 + cL + cS). Fixed points are the Nash equilibria. */
export function nashMap(q: MixedProfile, params: GameParams): MixedProfile {
  return ([0, 1, 2] as const).map((i) => {
    const o = options(i, q, params);
    const now = q[i] * o.leave + (1 - q[i]) * o.stay;
    const cL = Math.max(o.leave - now, 0);
    const cS = Math.max(o.stay - now, 0);
    return (q[i] + cL) / (1 + cL + cS);
  }) as unknown as MixedProfile;
}

/**
 * D = B(q) - q on the square q1 = q2 = x, q3 = y, projected to (dq1, dq3).
 * Grid of n x n points including the edges.
 */
export function displacementField(
  params: GameParams,
  n = 11,
): { x: number; y: number; dx: number; dy: number }[] {
  const out: { x: number; y: number; dx: number; dy: number }[] = [];
  for (let iy = 0; iy < n; iy++)
    for (let ix = 0; ix < n; ix++) {
      const x = ix / (n - 1);
      const y = iy / (n - 1);
      const b = nashMap([x, x, y], params);
      out.push({ x, y, dx: b[0] - x, dy: b[2] - y });
    }
  return out;
}

/** Single-population expected gain from leaving when each other fan leaves w.p. q (§5.5): 2 - 6q, 4 - 6q. */
export function singlePopulationGain(q: number, params: GameParams): number {
  const g = leaveGains(params);
  return g[0] * (1 - q) ** 2 + 2 * g[1] * q * (1 - q) + g[2] * q * q;
}

/** Root in (0, 1) of w^3 + 4w^2 - 1 = 0 (grim-trigger threshold, about 0.4728; printed 0.473). */
export function repeatedGameThreshold(): number {
  const f = (w: number) => w ** 3 + 4 * w ** 2 - 1;
  let lo = 0;
  let hi = 1;
  for (let i = 0; i < 200; i++) {
    const mid = (lo + hi) / 2;
    if (f(mid) < 0) lo = mid;
    else hi = mid;
  }
  return (lo + hi) / 2;
}

/** Payoff from following the one-leaver rotation for the fan who just had a turn. */
export function graceFollow(w: number): number {
  return (-5 - 5 * w - w * w) / (1 - w ** 3);
}

/** Payoff from deviating once and then being punished. */
export function graceDeviate(w: number): number {
  return -4 - (5 * w) / (1 - w);
}

export function expectedOverStates(
  values: Record<ScoreState, number>,
  probs: StateProbabilities,
): number {
  return values.close * probs.close + values.ordinary * probs.ordinary + values.blowout * probs.blowout;
}
