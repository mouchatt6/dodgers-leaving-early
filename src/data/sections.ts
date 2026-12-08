export const TITLE = 'Leaving the Dodgers Game Early';
export const SUBTITLE = 'A Game-Theoretic Model of Beating the Traffic';
/** Authors in the paper's title-page order. */
export const AUTHORS = ['Moulik Chatterjee', 'Andrew Chen', 'Devansh Mishra'] as const;
export const DATE = 'December 2026';
export const BYLINE = `${AUTHORS.join(', ')} · ${DATE}`;

export interface Inning {
  n: number;
  /** File name in content/ (without .mdx) is `inning-${n}`. */
  slug: string;
  /** DOM id / anchor, e.g. "inning-1". */
  id: string;
  title: string;
  /** "1st", "2nd", ... */
  ordinal: string;
}

export const INNINGS: Inning[] = [
  { n: 1, slug: 'setting', id: 'inning-1', title: 'The setting', ordinal: '1st' },
  { n: 2, slug: 'model', id: 'inning-2', title: 'The model', ordinal: '2nd' },
  { n: 3, slug: 'crowd-simulation', id: 'inning-3', title: 'Play it out: crowd and traffic', ordinal: '3rd' },
  { n: 4, slug: 'equilibria', id: 'inning-4', title: 'Equilibria by score state', ordinal: '4th' },
  { n: 5, slug: 'welfare', id: 'inning-5', title: 'Is the outcome good for the crowd?', ordinal: '5th' },
  { n: 6, slug: 'policy', id: 'inning-6', title: 'Policy what-if', ordinal: '6th' },
  { n: 7, slug: 'claims', id: 'inning-7', title: "What the numbers do and don't claim", ordinal: '7th' },
  { n: 8, slug: 'conclusions', id: 'inning-8', title: 'Conclusions', ordinal: '8th' },
  { n: 9, slug: 'faq', id: 'inning-9', title: 'Questions from the press box', ordinal: '9th' },
];

export interface AppendixPanel {
  /** DOM id / anchor, e.g. "appendix-stability". */
  id: string;
  /** MDX file is content/appendix/${slug}.mdx (the code and cite panels have no body file beyond the intro). */
  slug: string;
  title: string;
  /** Paper section, e.g. "§5.5". Empty when the panel is not a paper section. */
  section: string;
}

export const APPENDIX: AppendixPanel[] = [
  { id: 'appendix-stability', slug: 'stability', title: 'Stability and the Nash map: blocs vs a single crowd', section: '§5.5' },
  { id: 'appendix-repeated-game', slug: 'repeated-game', title: 'The repeated game and the grim-trigger threshold', section: '§5.6' },
  { id: 'appendix-regimes', slug: 'regimes', title: 'Regimes and general t', section: '§5.7' },
  { id: 'appendix-correlated', slug: 'correlated', title: 'Correlated equilibrium in a blowout', section: '§6.4' },
  { id: 'appendix-extensions', slug: 'extensions', title: 'Limitations and an extension', section: '§7' },
  { id: 'appendix-code', slug: 'code', title: 'The Python code', section: 'Appendix A' },
  { id: 'appendix-references', slug: 'references', title: 'References', section: '' },
];
