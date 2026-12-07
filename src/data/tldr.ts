/** TL;DR bullets, taken from the paper's abstract (identical to content/tldr.mdx). */
export const TLDR_BULLETS: string[] = [
  'In our three-player model, the answer depends on the score. In a close game everyone stays. In an ordinary game exactly one third of the crowd leaves in every pure equilibrium, and in a blowout two thirds leave, which is one third more than is best for the fans as a group.',
  'Every mixed equilibrium gives a fan who mixes exactly the safety value, so a fan who randomizes gains nothing from the option of leaving early. When the three groups act as separate blocs, only the pure equilibria survive small disturbances.',
  'Raising the value of staying or lowering post-game traffic helps in every state. Slowing all early leavers makes fans worse off on average (at the paper’s illustrative probabilities), while slowing only a crowded early exit removes the excess leaving and raises the fans’ total payoff.',
  'A rotating early-exit signal changes no payoff but lets the fans share the best equilibrium fairly.',
];

/** Caveat shown under the bullets (main.tex §2.1 and §7). */
export const TLDR_CAVEAT =
  'All payoff numbers are illustrative: they were chosen to match the order of a fan’s preferences and have not been measured.';
