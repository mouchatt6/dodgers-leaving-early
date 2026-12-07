# QA report — round 1

Reviewer: qa-reviewer (fresh context). The subagent harness blocked its report-file write, so the orchestrator transcribed this file from the reviewer's findings. Evidence: `qa/screenshots/`, `qa/scripts/`, `qa/audit-log.txt`.

**Checks:** lint ✅ · tsc ✅ · unit 70/70 ✅ · build ✅ · Playwright 2/2 ✅ · offline, no external requests ✅ · anchors and keys 1–9/A/P ✅ · IP ✅
**Accuracy:** every number and claim on the page matches main.tex.

**Counts:** Critical 0 · High 2 · Medium 6 · Low 13 (the reviewer's summary named 8 of the 13; the other 5 aren't known)

## High
- **H1 — Figure 2 (Table 3) clipped at 1920 and 1440.** The right-hand table overflows by 26px ("−t(2), −t(:"). Cause: `app/page.css` `.table-pair` minmax(300px,1fr) grid with nowrap cells. Fix: stack the two tables. Screenshot: `qa/screenshots/1920-figure-2.png`. Owner: orchestrator.
- **H2 — Animations illegible on a projector.** Cars are ~8px on the bottom edge of the stadium SVG. The exit gates (the policy visual) are clipped at the edge. The jam is only 4–5 cars. There is 300–800px of dead space under the stadium, and presenter mode doesn't enlarge the stadium. Files: `src/components/stadium/Stadium.tsx`, both widgets. Screenshots: `zoom-1920-play-end-roads.png`, `1920-presenter-figure-4.png`. Owner: interactives.

## Medium
- **M1 — The Δ slider shows wins the paper rules out.** At Δ = 1 the cap shows the blowout going −13 → −11 and "beats base", but the paper requires a raise of more than 1 util. At Δ = 3, t(2) = t(3) breaks the model's assumptions and is shown only as "tie". Owner: interactives.
- **M2 — `fmt()` turns decimals into fractions** (4.9 → "−49/10", 14.8 → "−74/5"). Owner: orchestrator.
- **M3 — The signal's −5.90 total is credited to Table 10**, which has no signal row; the number is computed by the site. Owner: interactives.
- **M4 — The hero scoreboard announces itself every 4.5 s** (`role=status`), and the auto-cycle has no pause control. Owner: stadium-artist.
- **M5 — Presenter mode leaves the widget readouts at 13–15px** (ledger, explainer, captions). Owner: interactives.
- **M6 — Dead space in both widgets at 1440 and 1920** (the stadium column is much shorter than the controls column). Owner: interactives.

## Low
- Stars show through the hero text (stadium-artist).
- An orphaned comma in inline math at 390px wraps past the edge (orchestrator).
- No legend for ● in Figure 7 (orchestrator).
- Hyphen-minus used as minus in captions (orchestrator).
- Labels overlap in Figure 10 (orchestrator).
- Link contrast 4.43:1, just under 4.5 (orchestrator).
- Tie and invalid-order labels are unclear in the widgets (interactives).
- Stray `.shot*.mjs` files in the repo root (orchestrator; already gitignored, to be deleted).

## Verdict (round 1)
Not ready to present until H1 and H2 are fixed. Content is accurate.
