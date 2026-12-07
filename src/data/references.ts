/** Entries cited in main.tex (refs.bib), in the order abbrv would print them. */
export interface Reference {
  key: string;
  text: string;
  url?: string;
}

export const REFERENCES: Reference[] = [
  {
    key: 'arnott',
    text: 'R. Arnott, A. de Palma, and R. Lindsey. Economics of a bottleneck. Journal of Urban Economics, 27(1):111–130, 1990.',
  },
  {
    key: 'arthur',
    text: 'W. B. Arthur. Inductive reasoning and bounded rationality. American Economic Review, 84(2):406–411, 1994.',
  },
  {
    key: 'axelrod',
    text: 'R. Axelrod and W. D. Hamilton. The evolution of cooperation. Science, 211:1390–1396, 1981.',
  },
  {
    key: 'cbs',
    text: 'CBS Los Angeles. No more racing for the exits – Dodger fans have a place to go post-game, 2017. Accessed December 2026.',
    url: 'https://www.cbsnews.com/losangeles/news/no-more-racing-for-the-exits-dodger-fans-have-a-place-to-go-post-game',
  },
  {
    key: 'diekmann',
    text: 'A. Diekmann. Volunteer’s dilemma. Journal of Conflict Resolution, 29(4):605–610, 1985.',
  },
  {
    key: 'ferguson',
    text: 'T. S. Ferguson. A Course in Game Theory. World Scientific, 2020.',
  },
  {
    key: 'guinness',
    text: 'Guinness World Records. Largest current Major League Baseball stadium. Record dated 2012. Accessed December 2026.',
    url: 'https://www.guinnessworldrecords.com/world-records/103405-largest-current-major-league-baseball-stadium',
  },
  {
    key: 'hardin',
    text: 'G. Hardin. The tragedy of the commons. Science, 162:1243–1248, 1968.',
  },
  {
    key: 'karlin',
    text: 'A. R. Karlin and Y. Peres. Game Theory, Alive. American Mathematical Society, 2017.',
  },
  {
    key: 'dodgerexpress',
    text: 'Los Angeles Dodgers. Dodger Stadium Express. Accessed December 2026.',
    url: 'https://www.mlb.com/dodgers/ballpark/transportation/dodger-stadium-express',
  },
  {
    key: 'mlbhistory',
    text: 'Los Angeles Dodgers. Dodger Stadium history. Accessed December 2026.',
    url: 'https://www.mlb.com/dodgers/ballpark/information/history',
  },
  {
    key: 'nash',
    text: 'J. Nash. Non-cooperative games. Annals of Mathematics, 54:286–295, 1951.',
  },
  {
    key: 'rosenthal',
    text: 'R. W. Rosenthal. A class of games possessing pure-strategy Nash equilibria. International Journal of Game Theory, 2:65–67, 1973.',
  },
];

/** Short in-text labels, numbered as in the list above ([1] ... [13]). */
export const REFERENCE_NUMBER: Readonly<Record<string, number>> = Object.fromEntries(
  REFERENCES.map((r, i) => [r.key, i + 1]),
);
