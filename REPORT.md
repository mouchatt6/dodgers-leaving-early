# Report: "Leaving the Dodgers Game Early" interactive paper site

**Deployed URL:** https://dodgers-leaving-early.vercel.app (public; PDF at /paper.pdf)
**Source:** https://github.com/mouchatt6/dodgers-leaving-early (private)
Vercel project: `mc-personal2/dodgers-leaving-early` (account `mouchatt6`), connected to the GitHub repo: every push to `main` deploys to production, and other branches get preview URLs.

## Run locally
```bash
npm install
npm run build && npx serve out      # fully static; works offline
npm run dev                         # dev server
```
Checks: `npm run lint` · `npx tsc --noEmit` · `npm test` · `npm run build` · `npx playwright test` (set `BASE_URL=https://dodgers-leaving-early.vercel.app` to run it against production).

## Test results (final)
| Check | Result |
|---|---|
| ESLint | clean |
| TypeScript | clean |
| Vitest | **91/91** (every number in CLAUDE.md, Tables 7–10, §5.5–5.6, §7 extension, `paper-numbers.ts` cross-check, property tests, policy wording at Δ ∈ {0.5, 1, 1.5, 3}) |
| `next build` (static export) | passes |
| Playwright | 8/8 (landing, scroll gate ×3, article smoke, keyboard, simulation sub-page, article→sub-page link) |
| External network requests (local `out/` and production) | none (fonts self-hosted, KaTeX rendered at build) |
| QA | round 1: 0 Critical / 2 High (fixed). Round 2 verdict: **ready to present**; the follow-up fix pass closed the remaining Mediums. Details in `qa/REPORT.md` |

## What was built, per inning
- **Landing (title page)**: an original mid-century ribbed-blue sign carrying the title, a once-per-visit lights-on reveal (towers flicker on, gold sheen, stars), and a river of jammed taillights with one car cruising the empty early-exit lane. Full-screen title "Leaving the Dodgers Game Early: A Game-Theoretic Model of Beating the Traffic" in white, authors in gold (paper order), "December 2026" in grey; "Read the article" (a 1.6 s eased glide into the article; until it's clicked, the landing can't be scrolled past) and "Simulation" (to `/simulation/`).
- **Hero ("Bottom of the 7th.")**: a broadcast-style linescore (AWAY/HOME, innings 1–9, R/H/E, B/S/O) cycling three illustrative games (SF, TOR, NYY at LAD); the home 7th and home runs glow gold; trademark disclaimer underneath. Original description:: original night stadium with three colored sections, light towers and a scoreboard cycling close/ordinary/blowout (with a pause button). The byline and links to the simulation and the PDF sit under the title. A TL;DR card follows, worded with the abstract's hedges.
- **1st — The setting**: capacity, parking, bus/no rail, with citations (§2.1); the related games and the bottleneck framing.
- **2nd — The model**: players, strategies, parameters, the two payoff rules, and assumptions. Figure 1 (Table 2), Figure 2 (Table 3), Figure 3 (Table 4).
- **3rd — Play it out (Figure 4, CrowdSim)**: score-state picker, Stay/Leave per section, and "Play the 8th and 9th" (early-exit traffic scales with k, then the post-game jam). The scoreboard shows payoffs, gain from switching and the Nash equilibrium status. "Let the crowd adjust" switches one section per step. Advanced editor for V, T, t(k) with reset to the paper's values; ties and invalid ordering are flagged.
- **4th — Equilibria by score state**: Figure 5 (Table 7, computed by the library) and Figure 6 (Table 9 regimes); the symmetric mixed q = (T − V − 1)/6 with the evenly-spaced caveat; the safety value.
- **5th — Is it good for the crowd?**: Figure 7 (Table 8), the excess leaving in blowouts, and the one-vs-two condition T − V < 2t(2) − t(1).
- **6th — Policy what-if**: Figure 8 (Table 10) and Figure 9 (PolicyWhatIf) cover the six options: base, post-game events, faster exit, close exits, cap the early exit, rotating signal. They include adjustable state probabilities (always summing to 1), a Δ slider, a per-state ledger, expected totals, who wins and who loses, and the paper's condition with a live verdict. Exits close or cap and the "LEAVE NOW" beacon lights on the stadium.
- **7th — What the numbers do and don't claim**: order-only vs value-dependent results, where the parameters come from, how they would be calibrated (labeled as not done in the paper).
- **8th — Conclusions**: follows §8's wording and hedges.
- **9th — Questions from the press box**: FAQ (why three players, where V/T/t come from, why t(3) > T, more players, the repeated game).
- **Simulation sub-page (`/simulation/`)**: the crowd and traffic simulation on its own full-width page, with a back link to the 3rd inning, PDF, presenter mode and the illustrative-numbers caveat. Linked from the nav ("Simulation") and under Figure 4; keys `1`–`9` jump back to that inning in the article.
- **Appendix (Extra innings)**: stability with Figure 10 (the §5.5 Nash-map field recomputed as an SVG), the repeated game and grim trigger, regimes and general t, the correlated equilibrium, extensions (§7), the Python code (highlighted, copy buttons), references, and BibTeX with a copy button. Panels are closed by default and deep-linkable.
- **Shell**: sticky linescore nav; keys `1`–`9` (innings), `A` (all appendix panels), `P` (presenter mode). Reduced-motion support, visible focus rings, works from 390px to 1920px.

## Screenshots
- Production: `qa/deploy/hero-1920.png`, `qa/deploy/crowdsim-1920.png`, `qa/deploy/policy-1920.png`
- QA: `qa/screenshots/` (round 1, `r2-*`, `fix1-*`, `fix2-*`); design pass before/after: `qa/design/`

## Open issues (all Low)
- Cars are small at 390px (phones); fine on laptops and projectors.
- A deep link to a figure lands about 8px under the sticky nav (the reveal animation shifts content after the jump).
- The Node version is pinned to 22.x for Vercel; the local machine runs Node 25 (Current), which also works.

## Decisions
See `DECISIONS.md`. Highlights: kickoff answers (your PDF used as-is, the field figure recomputed as SVG, project name, byline); the paper wins over the spec (bus wording, calibration framed as hypothetical); policies are compared on the best **pure** equilibrium, matching §6's argument; the signal's expected total (−5.90) is labeled as site-computed, not from Table 10; a 6th agent, `ai-design-check`, was added at your request; the KaTeX CSS is pinned to the renderer's version.

## 15-minute demo script
| Time | Where | What to do / say |
|---|---|---|
| 0:00–1:00 | Landing → Hero | Show the title page, press `P` for presenter mode, click **Read the article**. "Bottom of the 7th: leave now or stay?" Let the scoreboard cycle once, then pause it. |
| 1:00–2:00 | TL;DR | Scroll down; read the four findings aloud. |
| 2:00–3:00 | `1` → 1st inning | 56,000 seats, ~16,000 cars, a bus but no rail; the early road is only empty if few use it. |
| 3:00–5:00 | `2` → 2nd inning | Three players, each a third of the crowd. Stayer gets V − T, leaver gets −t(k). Point at Figure 2 and Figure 3 (V = 6/3/1, T = 6). |
| 5:00–8:00 | `3` → Figure 4 | Ordinary game, everyone stays: "Not an equilibrium, +2 by leaving." Click **Let the crowd adjust** → Section 1 leaves → **Nash equilibrium**, 1 leaver. Click **Play the 8th and 9th**. Switch to **Blowout** → adjust → 2 leavers, total −13. Switch to **Close game**: everyone stays. |
| 8:00–9:30 | `4` → Figures 5–6 | All equilibria; regimes by T − V. Mixed q = (T − V − 1)/6 → 1/3 and 2/3. Mixing only earns the safety value. |
| 9:30–10:30 | `5` → Figure 7 | Blowout: best total −11 with one leaver, but the equilibrium gives −13. The second leaver imposes a cost on the first (tragedy of the commons). |
| 10:30–13:00 | `6` → Figure 9 | Click **Post-game events** (−6.10 → −2.25, helps in every state). **Close exits** (worse at these odds; drag Blowout up past 3× Ordinary to flip it). **Cap the early exit** (−5.70; not Pareto: the would-be second leaver goes −4 → −5). **Rotating signal** (blowout −13 → −12, better than any Nash equilibrium). |
| 13:00–14:00 | `7`, `8` | What's illustrative vs order-only. Conclusion: make staying better rather than leaving worse. |
| 14:00–15:00 | `9` / `A` | Open an FAQ if asked; press `A` to show the appendix (Nash field, grim trigger w ≥ 0.473, code, BibTeX). |
