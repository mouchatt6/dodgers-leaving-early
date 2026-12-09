# Project: "Leaving the Dodgers Game Early" — interactive paper site

Interactive scroll-story website for our Math 167 (UCLA) final paper, "Leaving the
Dodgers Game Early: A Game-Theoretic Model of Beating the Traffic" (Moulik
Chatterjee, Andrew Chen, Devansh Mishra). It is shown live in a 15-minute
presentation to our professor (alongside a separate slide deck) and deployed on
Vercel. The site is NOT a slide deck: it is a long-form, interactive article in the
spirit of a research blog post (TL;DR block, numbered figures with anchors, inline
interactive figures, FAQ, citation block), themed as a night game at Dodger Stadium.

The source of truth is `paper/main.tex` (+ `paper/refs.bib`, `paper/*.pdf`). Every
number, claim and caveat on the site must match it. When this file and the paper
disagree, the paper wins; log the conflict in `DECISIONS.md`.

## Stack (fixed)
- Next.js (App Router) + TypeScript, `output: 'export'` (fully static; no API
  routes, no server actions, no middleware). `images.unoptimized: true`.
- Content in MDX (`@next/mdx` or `next-mdx-remote`), math via `remark-math` +
  `rehype-katex` rendered at build time; KaTeX CSS bundled locally.
- Animation: `motion` (Framer Motion) + plain SVG. No Three.js, no canvas game engine.
- Fonts via `next/font` (self-hosted at build). No runtime CDN requests at all; the
  built `out/` folder must work fully offline (`npx serve out`).
- Tests: Vitest (logic), Playwright (screenshots + smoke). ESLint + `tsc --noEmit` clean.
- Package manager: npm. Node LTS.

## Theme and art direction
- Night game at an illustrated, ORIGINAL 2D stadium: SVG bowl seen from above at a
  3/4 angle, three colored seating sections (one per player), field lights, a
  center-field scoreboard, parking lots ringing the stadium, an early-exit road and a
  main post-game exit road. Flat, clean vector style; subtle motion.
- Palette: deep navy night sky, royal blue, white, field green, warm light-tower
  yellow, brake-light red for traffic. High contrast; readable on a projector.
- Scoreboard UI motif for controls and readouts (segment-style numerals for payoffs,
  inning markers for section headers).
- Section headers are innings: "1st inning — The setting", ... (see Story below).
- Legal/IP: NO MLB or Dodgers logos, the interlocking "LA", the team script
  wordmark, uniforms, mascots, player names or likenesses, or photos of the stadium.
  "Dodger Stadium" appears only as a factual place name in text. All art is drawn
  from scratch. The three sections are "Section 1/2/3" (or "Field level / Loge /
  Top deck"), never team names.
  Exception (user decision, 2026-12-09): the article hero's linescore scoreboard
  may show team abbreviations (LAD home; SF / TOR / NYY away) and, only if
  official files are supplied in `public/logos/`, team logos. Never hand-drawn
  copies of logos. A trademark disclaimer must sit under that scoreboard and in
  the site footer. Everything else stays original art (no script wordmark,
  interlocking "LA", uniforms, mascots, players or stadium photos).
- Respect `prefers-reduced-motion` (animations become instant state changes).
- Presenter-friendly: optimize for 1920x1080 and 1440x900; works down to 390px wide.
  Keyboard: `1`–`9` jump to innings, `A` toggles all appendix panels, `P` presenter
  mode (larger type, hides non-essential chrome). Visible focus rings.

## Story (core story + collapsible appendix)
Hero: "Bottom of the 7th." Animated stadium at night, scoreboard shows the score
state; the question: leave now and beat the traffic, or stay for the end? TL;DR box
with the 3–4 headline findings (worded exactly as hedged in the paper's abstract).

1. **1st — The setting.** Capacity, parking, single-bus transit facts with citations
   (from §2.1). Congestion/bottleneck framing (§2.2).
2. **2nd — The model.** Three players (each a third of the crowd), strategies S/L,
   three score states (close/ordinary/blowout) with V = 6/3/1, post-game jam cost
   T = 6, early-exit cost t(k) = 1, 4, 7 for k leavers. The two payoff rules: a stayer
   gets V − T; a leaver gets −t(k). Table 3 as a styled static figure. Assumptions
   listed plainly.
3. **3rd — Signature interactive #1: Crowd + traffic simulation** (spec below).
4. **4th — Equilibria by score state.** Table 9 / regimes as a static figure:
   close → 0 leavers, ordinary → 1, blowout → 2; the regime boundaries in terms of
   T − V vs t(1), t(2), t(3). Symmetric mixed equilibrium and the safety value
   (mixing gains nothing over the guarantee). Include the general q formula and the
   caveat that it is linear only because t is evenly spaced.
5. **5th — Is the outcome good for the crowd?** Welfare comparison: equilibrium vs
   best group outcome; one-leaver vs two-leaver condition T − V < 2t(2) − t(1).
6. **6th — Signature interactive #2: Policy what-if** (spec below).
7. **7th — What the numbers do and don't claim.** Order-only vs value-dependent
   results; parameter provenance (illustrative, chosen to respect preference order,
   put each state in a distinct regime, avoid ties); how they would be calibrated
   (minutes of delay, lot-clearing time, stated-preference survey, historical
   score margins).
8. **8th — Conclusions** (match §8 wording and hedges).
9. **9th — Questions from the press box** (FAQ, collapsible): why three players and
   not "one fan vs the rest of the crowd"; where V, T, t(k) come from; why
   t(3) > T (bottleneck early exit); what changes with more players; what the
   repeated game adds.

Appendix (collapsible `<details>`-style panels, closed by default, deep-linkable):
stability / Nash map and bloc vs single-crowd dynamics (§5.5); repeated game and
grim trigger threshold (§5.6); regimes and general t (§5.7); correlated equilibrium
details (§6.4); extensions (§7); the Python code appendix (syntax-highlighted,
copy button); references (from refs.bib); BibTeX citation block with copy button;
link to the PDF (copied to `public/paper.pdf`).

## Signature interactive #1 — Crowd + traffic simulation
- The stadium SVG with three sections. Controls: score-state picker
  (close / ordinary / blowout) and a Stay/Leave toggle per section.
- Pressing "Play the 8th and 9th" animates: leaving sections empty out in the 7th
  and their cars stream onto the early-exit road (density and speed scale with k);
  after the final out the stayers' cars fill the main exit and form the jam.
  Animation is illustrative, labeled "not to scale".
- Scoreboard readout per section: payoff, and whether that section would gain by
  switching (arrow + amount). When nobody gains by switching, show
  "Nash equilibrium" on the scoreboard.
- "Let the crowd adjust" button: runs best-response steps one at a time
  (one section switches per step, animated) until it reaches an equilibrium.
- A small toggle for "advanced": edit V, T, t(1..3) (defaults are the paper's);
  a reset-to-paper button. All numbers come from `src/lib/game.ts`.

## Signature interactive #2 — Policy what-if
- Policies from §6 (extract the exact list and conditions from main.tex §6.3–6.4):
  e.g. close all early exits, cap the number of early leavers, a correlated
  "leave now" signal in blowouts. Toggle one policy at a time vs the base model.
- Show per-state outcomes and the probability-weighted total payoff (state
  probabilities 0.3 / 0.5 / 0.2 by default, adjustable, always summing to 1), the
  per-fan effect (who wins, who loses — not Pareto unless the paper says so), and
  the condition under which the policy beats the base case, stated as in the paper.
- Visual: the stadium's exits open/close or a scoreboard "signal" lights up; bar or
  ledger comparison of totals. All numbers from `src/lib/policy.ts`.

## Numbers the tests must reproduce (verify each against main.tex; fixtures file
`src/data/paper-numbers.ts` holds every number with its section reference)
- T = 6; t = (1, 4, 7); V = 6 / 3 / 1 for close / ordinary / blowout; state
  probabilities 0.3 / 0.5 / 0.2.
- Stayer payoff V − T: 0 / −3 / −5. Pure equilibria: 0 / 1 / 2 leavers.
- Ordinary game: one leaver gets −1, a second would get −4 (< −3), so one leaves.
  Blowout: a second leaver gets −4 (> −5), a third would get −7 (< −5), so two leave.
- Fully mixed symmetric equilibrium q = (T − V − 1)/6 for evenly spaced t; general
  cross term t(1) − 2t(2) + t(3); quadratic otherwise.
- Correlated equilibrium in a blowout (signal tells one or two groups to leave,
  probability 1/2 each): total −12 vs best Nash total −13.
- Repeated-game grim trigger: w³ + 4w² − 1 ≥ 0, i.e. w ≥ 0.473 (w = chance of
  meeting in another blowout); punishment = pure equilibrium where the deviator stays.
- One leaver beats two (for the group) iff T − V < 2t(2) − t(1).
- Any other number shown on the site (policy totals, thresholds) must be computed by
  the library and checked by a test against the value printed in main.tex.

## Repo layout (each agent owns its folders; don't edit another agent's folder
without the orchestrator's say-so)
- `paper/` — inputs (read-only).
- `content/` — MDX sections and FAQ (paper-analyst).
- `src/data/` — fixtures, references, citation (paper-analyst).
- `src/lib/` + `tests/unit/` — game and policy logic (game-engine).
- `src/components/stadium/`, `src/styles/`, `public/art/` — art and theme
  (stadium-artist).
- `src/components/interactives/` — the two signature widgets (interactives).
- `app/` and layout shell — orchestrator.
- `tests/e2e/`, `qa/` — qa-reviewer.

## Working rules
- Questions to the user happen only in the kickoff round at the start (see the
  orchestrator prompt). After that, never ask the user anything: make the call,
  log it in `DECISIONS.md` (one line: decision + reason), keep going. Subagents
  never ask the user questions; they report open questions to the orchestrator.
- Update `PROGRESS.md` after every phase (done / in progress / next), so a fresh
  session can resume from it.
- Commit to git after each phase with a clear message.
- Definition of done: `npm run lint`, `npx tsc --noEmit`, `npm test`,
  `npm run build` all pass; Playwright smoke passes; QA report has no open
  Critical/High items; deployed URL recorded in `REPORT.md`.
