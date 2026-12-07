import { SCORE_STATES, type GameParams, type ScoreState } from '@/lib/types';
import {
  PAPER_MODEL,
  PAPER_PROBS,
  STATE_LABELS,
  groupTotal,
  paramsFor,
  solveEquilibria,
  classifyRegime,
} from '@/lib/game';
import { evaluatePolicy } from '@/lib/policy';
import { fixed, fmt, tuple } from './format';

const SHORT: Record<ScoreState, string> = { close: 'Close', ordinary: 'Ordinary', blowout: 'Blowout' };

/** Table 2: one fan's payoff as a function of how many others leave. */
export function OwnPayoffTable() {
  const t = PAPER_MODEL.t;
  return (
    <div className="table-wrap">
      <table className="paper-table">
        <thead>
          <tr>
            <th scope="col">Your choice</th>
            <th scope="col">0 others leave</th>
            <th scope="col">1 other leaves</th>
            <th scope="col">2 others leave</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <th scope="row">Stay</th>
            <td>V − T</td>
            <td>V − T</td>
            <td>V − T</td>
          </tr>
          <tr>
            <th scope="row">Leave</th>
            <td>−t(1) = {fmt(-t[0])}</td>
            <td>−t(2) = {fmt(-t[1])}</td>
            <td>−t(3) = {fmt(-t[2])}</td>
          </tr>
        </tbody>
      </table>
    </div>
  );
}

/** Table 3: full symbolic payoff table, one 2×2 block per strategy of Section 3. */
export function PayoffTable() {
  const cell = (k: number, me: 'S' | 'L') => (me === 'S' ? 'V−T' : `−t(${k})`);
  const block = (p3: 'S' | 'L') => (
    <table className="paper-table paper-table--matrix" key={p3}>
      <caption>Section 3 plays {p3 === 'S' ? 'Stay (S)' : 'Leave (L)'}</caption>
      <thead>
        <tr>
          <td />
          <th scope="col">Section 2: S</th>
          <th scope="col">Section 2: L</th>
        </tr>
      </thead>
      <tbody>
        {(['S', 'L'] as const).map((p1) => (
          <tr key={p1}>
            <th scope="row">Section 1: {p1}</th>
            {(['S', 'L'] as const).map((p2) => {
              const k = [p1, p2, p3].filter((s) => s === 'L').length;
              return (
                <td key={p2}>
                  {cell(k, p1)}, {cell(k, p2)}, {cell(k, p3)}
                </td>
              );
            })}
          </tr>
        ))}
      </tbody>
    </table>
  );
  return (
    <div className="table-wrap table-pair">
      {block('S')}
      {block('L')}
    </div>
  );
}

/** Table 4: the chance move. */
export function StateTable() {
  return (
    <div className="table-wrap">
      <table className="paper-table">
        <thead>
          <tr>
            <th scope="col">State</th>
            <th scope="col">V</th>
            <th scope="col">Probability</th>
            <th scope="col">Staying pays V − T</th>
          </tr>
        </thead>
        <tbody>
          {SCORE_STATES.map((s) => {
            const p = paramsFor(s);
            return (
              <tr key={s}>
                <th scope="row">{STATE_LABELS[s]}</th>
                <td>{fmt(p.V)}</td>
                <td>{PAPER_PROBS[s].toFixed(1)}</td>
                <td>{fmt(p.V - p.T)}</td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}

const KIND_LABEL = { pure: 'pure', 'partly-mixed': 'partly mixed', 'fully-mixed': 'fully mixed' } as const;

/** Families of equilibria up to renaming the fans, with copy counts (Table 7). */
function families(params: GameParams) {
  const res = solveEquilibria(params);
  const groups = new Map<string, { kind: keyof typeof KIND_LABEL; rep: (typeof res.all)[number]; copies: number }>();
  for (const e of res.all) {
    const key = e.kind + ':' + [...e.q].map((x) => x.toFixed(6)).sort().join(',');
    const g = groups.get(key);
    if (g) {
      g.copies += 1;
      // Prefer the representative the paper prints: leavers / larger q first.
      if (e.q[0] > g.rep.q[0] || (e.q[0] === g.rep.q[0] && e.q[1] > g.rep.q[1])) g.rep = e;
    } else groups.set(key, { kind: e.kind, rep: e, copies: 1 });
  }
  const order = { pure: 0, 'partly-mixed': 1, 'fully-mixed': 2 };
  return [...groups.values()].sort((a, b) => order[a.kind] - order[b.kind]);
}

/** Table 7: all Nash equilibria per state. */
export function EquilibriaTable() {
  return (
    <div className="table-wrap">
      <table className="paper-table">
        <thead>
          <tr>
            <th scope="col">State</th>
            <th scope="col">Type</th>
            <th scope="col">Copies</th>
            <th scope="col">(q₁, q₂, q₃)</th>
            <th scope="col">(U₁, U₂, U₃)</th>
            <th scope="col">Sum</th>
          </tr>
        </thead>
        {SCORE_STATES.map((s) => {
          const fams = families(paramsFor(s));
          return (
            <tbody key={s} className="paper-table__group">
              {fams.map((f, i) => (
                <tr key={i}>
                  {i === 0 && (
                    <th scope="rowgroup" rowSpan={fams.length}>
                      {SHORT[s]}, V = {fmt(paramsFor(s).V)}
                    </th>
                  )}
                  <td>{KIND_LABEL[f.kind]}</td>
                  <td>{f.copies}</td>
                  <td>{tuple(f.rep.q)}</td>
                  <td>{tuple(f.rep.payoffs)}</td>
                  <td>{fmt(f.rep.sum)}</td>
                </tr>
              ))}
            </tbody>
          );
        })}
      </table>
    </div>
  );
}

/** Table 8: group total when k fans leave; best in each row emphasized. */
export function CoalitionTable() {
  return (
    <div className="table-wrap">
      <table className="paper-table">
        <thead>
          <tr>
            <th scope="col">State</th>
            {[0, 1, 2, 3].map((k) => (
              <th scope="col" key={k}>
                k = {k}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {SCORE_STATES.map((s) => {
            const p = paramsFor(s);
            const row = ([0, 1, 2, 3] as const).map((k) => groupTotal(k, p));
            const best = Math.max(...row);
            const eq = classifyRegime(p).leavers;
            return (
              <tr key={s}>
                <th scope="row">
                  {SHORT[s]}, V = {fmt(p.V)}
                </th>
                {row.map((v, k) => (
                  <td key={k} className={[v === best ? 'is-best' : '', k === eq ? 'is-eq' : ''].join(' ').trim() || undefined}>
                    {v === best ? <strong>{fmt(v)}</strong> : fmt(v)}
                    {k === eq && <span className="eq-mark" aria-label="pure equilibrium"> ●</span>}
                  </td>
                ))}
              </tr>
            );
          })}
        </tbody>
      </table>
      <p className="table-legend">
        Bold: the best group total in each row. ●: the number of leavers in the state&rsquo;s pure equilibria.
      </p>
    </div>
  );
}

/** Table 9: regimes of the cost of staying T − V. */
export function RegimeTable() {
  const [t1, t2, t3] = PAPER_MODEL.t;
  const LOWER: Record<ScoreState, string> = { close: 'close game', ordinary: 'ordinary game', blowout: 'blowout' };
  const example = (leavers: number) => {
    const s = SCORE_STATES.find((st) => classifyRegime(paramsFor(st)).leavers === leavers);
    if (!s) return 'none';
    const p = paramsFor(s);
    return `${LOWER[s]}, T − V = ${fmt(p.T - p.V)}`;
  };
  const rows = [
    { cond: 'T − V < t(1)', vals: `< ${fmt(t1)}`, k: 0 },
    { cond: 't(1) < T − V < t(2)', vals: `${fmt(t1)} – ${fmt(t2)}`, k: 1 },
    { cond: 't(2) < T − V < t(3)', vals: `${fmt(t2)} – ${fmt(t3)}`, k: 2 },
    { cond: 'T − V > t(3)', vals: `> ${fmt(t3)}`, k: 3 },
  ];
  return (
    <div className="table-wrap">
      <table className="paper-table">
        <thead>
          <tr>
            <th scope="col">Cost of staying</th>
            <th scope="col">With t = (1, 4, 7)</th>
            <th scope="col">Leavers in a PNE</th>
            <th scope="col">Base-value example</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((r) => (
            <tr key={r.k}>
              <th scope="row">{r.cond}</th>
              <td>{r.vals}</td>
              <td>{r.k}</td>
              <td>{example(r.k)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

/** Table 10: policy comparison (Δ = 1.5, base probabilities). */
export function PolicyTable() {
  const rows = [
    { id: 'base', label: 'Base values' },
    { id: 'raise-V', label: 'V + 1.5, or T − 1.5' },
    { id: 'slow-all-exits', label: 'All t(k) + 1.5' },
    { id: 'cap-early-exit', label: 'Only t(2) + 1.5' },
  ] as const;
  return (
    <div className="table-wrap">
      <table className="paper-table">
        <thead>
          <tr>
            <th scope="col" rowSpan={2}>
              Policy
            </th>
            <th scope="colgroup" colSpan={3}>
              Leavers in a PNE
            </th>
            <th scope="colgroup" colSpan={3}>
              Best sum
            </th>
            <th scope="col" rowSpan={2}>
              Expected sum
            </th>
          </tr>
          <tr>
            {SCORE_STATES.map((s) => (
              <th scope="col" key={'l' + s}>
                {SHORT[s]}
              </th>
            ))}
            {SCORE_STATES.map((s) => (
              <th scope="col" key={'b' + s}>
                {SHORT[s]}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((r) => {
            const res = evaluatePolicy(r.id, PAPER_PROBS, PAPER_MODEL, 1.5);
            return (
              <tr key={r.id}>
                <th scope="row">{r.label}</th>
                {SCORE_STATES.map((s) => (
                  <td key={'l' + s}>{res.states[s].leaversInPure ?? '—'}</td>
                ))}
                {SCORE_STATES.map((s) => (
                  <td key={'b' + s}>{fmt(res.states[s].bestSum)}</td>
                ))}
                <td>{fixed(res.expectedSum)}</td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
