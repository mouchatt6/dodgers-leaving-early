# Progress

## Phase 0 — Setup: DONE (2026-12-07)
- git init; hand-scaffolded Next.js 16 (App Router, TS, Turbopack) with `output: 'export'`, `trailingSlash`, unoptimized images.
- MDX via @next/mdx with remark-math + rehype-katex (string plugin names for Turbopack); KaTeX CSS bundled; verified math renders at build.
- Fonts: Inter / Oswald / JetBrains Mono via next/font (self-hosted; no runtime font requests in out/).
- motion, vitest (+jsdom, testing-library), Playwright (chromium installed), serve.
- Scripts: dev, build, test, test:e2e, lint, typecheck. All pass.
- Contracts: `src/lib/types.ts`, `src/styles/tokens.css`. Aliases: `@/*` → src, `@content/*` → content.
- `public/paper.pdf` copied from `paper/math_167_final_project_v2.0.pdf`.
- `app/page.tsx` is a placeholder; `content/_smoke.mdx` is a pipeline smoke file (delete at assembly).

## Phase 1 — Foundations: NEXT
- paper-analyst, game-engine, stadium-artist in parallel.

## Phase 2 — Interactives + assembly: DONE (d9f8158)
- Page assembled (b40881e): hero, TL;DR, 9 innings from MDX, appendix panels (deep-linkable, A toggles), code (shiki) + BibTeX copy, sticky nav, keys 1–9/A/P, presenter mode, figures 1–10.
- Verified: build OK, no console errors, no external requests.
- mdx-components.tsx currently has local STUBS for CrowdSim/PolicyWhatIf (uncommitted); the real version is the committed one minus stubs — restore `import { CrowdSim, PolicyWhatIf } from '@/components/interactives'` once interactives lands.
- interactives: DONE. CrowdSim (figure-4), PolicyWhatIf (figure-9) wired; e2e smoke 2/2 pass on '/'; no horizontal overflow at 1440/390.
## Phase 2.5 — ai-design-check: DONE (report qa/DESIGN-CHECK.md). Also fixed: Reveal never firing on tall innings at 390px; KaTeX CSS/renderer version mismatch. — runs after assembly, before QA
## Phase 3 — QA round 1: DONE — qa/REPORT.md: 0 Critical, 2 High (H1 Table 3 clipped, H2 animation legibility), 6 Medium, 13 Low; content accurate.
## Phase 4 — Fix loop: DONE. Round 1 fixes; round 2 QA verdict 'ready to present'; extra fix pass for N1/N2/N3/M4 + lows. All checks green (91 unit, 2 e2e).
- Orchestrator: H1, M2, Fig 7 legend, Fig 10 label halo, link contrast, caption minus signs (done, uncommitted).
- interactives-fix: H2, M1, M3, M5, M6, tie labels. stadium-artist-fix: M4 hero status/pause, stars behind text.
- Verified #figure-6 deep link on fresh load lands correctly (top=48 at 1440 and 390); audit-log value was a script artifact.
## Phase 5 — Deploy: DONE — https://dodgers-leaving-early.vercel.app (public, smoke 2/2 against production, no external requests)
## Final — REPORT.md: DONE

### Phase 1 status (in progress)
- Agents launched in parallel: game-engine (src/lib, tests/unit), paper-analyst (content/, src/data), stadium-artist (src/components/stadium, src/styles, app/dev/stadium).
- Orchestrator pre-built shell: src/components/shell/{KeyboardShortcuts,InningNav,CopyButton,CodeBlock,Reveal}.tsx (not wired into page yet).
- game-engine: DONE (70 tests passing); revising policy bestSum to pure-equilibrium reading.
- paper-analyst: DONE, committed 1f849fe.
- stadium-artist: running.
- New agent .claude/agents/ai-design-check.md defined (user request).
- Orchestrator: src/components/figures/{Tables.tsx (Tables 2,3,4,7,8,9,10 from lib), NashField.tsx (§5.5 SVG), format.ts}, src/components/shell/MdxParts.tsx (Cite, Faq, ReferenceList). Not yet wired.
