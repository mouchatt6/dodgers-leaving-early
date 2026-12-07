# Decisions

## Kickoff answers (2026-12-07)
- Paper PDF: the user adds `paper/math_167_final_project_v2.0.pdf` (and `paper/figures/*.png` if available) before the run. If the PDF is missing at Phase 0, compile `main.tex` with latexmk, regenerating the two field figures with a Python script that follows map B. Re-check for the user's PDF before deploy and prefer theirs.
- §5.5 displacement-field figure: recompute it as an SVG from `src/lib/game.ts` (ordinary/blowout tabs, equilibrium dots) in the stability appendix panel. Don't embed PNGs.
- Vercel project name: `dodgers-leaving-early` (account `mouchatt6`).
- Byline: "Moulik Chatterjee, Andrew Chen, Devansh Mishra · Math 167, UCLA · December 2026".

## Preflight notes
- The orchestrator file is `ORCHESTRATOR_PROMPT.md`; the user's request said "ORCHESTRATION_PROMPT.md", which means the same file.
- Node v25.6.1 is a Current release, not LTS. Proceed with it locally; pin `engines`/Vercel to Node LTS (22.x) so deploys use LTS.
- main.tex is treated as final: it has no TODOs and already contains the §7 "Mixing pays more" wording.

## Run decisions
- The user added `paper/math_167_final_project_v2.0.pdf` and `paper/nash_field_{ordinary,blowout}.png` (the PNGs sit in `paper/`, not `paper/figures/`). The PDF text contains the final edits (the §7 "Mixing pays more" wording, no TODO), so it is copied unchanged to `public/paper.pdf` and no recompile is needed. The PNGs are the visual reference for the recomputed SVG field figure; they are not embedded (kickoff answer).
