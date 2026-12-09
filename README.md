# Leaving the Dodgers Game Early - Math 167 Final Paper

**A Game-Theoretic Model of Beating the Traffic**: an interactive companion to our final paper.

Live site: **https://dodgers-leaving-early.vercel.app** · Paper (PDF): [`public/paper.pdf`](public/paper.pdf)

## Summary

Fans at Dodger Stadium often leave in the 7th inning to beat the traffic out of the parking lot. But leaving early only pays if few others do the same, so each fan would like to do the opposite of the crowd. We model this as a three-player general-sum game: each player stands for a third of the crowd and chooses to **leave early** or **stay**, after a chance move fixes how much the rest of the game is worth watching (a close game, an ordinary game, or a blowout).

We find every Nash equilibrium, pure and mixed, in each state of the game:

- In a **close game** everyone stays.
- In an **ordinary game** exactly one third of the crowd leaves in every pure equilibrium.
- In a **blowout** two thirds leave, which is one third more than is best for the fans as a group.
- Every mixed equilibrium gives a fan who randomizes exactly the safety value, so randomizing gains nothing. When the three groups act as separate blocs, only the pure equilibria survive small disturbances.

The model's numbers are illustrative. They were chosen to match the order of a fan's preferences, not measured.

## Questions we answered

1. **What will fans do?** We find all Nash equilibria for a close game, an ordinary game and a blowout.
2. **Which outcome is best for the fans?** We compare the equilibria by their payoffs, find each fan's safety value, and test which equilibria survive small disturbances. We also look at what repeated play over a season adds.
3. **What can the stadium do?** We compare policy levers:
   - Raising the value of staying (post-game events) or lowering post-game traffic helps in every state.
   - Slowing all early leavers makes fans worse off on average at our probabilities.
   - Slowing only a crowded early exit removes the excess leaving.
   - A rotating early-exit signal changes no payoff but lets fans share the best outcome fairly.

## The web app

A long-form, interactive article themed as a night game at an original, illustrated stadium. It has:

- a title page;
- nine "innings" that walk through the paper;
- a **crowd and traffic simulation**: pick which sections leave and watch the early exit and the post-game jam; it also has its own page at `/simulation/`;
- a **policy what-if** tool;
- a collapsible appendix with the Python code, references and a BibTeX citation.

### Tech stack

- **Next.js 16** (App Router) + **React 19** + **TypeScript**, exported as a fully static site (`output: 'export'`), with no server or API routes.
- **MDX** for the article content; math rendered at build time with **remark-math + rehype-katex** (KaTeX).
- **motion** (Framer Motion) and hand-built **SVG** for the stadium, cars and scoreboards.
- Plain CSS with design tokens and CSS Modules; fonts self-hosted via `next/font`; build-time syntax highlighting with **shiki**. The built site makes no external network requests.
- **Vitest** unit tests reproduce every number in the paper from the game logic in `src/lib/`; **Playwright** browser tests cover the page and both interactives.
- Deployed on **Vercel**; every push to `main` redeploys.

## Run it locally

Requires **Node.js 22** (LTS) and npm.

```bash
git clone https://github.com/mouchatt6/dodgers-leaving-early.git
cd dodgers-leaving-early
npm install

npm run dev                      # dev server at http://localhost:3000
npm run build && npx serve out   # production build, served as static files
```

Checks:

```bash
npm run lint          # ESLint
npm run typecheck     # TypeScript
npm test              # Vitest unit tests
npx playwright install chromium   # first time only
npm run test:e2e      # Playwright tests (needs a build in out/)
```

### Project layout

| Path | Contents |
|---|---|
| `paper/` | LaTeX source, bibliography and PDF of the paper |
| `content/` | Article text (MDX), one file per inning plus the appendix |
| `src/lib/` | Game and policy logic (payoffs, equilibria, policies) |
| `src/components/` | Stadium art, interactives, figures and page shell |
| `app/` | Pages: `/` (article) and `/simulation/` |
| `tests/` | Unit (`tests/unit`) and browser (`tests/e2e`) tests |

## License

Released under the [MIT License](LICENSE).

Team names and abbreviations on the hero scoreboard are trademarks of their respective owners and are used for illustration only. This project is not affiliated with or endorsed by Major League Baseball or any club. All illustrations are original.

## Authors

Moulik Chatterjee, Andrew Chen, and Devansh Mishra
