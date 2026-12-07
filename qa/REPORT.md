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

# QA report — round 2

Reviewer: qa-reviewer. Scripts: `qa/scripts/r2-interactives.mjs` (log `qa/r2-interactives.log`), `r2-delta-text.mjs`, `r2-shots.mjs`, `r2-overflow.mjs`, `r2-fig10.mjs`. Screenshots: `qa/screenshots/r2-*.png`.

**Checks:** lint ✅ · tsc ✅ · unit 70/70 ✅ · build ✅ · Playwright 2/2 ✅ · `serve out` on :4210, 0 external requests, 0 console errors ✅ · no page-level horizontal overflow at 390/1440/1920 (tables and code scroll inside their wrappers at 390) ✅ · no stray `.shot*.mjs` in the repo root ✅

**Interactives (correct):** Figure 4 adjusts from SSS/LLL/LSS/LLS to 0/1/2 leavers (totals 0/−7/−13) in all three states, with and without reduced motion. Tie T − V = t(2) (blowout, V = 2) and T − V = t(1) are flagged in the panel and the regime line. Uneven t = (1,2,9) gives 2 leavers. t = (1,9,8) and t(1) > T are flagged. Play-to-end, LLL ("nobody is left to jam") and SSS all work. Figure 9 at Δ = 1.5 matches Table 10 (−6.10 / −2.25 / −6.75 / −5.70). Signal −5.90 is labelled as site-computed. The probabilities always sum to 1.00.

## Round 1 items
- H1 Figure 2 clipped: **fixed** (`r2-1920-figure-2.png`; the tables are stacked and the table width equals its container).
- H2 animation legibility: **fixed**. The stadium fills the column, cars are about 3× larger, the jam has about 14 cars per stayer and the gates are visible (`r2-1440-crowd-play-9800.png`, `r2-1440-policy-Close-exits-until-the-final-out.png`).
- M1 Δ wins the paper rules out: **fixed**. At Δ = 1, ties are flagged and no verdict is shown. At Δ = 3, t(2) = t(3) is flagged and no verdict is shown.
- M2 fractions: **partly fixed**. 4.9 now shows as "4.9", but fifths still appear: Δ = 1.8 gives "V + 9/5" and per-fan "(−1, −6/5, −6/5)", and Δ = 1.1 gives "+11/5 for the crowd" next to "−4.8". See N2.
- M3 signal credited to Table 10: **fixed**.
- M4 hero announcements: **partly fixed**. A pause button was added and works. However, the hero scoreboard still renders `role="status"` and is exposed in the accessibility tree inside the `role="img"` SVG ("status: ORDINARY GAME"), so screen readers still announce it every 4.5 s while it plays. Fix: give `Scoreboard` a `live={false}` prop (or `aria-hidden` on the hero stadium, since the img label already describes it).
- M5 presenter readouts: **fixed for text** (22 px for the winners/losers and verdict text, 30 px for the phase line, 20 px for the ledger). See N3 for the scoreboard.
- M6 dead space: **fixed** at 1440 and 1920.
- Low items: the Figure 7 legend is added ✅; the Figure 10 labels no longer collide with each other, though they still sit on top of the arrows (Low); minus signs are now typographic ✅; the stray files are gone ✅. Stars behind the hero text are faint and acceptable. Link contrast was not re-measured.

## New findings
### Medium
- **N1 — Policy "Who wins, who loses" text is hard-coded to Δ = 1.5 and contradicts the ledger at other Δ.** `src/lib/policy.ts` `describe()`:
  - Cap at Δ = 0.5: the text says "Raises the total in blowouts (−13 to −14), to the best the coalition can reach", but the total falls.
  - Close exits at Δ = 0.5 and 3: the text says "in blowouts −13 to −14 (slightly better)".
  - Post-game events at Δ = 0.5: the text says "the pure equilibria drop from two leavers to one", but the ledger shows 2.

  Fix: derive the wording from the computed outcome (sign of the change, leaver counts), or show the paper's text only at Δ = 1.5 and a neutral computed sentence otherwise. Script: `qa/scripts/r2-delta-text.mjs`.
- **N2 — Fifths in slider-driven numbers** (see M2). Fix: in the widgets, format values from the Δ or probability sliders with decimals. Keep fractions only for the paper's static thirds and twelfths.
- **N3 — Presenter mode shrinks the Figure 4 scoreboard.** At 1920 the payoff digits, the "SECTION n" labels and the NASH/NOT AN EQUILIBRIUM status are smaller than in normal mode, because the panel column narrows. At 1440×900 the whole scoreboard is below the fold, so the presenter has to scroll after every toggle. Screenshots: `r2-1920-presenter-figure-4.png`, `r2-1440-presenter-figure-4.png`. Fix: in presenter mode, keep the panel column width (or put the scoreboard above the toggles) and scale the segment digits up.
### Low
- When the cap is at Δ = 3 (invalid t), the Figure 9 ledger still shows "tie" as the leaver count and "+2 for the crowd". Suggest "—" when the ordering of t is broken.
- An empty advanced field silently falls back to the paper value, so the explainer shows t(1) = 1 while the field is blank (`CrowdSim.tsx` `num()`).
- At 390 px the Figure 9 verdict and explanation render above the policy buttons, so the verdict changes off-screen.
- Rounding: at p_blowout = 0.8 the totals −11.31 and −11.11 sit next to the verdict "+0.21".
- The tiny "ILLUSTRATIVE · NOT TO SCALE" badge and the LOT labels are illegible on a projector. The caption under the figure covers the not-to-scale label.

## Verdict (round 2)
**Ready to present.** There are no open Critical or High items, and every number at the paper's values matches main.tex. N1 should be fixed before the talk if anyone will drag the Δ slider live, because it puts false sentences on screen. N3 matters if the talk uses presenter mode at 1440×900.

## Post-round-2 fix pass (orchestrator-verified)
- N1 fixed: policy text is derived from computed results (+21 unit tests at Δ ∈ {0.5, 1.0, 1.5, 3.0}).
- N2 fixed: fractions only for thirds, sixths and twelfths.
- N3 fixed: presenter mode at 1440×900 shows the controls and scoreboard together, with larger digits.
- M4 fixed: the hero scoreboard has no live region (`Scoreboard live={false}`); the pause button remains.
- Lows fixed: Fig 9 invalid-t ledger shows "—"; empty field marked invalid (last valid value kept); 390px verdict order; rounding consistency; larger NOT TO SCALE and LOT labels; Fig 10 labels on solid backing.
- Fixed: LOT 1 and LOT 3 labels moved above their lots, clear of the light towers (`qa/screenshots/lots-*.png`).
Checks after the fix pass: lint ✅ tsc ✅ unit 91/91 ✅ build ✅ Playwright 2/2 ✅.
