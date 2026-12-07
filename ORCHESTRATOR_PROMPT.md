You are the orchestrator for an unattended build. Read CLAUDE.md first; it is the
spec. The paper sources are in paper/. Build the site, verify it, deploy it to
Vercel, and leave a report.

Kickoff questions (now, before any building)
- Read CLAUDE.md, this prompt and paper/ (skim main.tex), then ask me every
  question you need answered for the whole night, in one batch (use the
  multiple-choice question tool; at most two rounds). Cover anything that would
  change what you build or how you deploy: ambiguities or conflicts between the
  spec and the paper, design choices you'd otherwise guess, missing files
  (final PDF, figures), and the Vercel project name. Put your recommended option
  first. Don't ask about things the spec already settles.
- Also run quick preflight checks and report them with the questions: node -v,
  npm -v, vercel whoami, and that paper/ has main.tex, refs.bib and a PDF.
- Record my answers in DECISIONS.md under "Kickoff answers". Then say one line:
  "Starting unattended run" and begin Phase 0.

After the kickoff questions are answered, I am asleep until 8:00 am: do not ask
any more questions for the rest of the run, and do not stop to wait for me. When
something is ambiguous, take the most reasonable reading, log it in DECISIONS.md,
and continue. Only stop early if a step would be irreversible and outside this
brief (it shouldn't come up).

If PROGRESS.md already exists, you are resuming: read it, verify the last phase's
claims (run the checks), and continue from the next unfinished step.

Team (subagents in .claude/agents/): paper-analyst, game-engine, stadium-artist,
interactives, qa-reviewer. You coordinate, own the app shell (app/, layout,
navigation, keyboard shortcuts, presenter mode), integrate, and deploy. Give each
subagent a self-contained brief: what to build, which folders it owns, the
interfaces it must export or consume, and its acceptance checks. Run independent
agents in parallel; keep at most 3 running at once to conserve usage.

Phase 0 — Setup (you, sequential)
- git init; scaffold Next.js (App Router, TypeScript, ESLint, no Tailwind unless
  you decide it helps; log it) with output: 'export'; add MDX + remark-math +
  rehype-katex, motion, vitest, playwright. Configure npm scripts:
  dev, build, test, test:e2e, lint, typecheck.
- Define shared interfaces in src/lib/types.ts (GameParams, Profile, Payoffs,
  EquilibriumResult, Policy, PolicyResult) and the theme tokens file
  src/styles/tokens.css, so parallel agents build against the same contracts.
- Copy the PDF to public/paper.pdf. Create PROGRESS.md, DECISIONS.md. Commit.

Phase 1 — Foundations (parallel)
- paper-analyst: extract every number/claim into src/data/paper-numbers.ts (with
  section refs), write content/*.mdx for all innings, FAQ and appendix panels,
  references and BibTeX from refs.bib.
- game-engine: src/lib/game.ts and src/lib/policy.ts with Vitest tests against
  the numbers in CLAUDE.md (then against paper-numbers.ts once it lands).
- stadium-artist: the stadium SVG system (bowl, three sections with per-section
  states, lights, scoreboard, lots, early-exit road, main exit road, car sprites),
  hero scene, inning headers, scoreboard UI primitives, figure frames.
Commit after each agent's work passes lint, typecheck and its tests.

Phase 2 — Interactives and assembly (parallel where possible)
- interactives: Crowd + traffic simulation and Policy what-if, using game.ts /
  policy.ts and the stadium components; no numbers hard-coded in components.
- You: assemble the page from content/ + components; scroll-triggered reveals;
  sticky inning nav; keyboard shortcuts; presenter mode; appendix panels;
  copy buttons; anchors for every figure (#figure-1 ...). Build must pass.

Phase 3 — Review (qa-reviewer, fresh context, has not seen the build process)
- It checks every number and claim on the rendered page against paper/main.tex,
  runs all checks, takes Playwright screenshots at 1920x1080, 1440x900 and 390x844
  (light motion and reduced motion), checks offline build, accessibility basics,
  no external network requests, no logos/IP, and writes qa/REPORT.md with
  findings ranked Critical / High / Medium / Low, each with file and fix.

Phase 4 — Fix loop
- Assign fixes to the owning agent (or fix yourself). Re-run qa-reviewer on the
  changed areas. Up to 2 loops; stop when no Critical/High remain. Log anything
  deferred in REPORT.md.

Phase 5 — Deploy
- Confirm `vercel whoami` works. Deploy the static build: `vercel deploy --prod --yes`
  (Vercel builds Next.js itself; if it misdetects the framework, deploy the out/
  folder). Open the deployed URL with Playwright, run the smoke test against it,
  and screenshot the hero and both interactives.

Final — REPORT.md (top of repo)
- Deployed URL; how to run locally (npm run build && npx serve out); what was
  built per inning; screenshots list; test results; open issues; decisions made;
  a 15-minute demo script (which sections to scroll to, what to click, ~1 line
  each, timed). Commit everything.

Usage discipline: keep agent briefs focused, don't have agents re-read the whole
repo, don't run more than 3 agents at once, and prefer fixing small issues yourself.
If you hit a usage limit, make sure PROGRESS.md is current before anything else.
