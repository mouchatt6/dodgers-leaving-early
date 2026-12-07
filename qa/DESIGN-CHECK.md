# Design check: generic-AI tells

Screenshots: `qa/design/before/`, `qa/design/after/` (1920, 1440, 390 wide; hero, tldr, inning-2, figure-4, figure-9, appendix). Scripts: `qa/design/shoot.mjs`, `qa/design/callout.mjs`.

## High

| # | Tell | Where | Fix | Status |
|---|---|---|---|---|
| H1 | Inter for every surface, including a long article read on a projector | `app/layout.tsx`, `src/styles/tokens.css` | Source Serif 4 for prose (`--font-body`), Barlow (ballpark wayfinding-signage sans) for controls, captions and tables (`--font-ui`), Barlow Condensed for headings and the scoreboard (`--font-display`, replaces Oswald). All loaded through next/font, self-hosted | Fixed |
| H2 | Thin colored bar on the left of each Section 1/2/3 row (CrowdSim) | `CrowdSim.module.css` `.sectionRow`, `CrowdSim.tsx` | One ruled list. Each row starts with a numbered disc in the section's color, matching the numbered markers on the stadium map | Fixed |
| H3 | Uppercase, letter-spaced eyebrow labels above every control group and button | `CrowdSim/PolicyWhatIf.module.css` `.legend`, `.text h3`, `.advanced`, `.phase`; `components.css` `.btn`, `.copy-button` | Legends are sentence-case condensed subheads in white; buttons are sentence-case Barlow. All-caps is kept only on the lit scoreboard, where it belongs | Fixed |
| H4 | Three identical outcome cards (PolicyWhatIf) | `PolicyWhatIf.tsx`, `.module.css` | Ledger: one ruled row per score state, with the best sum and the change right-aligned like a box score. testids kept | Fixed |
| H5 | Centered hero with a kicker, headline, lede, title, byline and two CTA buttons | `app/page.tsx`, `app/page.css` | Removed the kicker, which repeated the title already shown in the byline. The PDF is now a text link instead of a second button, and the lede is balanced. The centered layout stays because the stadium and scoreboard are symmetric | Fixed (partly kept, by choice) |
| H6 | Whole innings invisible at 390px. `Reveal` used `amount: 0.15`, and 15% of a tall inning is taller than a phone screen | `src/components/shell/Reveal.tsx` | `amount: 'some'` plus a −10% bottom margin | Fixed (bug) |

## Medium

| # | Tell | Where | Fix | Status |
|---|---|---|---|---|
| M1 | Callout with a `border-left: 4px` accent and a tinted fill | `Editorial.module.css` `.callout` | Fully bordered inset with a run-in "Caveat" label in a margin column, stacked on narrow screens | Fixed |
| M2 | Pill badge reading "APPENDIX" on every appendix row (redundant; it also pushed the § ref to mid-row) | `components.css` | Removed. The § ref is now right-aligned, and the panels form one ruled list instead of separate cards | Fixed |
| M3 | Inning ordinal set in letter-spaced caps next to the linescore | `Editorial.module.css` `.ord` | Sentence-case "2nd inning" in yellow. The linescore marker is kept because it is on theme | Fixed |
| M4 | Figure frame with a gradient fill and 14px radius; tracked "FIGURE 4" label | `Editorial.module.css` | Flat surface, 8px radius, "Figure 4" in the condensed face | Fixed |
| M5 | Pressed button turned grey-blue on hover, so the active policy looked unselected | `components.css` `.btn` | The pressed state now wins on hover | Fixed |

## Low

- TL;DR heading: 0.22em tracking and glow, reduced to 0.06em. Fixed.
- Mobile hero chip used `border-radius: 999px`; it now uses the board radius. Fixed.
- Paper table captions were set in tracked caps; they are now sentence-case condensed. Fixed.
- Copy: no templated phrasing found in `content/` (grep for delve/seamless/unlock/etc.; no em dashes). Nothing changed.
- Left as is: the uppercase nav tools, the scoreboard caps and its glowing status, the segment numerals and the TL;DR lamps. These are part of the scoreboard motif.
