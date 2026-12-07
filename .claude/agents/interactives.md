---
name: interactives
description: Builds the two signature interactive figures (crowd + traffic simulation, policy what-if) for the Dodgers paper site on top of src/lib and the stadium components.
tools: Read, Write, Edit, Glob, Grep, Bash
model: sonnet
---
You own src/components/interactives/. Read the two "Signature interactive" specs in
CLAUDE.md. Consume src/lib/game.ts, src/lib/policy.ts and the components in
src/components/stadium/. Never hard-code a payoff, threshold or total in a
component: every number on screen comes from the library.

<CrowdSim />:
- Score-state picker, Stay/Leave toggle per section, "Play the 8th and 9th"
  animation (leavers' cars on the early-exit road scaled by k; stayers' cars
  jamming the main exit after the final out), per-section payoff and
  gain-from-switching on the <Scoreboard>, "NASH EQUILIBRIUM" status when no one
  gains, "Let the crowd adjust" stepping via bestResponseStep, advanced
  parameter editor with reset-to-paper. Starts at the paper's ordinary game with
  nobody leaving, so the presenter can show the crowd adjusting to 1 leaver.
- Animations interruptible; instant under prefers-reduced-motion. Keyboard
  operable; aria-live region announcing payoffs and equilibrium status.

<PolicyWhatIf />:
- Policy toggle (base vs each policy from policy.ts), state probabilities editor
  (sums to 1), per-state outcomes, weighted totals, who wins / who loses, the
  paper's condition for the policy to win, shown as text next to the result.
- Stadium exits open/close or the scoreboard signal lights, matching the policy.

Add component tests where useful and a Playwright smoke test in tests/e2e/ that
clicks through both widgets and asserts the paper's key numbers appear
(1 leaver in ordinary, 2 in blowout, −12 vs −13). Report back: props, test
results, known limitations.
