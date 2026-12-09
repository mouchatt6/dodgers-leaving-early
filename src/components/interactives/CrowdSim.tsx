'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { useReducedMotion } from 'motion/react';
import type { CrowdState } from '@/components/stadium';
import { CarStream, Scoreboard, Stadium, SECTION_LABELS } from '@/components/stadium';
import { fmt } from '@/components/figures/format';
import {
  PAPER_MODEL,
  STATE_LABELS,
  bestResponseStep,
  classifyRegime,
  gainFromSwitching,
  isPureNash,
  numLeavers,
  paramsFor,
  payoff,
  validateParams,
} from '@/lib/game';
import type { GameParams, PlayerIndex, Profile, ScoreState, Strategy } from '@/lib/types';
import { SCORE_STATES } from '@/lib/types';
import styles from './CrowdSim.module.css';

const SECTIONS = [0, 1, 2] as const;
const SECTION_VARS = ['var(--c-section-1)', 'var(--c-section-2)', 'var(--c-section-3)'] as const;
const PLAY_MS = 9000;
const STEP_MS = 900;
const EPS = 1e-9;
/** Fraction of the timeline spent on the 7th/8th before the final out. */
const FINAL_OUT = 0.5;
const POST_START = 0.56;
/** Cars drawn per leaver on the early road and per stayer in the jam; illustrative, not to scale. */
const EARLY_CARS_PER_LEAVER = 4;
const JAM_CARS_PER_STAYER = 14;
/** Early-road spacing at one leaver; the stream tightens as 1/k until cars nearly touch. */
const EARLY_SPACING = 120;
const FEEDER_SCALE = 1.4;

const clamp = (x: number) => Math.min(1, Math.max(0, x));
const sectionName = (i: number) => `Section ${i + 1}`;
const sectionFull = (i: number) => `Section ${i + 1} · ${SECTION_LABELS[i]}`;
const typo = (s: string) => s.replace(/ - /g, ' − ');
const verb = (s: Strategy) => (s === 'L' ? 'Leave' : 'Stay');

type DraftKey = 'T' | 't1' | 't2' | 't3' | 'Vclose' | 'Vordinary' | 'Vblowout';

function draftsFromModel(): Record<DraftKey, string> {
  return {
    T: String(PAPER_MODEL.T),
    t1: String(PAPER_MODEL.t[0]),
    t2: String(PAPER_MODEL.t[1]),
    t3: String(PAPER_MODEL.t[2]),
    Vclose: String(PAPER_MODEL.V.close),
    Vordinary: String(PAPER_MODEL.V.ordinary),
    Vblowout: String(PAPER_MODEL.V.blowout),
  };
}

function numbersFromModel(): Record<DraftKey, number> {
  const d = draftsFromModel();
  return Object.fromEntries(Object.entries(d).map(([k, v]) => [k, Number(v)])) as Record<DraftKey, number>;
}

function labelFor(k: DraftKey): string {
  if (k === 'T') return 'T';
  if (k.startsWith('t')) return `t(${k[1]})`;
  return `V (${STATE_LABELS[k.slice(1) as ScoreState].toLowerCase()})`;
}

function caption(p: number | null, k: number): string {
  if (p === null) return 'Press play to watch the 8th and 9th.';
  if (p < 0.12) return k > 0 ? 'Bottom 7th: leavers head for their lots' : 'Bottom 7th: nobody leaves early';
  if (p < FINAL_OUT) return k > 0 ? 'Top 8th: the early-exit road fills' : 'Top 8th: everyone is still watching';
  if (p < POST_START) return 'Final out';
  return k < 3 ? 'Post-game: the main exit jams' : 'Post-game: the stayers are gone, nobody is left to jam';
}

export function CrowdSim() {
  const reduced = useReducedMotion() ?? false;
  const [state, setState] = useState<ScoreState>('ordinary');
  const [profile, setProfile] = useState<Profile>(['S', 'S', 'S']);
  const [highlight, setHighlight] = useState<PlayerIndex | null>(null);
  const [progress, setProgress] = useState<number | null>(null);
  const [busy, setBusy] = useState<'play' | 'adjust' | null>(null);
  const [message, setMessage] = useState('');
  const [drafts, setDrafts] = useState<Record<DraftKey, string>>(draftsFromModel);
  const raf = useRef(0);
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);

  // The last valid number typed in each field; a blank or unparsable field keeps this in effect.
  const [applied, setApplied] = useState<Record<DraftKey, number>>(() => numbersFromModel());
  const num = (k: DraftKey) => applied[k];
  const invalidKeys = (Object.keys(drafts) as DraftKey[]).filter((k) => !Number.isFinite(parseFloat(drafts[k])));
  const params: GameParams = {
    ...paramsFor(state),
    V: num(`V${state}` as DraftKey),
    T: num('T'),
    t: [num('t1'), num('t2'), num('t3')],
  };
  const edited =
    params.T !== PAPER_MODEL.T ||
    params.t.some((x, i) => x !== PAPER_MODEL.t[i]) ||
    SCORE_STATES.some((s) => num(`V${s}` as DraftKey) !== PAPER_MODEL.V[s]);

  const stopAll = useCallback(() => {
    cancelAnimationFrame(raf.current);
    clearTimeout(timer.current);
    setBusy(null);
    setProgress(null);
  }, []);
  useEffect(() => stopAll, [stopAll]);

  const k = numLeavers(profile);
  const pay = payoff(profile, params);
  const gains = SECTIONS.map((i) => gainFromSwitching(i, profile, params));
  const equilibrium = isPureNash(profile, params);
  const tied = SECTIONS.filter((i) => Math.abs(gains[i].gain) < EPS);
  const warnings = validateParams(params);
  const regime = classifyRegime(params);
  const orderBroken = !(params.t[0] < params.t[1] && params.t[1] < params.t[2]);
  const total = pay[0] + pay[1] + pay[2];

  const changeState = (s: ScoreState) => {
    stopAll();
    setState(s);
    setHighlight(null);
    setMessage(`${STATE_LABELS[s]} selected.`);
  };
  const toggle = (i: PlayerIndex, s: Strategy) => {
    if (profile[i] === s) return;
    stopAll();
    const next = [...profile] as [Strategy, Strategy, Strategy];
    next[i] = s;
    setProfile(next);
    setHighlight(i);
    const after = payoff(next, params);
    setMessage(
      `${sectionName(i)} set to ${verb(s)}. Payoffs ${after.map((x) => fmt(x)).join(', ')}. ` +
        (isPureNash(next, params) ? 'Nash equilibrium.' : 'Not an equilibrium.'),
    );
  };

  const play = () => {
    stopAll();
    setHighlight(null);
    if (reduced) {
      setProgress(1);
      setMessage('Final state shown: ' + caption(1, k));
      return;
    }
    setBusy('play');
    setMessage('Playing the 8th and 9th.');
    let start: number | null = null;
    const frame = (now: number) => {
      start ??= now;
      const p = clamp((now - start) / PLAY_MS);
      setProgress(p);
      if (p < 1) raf.current = requestAnimationFrame(frame);
      else {
        setBusy(null);
        setMessage('Done. ' + caption(1, k));
      }
    };
    raf.current = requestAnimationFrame(frame);
  };

  const adjust = () => {
    stopAll();
    let cur = profile;
    const stepMessage = () => {
      const { profile: next, switched } = bestResponseStep(cur, params);
      if (!switched) return null;
      const i = switched.player;
      const text = `${sectionName(i)} switches to ${verb(switched.to)}: payoff ${fmt(payoff(cur, params)[i])} → ${fmt(payoff(next, params)[i])}`;
      cur = next;
      return { next, i, text };
    };
    if (reduced) {
      const lines: string[] = [];
      let last: PlayerIndex | null = null;
      for (let s = stepMessage(); s; s = stepMessage()) {
        lines.push(s.text);
        last = s.i;
      }
      setProfile(cur);
      setHighlight(last);
      setMessage([...lines, lines.length ? 'Equilibrium reached.' : 'Already a Nash equilibrium.'].join('. '));
      return;
    }
    setBusy('adjust');
    const tick = () => {
      const s = stepMessage();
      if (!s) {
        setBusy(null);
        setMessage(cur === profile ? 'Already a Nash equilibrium.' : 'Equilibrium reached: nobody gains by switching.');
        return;
      }
      setProfile(s.next);
      setHighlight(s.i);
      setMessage(s.text);
      timer.current = setTimeout(tick, STEP_MS);
    };
    tick();
  };

  const setDraft = (key: DraftKey, value: string) => {
    stopAll();
    setDrafts((d) => ({ ...d, [key]: value }));
    const n = parseFloat(value);
    if (Number.isFinite(n)) setApplied((a) => ({ ...a, [key]: n }));
  };
  const resetPaper = () => {
    stopAll();
    setDrafts(draftsFromModel());
    setApplied(numbersFromModel());
    setMessage('Parameters reset to the paper’s values.');
  };

  // Animation layout
  const p = progress;
  const a = p === null ? 0 : clamp(p / FINAL_OUT);
  const b = p === null ? 0 : clamp((p - POST_START) / (1 - POST_START));
  const stayers = 3 - k;
  const speed = 1 / (1 + 0.6 * Math.max(0, k - 1));
  const earlyProgress = p === null ? 0 : clamp(((p - 0.15) / 0.8) * speed);
  const sectionStates = SECTIONS.map((i): { state: CrowdState; highlight: boolean } => {
    let st: CrowdState = 'full';
    if (profile[i] === 'L') {
      st = p === null || p < 0.25 ? 'emptying' : 'empty';
    } else if (p !== null && p >= POST_START) {
      st = b < 0.15 ? 'full' : b < 0.6 ? 'emptying' : 'empty';
    }
    return { state: st, highlight: highlight === i };
  }) as [
    { state: CrowdState; highlight: boolean },
    { state: CrowdState; highlight: boolean },
    { state: CrowdState; highlight: boolean },
  ];

  const rows = SECTIONS.map((i) => {
    const g = gains[i];
    const tie = Math.abs(g.gain) < EPS;
    const dir = g.gain > EPS ? 'up' : g.gain < -EPS ? 'down' : null;
    return {
      label: sectionName(i),
      color: SECTION_VARS[i],
      value: pay[i],
      note: `${profile[i] === 'L' ? 'Leaves' : 'Stays'}${tie ? ' · tie (gain 0)' : ''}`,
      arrow: dir,
      arrowLabel: dir
        ? `${g.gain > 0 ? '+' : '−'}${fmt(Math.abs(g.gain))} by ${g.to === 'L' ? 'leaving' : 'staying'}`
        : undefined,
    } as const;
  });
  const status = equilibrium ? 'NASH EQUILIBRIUM' : 'NOT AN EQUILIBRIUM';

  const summaryText =
    `Payoffs ${pay.map((x) => fmt(x)).join(', ')}. ${k} ${k === 1 ? 'leaver' : 'leavers'}. ` +
    (equilibrium ? 'Nash equilibrium.' : 'Not an equilibrium.');

  const explainer = (
      <p className={styles.explainer}>
          A stayer gets V − T = {fmt(params.V)} − {fmt(params.T)} = <b>{fmt(params.V - params.T)}</b>; a leaver gets −t(k):{' '}
          {params.t.map((x, i) => `k = ${i + 1}: ${fmt(-x)}`).join(', ')}.
        </p>
  );

  return (
    <div className={styles.root} data-testid="crowd-sim">
      <div className={styles.stage}>
        <Stadium
          className={styles.stadium}
          sections={sectionStates}
          gates={{ early: 'open', main: 'open' }}
          showNotToScale
          title="Stadium: leavers' cars on the early-exit road, stayers' cars jamming the main exit"
          scoreboard={
            <div className={styles.slot}>
              <div className={styles.slotTop}>
                <span>{STATE_LABELS[state]}</span>
                <span>{p === null ? 'BOTTOM 7' : p < FINAL_OUT ? 'TOP 8' : 'FINAL'}</span>
              </div>
              <div className={styles.slotMain}>{caption(p, k)}</div>
            </div>
          }
        >
          {p !== null && (
            <>
              {SECTIONS.filter((i) => profile[i] === 'L').map((i) => (
                <CarStream key={`f${i}`} path={`feeder-${i + 1}` as 'feeder-1'} count={3} progress={clamp(a / 0.45)} seed={i} scale={FEEDER_SCALE} baseSpacing={60} />
              ))}
              {k > 0 && (
                <CarStream
                  path="early"
                  count={EARLY_CARS_PER_LEAVER * k}
                  progress={earlyProgress}
                  density={k}
                  baseSpacing={EARLY_SPACING}
                  braking={k >= 2}
                  seed={1}
                />
              )}
              {SECTIONS.filter((i) => profile[i] === 'S').map((i) => (
                <CarStream key={`s${i}`} path={`feeder-${i + 1}` as 'feeder-1'} count={3} progress={clamp(b / 0.4)} seed={i + 2} scale={FEEDER_SCALE} baseSpacing={60} />
              ))}
              {stayers > 0 && b > 0 && (
                <CarStream
                  path="main"
                  count={JAM_CARS_PER_STAYER * stayers}
                  progress={clamp((b - 0.25) / 0.75) * 0.7}
                  density={3}
                  braking
                  mode="queue"
                  seed={2}
                />
              )}
            </>
          )}
        </Stadium>
        <div className={styles.caption}>
          <span className={styles.phase} data-testid="crowdsim-phase">{caption(p, k)}</span>
          <span>Illustrative animation — not to scale</span>
        </div>
        {explainer}
        <details className={styles.advanced}>
          <summary>Advanced: edit the parameters</summary>
          <div className={styles.fields}>
            {(
              [
                [`V${state}` as DraftKey, labelFor(`V${state}` as DraftKey)],
                ['T', 'T'],
                ['t1', 't(1)'],
                ['t2', 't(2)'],
                ['t3', 't(3)'],
              ] as const
            ).map(([key, label]) => (
              <label key={key} className={styles.field}>
                {label}
                <input
                  type="number"
                  inputMode="decimal"
                  step="0.5"
                  value={drafts[key]}
                  aria-invalid={invalidKeys.includes(key) || undefined}
                  aria-describedby={invalidKeys.includes(key) ? 'cs-invalid' : undefined}
                  onChange={(e) => setDraft(key, e.target.value)}
                />
              </label>
            ))}
          </div>
          {invalidKeys.length > 0 && (
            <p id="cs-invalid" className={styles.warn} role="alert" data-testid="crowdsim-invalid">
              Enter a number for {invalidKeys.map((k) => labelFor(k)).join(', ')}. Until then the last valid value (
              {invalidKeys.map((k) => fmt(applied[k])).join(', ')}) stays in effect.
            </p>
          )}
          <p className={styles.regime}>
            Regime: <b>{regime.tie ? `${typo(regime.label)} (tie: a section is indifferent)` : typo(regime.label)}</b>
            {regime.leavers !== null && ` → ${regime.leavers} ${regime.leavers === 1 ? 'leaver' : 'leavers'} in every pure equilibrium`}
            {edited ? ' (edited values)' : ' (paper values)'}
          </p>
          {warnings.length > 0 && (
            <ul className={styles.warn}>
              {warnings.map((w) => (
                <li key={w}>{typo(w)}</li>
              ))}
            </ul>
          )}
          <p>
            <button type="button" className="btn" onClick={resetPaper} disabled={!edited}>
              Reset to paper values
            </button>
          </p>
        </details>

      </div>

      <div className={styles.panel}>
        <fieldset className={styles.group}>
          <legend className={styles.legend}>Score state</legend>
          <div className={styles.seg}>
            {SCORE_STATES.map((s) => (
              <button
                key={s}
                type="button"
                className="btn"
                aria-pressed={state === s}
                onClick={() => changeState(s)}
              >
                {STATE_LABELS[s]}
              </button>
            ))}
          </div>
        </fieldset>

        <fieldset className={styles.group}>
          <legend className={styles.legend}>Each section: stay or leave in the 7th</legend>
          <div className={styles.sections}>
            {SECTIONS.map((i) => (
              <div key={i} className={styles.sectionRow}>
                <span className={styles.secNum} style={{ background: SECTION_VARS[i] }} aria-hidden="true">
                  {i + 1}
                </span>
                <span className={styles.sectionName} id={`cs-sec-${i}`}>
                  {sectionName(i)}
                  <small>{SECTION_LABELS[i]}</small>
                </span>
                <div className={styles.toggle} role="group" aria-labelledby={`cs-sec-${i}`}>
                  {(['S', 'L'] as const).map((s) => (
                    <button
                      key={s}
                      type="button"
                      aria-pressed={profile[i] === s}
                      aria-label={`${sectionFull(i)}: ${verb(s)}`}
                      onClick={() => toggle(i, s)}
                    >
                      {verb(s)}
                    </button>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </fieldset>

        <div className={styles.actions}>
          <button type="button" className="btn btn-primary" onClick={play} disabled={busy === 'adjust'}>
            Play the 8th and 9th
          </button>
          <button type="button" className="btn" onClick={adjust} disabled={busy !== null}>
            Let the crowd adjust
          </button>
        </div>

        <div className={styles.score}><Scoreboard title="Payoffs" inning={STATE_LABELS[state].toUpperCase()} rows={rows} status={status} digits={2}>
          <div className={styles.summary}>
            <span>
              Leavers <b data-testid="crowdsim-leavers">{k}</b>
            </span>
            <span>
              Group total <b data-testid="crowdsim-total">{fmt(total)}</b>
            </span>
          </div>
        </Scoreboard></div>

        {(tied.length > 0 || orderBroken) && (
          <ul className={styles.warn} data-testid="crowdsim-warnings">
            {tied.map((i) => (
              <li key={i}>
                Tie: {sectionName(i)} is indifferent (gain 0); the paper avoids ties, so the equilibrium is not unique.
              </li>
            ))}
            {orderBroken && (
              <li>
                Parameters break t(1) &lt; t(2) &lt; t(3): results shown but outside the paper’s model.
              </li>
            )}
          </ul>
        )}
      </div>

      <div className="sr-only" aria-live="polite" aria-atomic="true" data-testid="crowdsim-live">
        {message} {summaryText}
      </div>
    </div>
  );
}
