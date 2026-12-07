/**
 * Shared contracts for the game logic, the interactives and the page.
 * Owned by the orchestrator. Agents may ADD optional fields or new types,
 * but must not rename or remove existing ones without the orchestrator's say-so.
 *
 * Model (paper §3): three players (each a third of the crowd), pure strategies
 * S (stay to the end) and L (leave in the 7th). A stayer gets V − T; a leaver
 * gets −t(k), where k counts all leavers including themselves.
 */

/** A section's pure strategy: Stay or Leave. */
export type Strategy = 'S' | 'L';

/** Pure profile, index i = Section i+1 (Fan i+1 in the paper). */
export type Profile = readonly [Strategy, Strategy, Strategy];

/** Mixed profile: q_i = probability that bloc i leaves (paper's (q1, q2, q3)). */
export type MixedProfile = readonly [number, number, number];

/** Payoff triple (U1, U2, U3) in utils. */
export type Payoffs = readonly [number, number, number];

/** Index of a section / player. */
export type PlayerIndex = 0 | 1 | 2;

/** The chance move's score states (paper Table 4). */
export type ScoreState = 'close' | 'ordinary' | 'blowout';

export const SCORE_STATES: readonly ScoreState[] = ['close', 'ordinary', 'blowout'] as const;

/** Parameters of one state's game (paper Table 1). */
export interface GameParams {
  /** Value of watching the rest of the game. */
  V: number;
  /** Post-game traffic cost paid by everyone who stays. */
  T: number;
  /** Early-traffic cost per leaver when k = 1, 2, 3 fans leave: [t(1), t(2), t(3)]. */
  t: readonly [number, number, number];
  /**
   * Optional §7 extension: post-game cost when 1, 2 or 3 fans stay, [T(1), T(2), T(3)]
   * (paper: 2, 4, 6). When present it replaces the constant T in the stayer payoff;
   * `T` is then only the nominal base value. Absent in the base model.
   */
  Tbystayers?: readonly [number, number, number];
}

/** Parameters shared by all states; V varies by state. */
export interface ModelParams {
  T: number;
  t: readonly [number, number, number];
  V: Readonly<Record<ScoreState, number>>;
}

/** Probabilities of the three score states; must sum to 1. */
export type StateProbabilities = Readonly<Record<ScoreState, number>>;

/** Gain a player would get by switching unilaterally (positive = would switch). */
export interface SwitchGain {
  player: PlayerIndex;
  from: Strategy;
  to: Strategy;
  /** payoff(after switch) − payoff(now). */
  gain: number;
}

/** Regime of the cost of staying T − V among t(1) < t(2) < t(3) (paper Table 9). */
export interface Regime {
  /** Number of leavers in every pure equilibrium, or null on a tie / invalid order. */
  leavers: 0 | 1 | 2 | 3 | null;
  /** T − V. */
  costOfStaying: number;
  /** True when T − V equals some t(k) (continuum of equilibria; paper §5.7). */
  tie: boolean;
  /** Human-readable inequality, e.g. "t(1) < T − V < t(2)". */
  label: string;
}

export type EquilibriumKind = 'pure' | 'partly-mixed' | 'fully-mixed';

export interface Equilibrium {
  kind: EquilibriumKind;
  q: MixedProfile;
  payoffs: Payoffs;
  /** U1 + U2 + U3. */
  sum: number;
}

/** Everything the site needs about one state's game. */
export interface EquilibriumResult {
  params: GameParams;
  /** All pure Nash equilibria (as profiles). */
  pure: Profile[];
  /** All Nash equilibria (pure, partly mixed, fully mixed), every copy listed. */
  all: Equilibrium[];
  regime: Regime;
  /** Symmetric fully mixed q (null if none in (0,1)); 0 or 1 if the symmetric eq is pure. */
  symmetricQ: number | null;
  /** Safety value of a fan (paper §5.4). */
  safetyValue: number;
  /** Group total U1+U2+U3 for k = 0..3 leavers (paper Table 8). */
  groupTotalByLeavers: readonly [number, number, number, number];
  /** Best group total over all equilibria. */
  bestEquilibriumSum: number;
  /** Warnings, e.g. ties or non-increasing t. Empty for the paper's values. */
  notes: string[];
}

/** Policy levers from paper §6. */
export type PolicyId =
  | 'base'
  | 'raise-V' // §6.1 post-game events: V + Δ in every state
  | 'lower-T' // §6.2 better exits / transit: T − Δ
  | 'slow-all-exits' // §6.3 all t(k) + Δ
  | 'cap-early-exit' // §6.3 only t(2) + Δ (exit capacity cap)
  | 'rotating-signal'; // §6.4 correlated early-exit signal

export interface Policy {
  id: PolicyId;
  /** Short label for the toggle. */
  label: string;
  /** Paper section, e.g. "§6.3". */
  section: string;
  /** One-sentence description of what the stadium does. */
  description: string;
  /** Size of the change in utils (paper uses 1.5); undefined for base / signal. */
  delta?: number;
}

export interface PolicyStateOutcome {
  state: ScoreState;
  params: GameParams;
  /** Leavers in every pure equilibrium (null on a tie). */
  leaversInPure: number | null;
  /** Sum of payoffs in the most beneficial equilibrium (or correlated eq for the signal). */
  bestSum: number;
  /** Per-fan payoffs in that outcome (sorted: leavers first). */
  perFan: Payoffs;
  /** Optional caveat, e.g. that the per-fan numbers are expected values under a signal. */
  note?: string;
}

export interface PolicyResult {
  policy: Policy;
  states: Readonly<Record<ScoreState, PolicyStateOutcome>>;
  /** Probability-weighted best sum. */
  expectedSum: number;
  /** expectedSum − base expectedSum. */
  changeVsBase: number;
  /** Who gains / who loses vs base, in words (from the paper). */
  winnersLosers: string;
  /** Condition under which this policy beats the base model, as stated in the paper. */
  condition: string;
  /** Whether the condition holds at the given probabilities / parameters. */
  beatsBase: boolean;
}
