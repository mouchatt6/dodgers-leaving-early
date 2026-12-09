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
- No Tailwind: plain CSS with tokens.css + CSS Modules keeps the theme in one place and avoids fighting the SVG art.
- MDX has no frontmatter; section metadata lives in `src/data/sections.ts`.
- remark-gfm added so MDX can use simple tables; paper tables are still React figure components computed from the library.
- Code appendix is highlighted at build time with shiki (no client JS, no CDN).
- Static figure tables (Tables 2, 3, 4, 7, 8, 9, 10) are orchestrator components in `src/components/figures/`, computed from `src/lib` so no number is hand-typed.
- `bestResponseStep`: the player with the largest positive gain switches, lowest index on ties. It's deterministic so the presenter demo is repeatable.
- Rotating-signal policy: the expected sum is computed from the paper's printed state values (0, −7, −12). The paper prints no expected total for it, so the site labels it as computed.
- Spec vs paper (the paper wins): CLAUDE.md's "single-bus transit" becomes the paper's wording ("a bus service from Union Station exists … no rail connection"). The bottleneck framing is cited to the §3.3 assumption plus the §2.2 mention.
- FAQ calibration plan (minutes of delay, lot-clearing time, stated-preference survey, score margins) is NOT in the paper. It is framed as how one *would* calibrate and labeled "the paper does not carry this out".
- FAQ "one fan vs the rest": the paper is silent, so the answer argues from the model's structure and is flagged in a Note.
- Correlated-signal obedience check (−3 vs −5 when told to leave; a −5/−5 tie when told to stay, with uniformly chosen groups) is our derivation, labeled as such. Orchestrator verified it by hand.
- `sabr` in refs.bib is not cited in main.tex, so it is left out of References.
- Inning 3 reader-facing title: "Play it out: crowd and traffic".
- Policy outcomes use the most beneficial PURE equilibrium per state (bestOver: 'pure'). Reason: §6 argues from pure equilibria ("a smaller increase leaves two leavers in a blowout and makes both worse off"), and this matches Table 10 at Δ = 1.5. Under 'all', a cap raise below 1 has a partly mixed (1,q,q) equilibrium with sum ≈ −11.37 that would contradict the paper's wording.
- Added a 6th subagent `ai-design-check` (at the user's request, 2026-12-07): it audits generic AI-design tells and fixes them in the presentation layer. It runs after Phase 2 assembly and before qa-reviewer, and again after visual fixes in Phase 4.
- Removed app/dev demo pages (stadium, interactives) so they are not published.
- KaTeX CSS pinned to 0.16.47 to match the version rehype-katex renders with. The 0.19 CSS broke inline math, splitting a subscript from its base across a line.
- QA round 2 said "ready to present". I still ran one more targeted fix pass (N1 policy text derived from computed results, N2 decimals for non-thirds, N3 presenter scoreboard, the leftover M4 hero live region, widget lows), because a live Δ-slider drag could otherwise put false sentences on screen. It was verified by the orchestrator, not by a third QA loop (the brief caps the loop at 2).
- `fmt` prints fractions only for thirds, sixths and twelfths; everything else is a decimal (the paper's 11/5 appears only in prose, not via fmt).
- Simulation sub-page at /simulation/ (user request 2026-12-08). The inline Figure 4 stays in the 3rd inning so the article still reads end to end; the sub-page shows the same component full-width.
- Landing page (user request 2026-12-08, answers to clarifying questions): a full-screen title section sits above the existing "Bottom of the 7th" hero, which stays unchanged apart from the byline. The left button is "Read the article" (smooth scroll to the hero; instant under reduced motion), the right button is "Simulation" (to /simulation/). Authors are in the paper's order (Chatterjee, Chen, Mishra). "Math 167, UCLA" is removed from every visible byline, the footers and the meta description; the citation text and BibTeX in the "Cite this paper" panel keep it as citation metadata. The landing title is the page's h1; the hero headline became an h2.
- Hero no longer repeats the paper title and byline (the landing carries them); the footer keeps the byline. Nav background made opaque so nothing shows through it.
- Landing and scoreboard redesign (user, 2026-12-09):
  - "Read the article" scroll is a custom 1.6 s easeInOutCubic glide (`smoothScrollTo`). Native smooth scroll is too fast and can't be tuned. It cancels on wheel, touch, key or mouse; instant under reduced motion.
  - Landing combines an original Googie-style ribbed blue sign carrying the title, a lights-on reveal and a river of taillights. The sign borrows the style of the real Dodger Stadium welcome sign without copying its text or layout.
  - The hero scoreboard becomes a broadcast-style linescore: AWAY/HOME rows with team abbreviations, innings 1–9, R/H/E, B/S/O. The home team's 7th-inning cell and its R total glow gold (bottom of the 7th = home batting). It cycles three invented games: SF @ LAD 3–4 (close), TOR @ LAD 3–6 (ordinary), NYY @ LAD 1–11 (blowout). The user picked "3 opponents" without naming them, so the opponents were the orchestrator's choice.
  - The user asked for team logos. They chose abbreviations without image files, plus a trademark disclaimer under the hero scoreboard and in the footer. CLAUDE.md's IP rule is amended for the hero scoreboard only.
- Landing scroll gate (user, 2026-12-09): a fresh visit to the top of "/" can't scroll past the landing; wheel, touch and the scroll keys are blocked. "Read the article" unlocks the page and glides; "Simulation" goes to the sub-page. Deliberate navigation also unlocks, so nothing becomes unreachable: nav links, the 1–9/A keys, tabbing out of the landing, deep links such as /#inning-3 (the sub-page's back link), and a browser-restored scroll position. The bouncing scroll cue was removed because it invited a scroll that is now blocked. The simulation's board reads "BOTTOM 7".
- Scroll-gate fix (user report "still able to scroll", 2026-12-09). Reproduced two leaks. (1) A scroll during page load ran before the gate attached, and the gate then skipped itself. (2) After "Read the article", the URL kept #article-start, which counted as a deep link, so every reload showed an ungated title screen. Fixes: an inline <head> script locks the landing before first paint; "Read the article" no longer writes a hash; the gate applies when the URL has no hash or #top; a restored mid-article position lifts the lock. Verified in Chromium and WebKit (desktop + iPhone viewport). Scrolling back up to the title page after reading stays free (not re-locked) within that page view.
