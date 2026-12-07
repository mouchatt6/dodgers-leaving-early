'use client';

import { useState } from 'react';
import { Stadium } from '@/components/stadium';
import type { GateState } from '@/components/stadium';
import { fmt, fixed, tuple } from '@/components/figures/format';
import { PAPER_MODEL, PAPER_PROBS, STATE_LABELS, paramsFor, validateParams } from '@/lib/game';
import { POLICIES, applyPolicy, capMinimumRaise, evaluatePolicy } from '@/lib/policy';
import type { PolicyId, ScoreState, StateProbabilities } from '@/lib/types';
import { SCORE_STATES } from '@/lib/types';
import styles from './PolicyWhatIf.module.css';

const EPS = 1e-9;
const DEFAULT_DELTA = POLICIES.find((p) => p.delta !== undefined)?.delta ?? 1.5;
const typo = (x: string) => x.replace(/ - /g, ' − ');
const round2 = (x: number) => Math.round(x * 100) / 100;
const signed = (x: number, f: (n: number) => string = fmt) =>
  Math.abs(x) < EPS ? f(0) : `${x > 0 ? '+' : '−'}${f(Math.abs(x))}`;

const GATES: Partial<Record<PolicyId, GateState>> = {
  'slow-all-exits': 'closed',
  'cap-early-exit': 'capped',
};

/** Moves one probability and rescales the other two proportionally so the three sum to 1. */
function moveProb(probs: StateProbabilities, which: ScoreState, value: number): StateProbabilities {
  const v = Math.min(1, Math.max(0, round2(value)));
  const others = SCORE_STATES.filter((s) => s !== which);
  const rest = 1 - v;
  const sum = probs[others[0]] + probs[others[1]];
  const first = sum < EPS ? rest / 2 : (rest * probs[others[0]]) / sum;
  const a = round2(first);
  return { ...probs, [which]: v, [others[0]]: a, [others[1]]: round2(rest - a) } as StateProbabilities;
}

export function PolicyWhatIf() {
  const [id, setId] = useState<PolicyId>('base');
  const [probs, setProbs] = useState<StateProbabilities>(PAPER_PROBS);
  const [delta, setDelta] = useState(DEFAULT_DELTA);

  const res = evaluatePolicy(id, probs, undefined, delta);
  const base = evaluatePolicy('base', probs, undefined, delta);
  const policy = res.policy;
  // Compare the totals as displayed (2 decimals) so the verdict never disagrees with the numbers beside it.
  const change = round2(round2(res.expectedSum) - round2(base.expectedSum));
  // Parameters the chosen change produces; any tie or broken ordering is outside the paper's model.
  const changed = applyPolicy(id, PAPER_MODEL, delta);
  const issues = new Map<string, string[]>();
  if (id !== 'base') {
    for (const st of SCORE_STATES) {
      for (const w of validateParams(paramsFor(st, changed))) {
        issues.set(w, [...(issues.get(w) ?? []), STATE_LABELS[st].toLowerCase()]);
      }
    }
  }
  const outside = issues.size > 0;
  const capRaise = capMinimumRaise();
  const tone = id === 'base' || outside ? undefined : change > EPS ? 'good' : change < -EPS ? 'bad' : undefined;
  const verdict =
    id === 'base'
      ? 'The base model is the benchmark.'
      : outside
        ? 'No verdict at this change size: it leaves the paper’s model (see the warning).'
        : change > EPS
        ? `At these probabilities: beats the base case by ${signed(change, (n) => fixed(n))}`
        : change < -EPS
          ? `At these probabilities: does not beat the base case (${signed(change, (n) => fixed(n))})`
          : 'At these probabilities: ties with the base case (no change in the expected total)';
  const maxAbs = Math.max(Math.abs(base.expectedSum), Math.abs(res.expectedSum), EPS);
  const slotNote =
    id === 'raise-V'
      ? `Post-game event: V + ${fmt(delta)}`
      : id === 'lower-T'
        ? `Faster exit: T − ${fmt(delta)}`
        : id === 'slow-all-exits'
          ? 'Early exits closed until the final out'
          : id === 'cap-early-exit'
            ? 'Early exit capped at one third'
            : id === 'rotating-signal'
              ? 'Signal: LEAVE NOW'
              : 'No intervention';

  return (
    <div className={styles.root} data-testid="policy-whatif">
      <div className={styles.stage}>
        <Stadium
          className={styles.stadium}
          sections={[{ state: 'full' }, { state: 'full' }, { state: 'full' }]}
          gates={{ early: GATES[id] ?? 'open', main: 'open' }}
          signal={id === 'rotating-signal' ? [0, 1] : []}
          showNotToScale
          title={`Stadium under policy: ${policy.label}`}
          scoreboard={
            <div className={styles.slot}>
              <div className={styles.slotTop}>{policy.section} policy</div>
              <div className={styles.slotMain}>{policy.label}</div>
              <div className={styles.slotTop}>{slotNote}</div>
            </div>
          }
        />
        <p className={`${styles.small} ${styles.oSmall}`}>
          Totals use the most beneficial pure equilibrium in each state
          {id === 'rotating-signal'
            ? '; the signal’s expected total is computed by this site from the paper’s per-state values (' +
              SCORE_STATES.map((st) => fmt(res.states[st].bestSum)).join(', ') +
              '); not in Table 10.'
            : ', as in Table 10.'}
        </p>
        {outside && (
          <div className={`${styles.warning} ${styles.oWarn}`} role="alert" data-testid="policy-warning">
            <b>Outside the paper’s model</b>
            <ul>
              {[...issues].map(([w, where]) => (
                <li key={w}>
                  At Δ = {fixed(delta, 1)} ({where.join(', ')}): {typo(w)}
                </li>
              ))}
              {id === 'cap-early-exit' && (
                <li>
                  The paper requires t(2) to rise by more than {fmt(capRaise)} for the cap to remove the second leaver in a
                  blowout; a raise of exactly {fmt(capRaise)} only ties.
                </li>
              )}
            </ul>
          </div>
        )}
        <div className={`${styles.verdict} ${styles.oVerdict}`} data-tone={tone} aria-live="polite" data-testid="policy-verdict">
          {verdict}
        </div>

        <div className={`${styles.text} ${styles.oText}`}>
          <h3>Who wins, who loses</h3>
          <p data-testid="policy-winners">{res.winnersLosers}</p>
          <h3>When does this beat the base case?</h3>
          <p data-testid="policy-condition">{res.condition}</p>
        </div>

      </div>

      <div className={styles.panel}>
        <fieldset className={`${styles.group} ${styles.oPolicy}`}>
          <legend className={styles.legend}>Policy (one at a time)</legend>
          <div className={styles.seg}>
            {POLICIES.map((p) => (
              <button key={p.id} type="button" className="btn" aria-pressed={id === p.id} onClick={() => setId(p.id)}>
                {p.label}
              </button>
            ))}
          </div>
          <p className={styles.desc}>
            <span className={styles.ref}>{policy.section}</span> {policy.description}
          </p>
        </fieldset>

        <fieldset className={styles.group}>
          <legend className={styles.legend}>How likely is each kind of game?</legend>
          <div className={styles.probs}>
            {SCORE_STATES.map((s) => (
              <label key={s} className={styles.probRow}>
                <span>{STATE_LABELS[s]}</span>
                <input
                  type="range"
                  min={0}
                  max={1}
                  step={0.01}
                  value={probs[s]}
                  aria-label={`Probability of ${STATE_LABELS[s].toLowerCase()}`}
                  onChange={(e) => setProbs(moveProb(probs, s, parseFloat(e.target.value)))}
                />
                <span className={styles.probVal}>{fixed(probs[s])}</span>
              </label>
            ))}
          </div>
          <p className={styles.probNote}>
            The three always sum to 1 ({fixed(probs.close + probs.ordinary + probs.blowout)}).{' '}
            <button
              type="button"
              className="btn"
              onClick={() => setProbs(PAPER_PROBS)}
              style={{ minHeight: 32, fontSize: 'var(--fs-0)' }}
            >
              Reset to {SCORE_STATES.map((s) => fixed(PAPER_PROBS[s], 1)).join(' / ')}
            </button>
          </p>
        </fieldset>

        <div className={styles.ledger}>
          {SCORE_STATES.map((s) => {
            const o = res.states[s];
            const b = base.states[s];
            const d = o.bestSum - b.bestSum;
            return (
              <div key={s} className={styles.ledgerRow} data-testid={`policy-state-${s}`}>
                <div className={styles.ledgerState}>
                  {STATE_LABELS[s]}
                  <small>p = {fixed(probs[s])}</small>
                </div>
                <div className={styles.ledgerDetail}>
                  <span>
                    Leavers in a pure equilibrium: <b>{outside ? '—' : (o.leaversInPure ?? 'tie')}</b>
                    {id !== 'base' && !outside && b.leaversInPure !== o.leaversInPure && (
                      <span className={styles.muted}> (base: {b.leaversInPure ?? 'tie'})</span>
                    )}
                  </span>
                  <span>
                    Per fan: <b>{outside ? '—' : tuple(o.perFan)}</b>
                  </span>
                  {o.note && !outside && <span className={styles.muted}>{o.note}</span>}
                </div>
                <div className={styles.ledgerSum}>
                  <span className={styles.muted}>Best sum{id !== 'base' ? ', base → policy' : ''}</span>
                  <span className={styles.big}>
                    {id === 'base' ? fmt(o.bestSum) : outside ? `${fmt(b.bestSum)} → —` : `${fmt(b.bestSum)} → ${fmt(o.bestSum)}`}
                  </span>
                  {id !== 'base' && (
                    <span className={styles.delta} data-sign={outside ? undefined : d > EPS ? 'pos' : d < -EPS ? 'neg' : undefined}>
                      {outside ? 'invalid: t not increasing' : Math.abs(d) < EPS ? 'no change' : `${signed(d)} for the crowd`}
                    </span>
                  )}
                </div>
              </div>
            );
          })}
        </div>

        <div className={styles.bars} role="group" aria-label="Probability-weighted total payoff">
          <div className={styles.legend}>Expected total over the three states (closer to zero is better)</div>
          {(
            [
              ['base', 'Base model', base.expectedSum],
              ['policy', id === 'base' ? 'Selected' : policy.label, res.expectedSum],
            ] as const
          ).map(([kind, label, value]) => (
            <div key={kind} className={styles.barRow}>
              <span>{label}</span>
              <div className={styles.track} aria-hidden="true">
                <div className={styles.fill} data-kind={kind} style={{ width: kind === 'policy' && outside ? '0%' : `${(Math.abs(value) / maxAbs) * 100}%` }} />
              </div>
              <span className={styles.barVal} data-testid={`policy-total-${kind}`}>
                {kind === 'policy' && outside ? '—' : fixed(value)}
              </span>
            </div>
          ))}
          {id === 'rotating-signal' && (
            <p className={styles.small}>
              Signal total: computed from the paper’s per-state values; not in Table 10.
            </p>
          )}
        </div>

        <details className={styles.advanced}>
          <summary>Advanced: size of the change</summary>
          <label className={styles.probRow} style={{ marginTop: 'var(--sp-3)' }}>
            <span>Change (utils)</span>
            <input
              type="range"
              min={0.5}
              max={3}
              step={0.1}
              value={delta}
              disabled={policy.delta === undefined}
              aria-label="Size of the policy change in utils"
              onChange={(e) => setDelta(parseFloat(e.target.value))}
            />
            <span className={styles.probVal}>{fixed(delta, 1)}</span>
          </label>
          <p className={styles.small}>
            The paper uses {fixed(DEFAULT_DELTA, 1)}.{' '}
            <button type="button" className="btn" style={{ minHeight: 32, fontSize: 'var(--fs-0)' }} onClick={() => setDelta(DEFAULT_DELTA)}>
              Reset
            </button>
          </p>
        </details>
      </div>
    </div>
  );
}
