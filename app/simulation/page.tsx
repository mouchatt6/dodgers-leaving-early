import type { Metadata } from 'next';
import { CrowdSim } from '@/components/interactives';
import { Callout } from '@/components/stadium';
import { KeyboardShortcuts } from '@/components/shell/KeyboardShortcuts';
import { SubpageHeader } from '@/components/shell/SubpageHeader';
import { BYLINE, TITLE } from '@/data/sections';
import { ORIGINALITY_NOTE, TRADEMARK_NOTICE } from '@/data/legal';
import { PAPER_MODEL } from '@/lib/game';
import { fmt } from '@/components/figures/format';

export const metadata: Metadata = {
  title: `Crowd and traffic simulation — ${TITLE}`,
  description:
    'Play the 8th and 9th: pick a score state, choose which sections leave in the 7th, and watch the early exit and the post-game jam.',
};

const { T, t, V } = PAPER_MODEL;

export default function SimulationPage() {
  return (
    <>
      <KeyboardShortcuts />
      <SubpageHeader backHref="../#inning-3" backLabel="Back to the article" />
      <main id="simulation" className="subpage">
        <header className="subpage__header">
          <p className="subpage__eyebrow">3rd inning · Interactive</p>
          <h1 className="subpage__title">Crowd and traffic simulation</h1>
          <p className="subpage__lede">
            Pick a score state, choose which sections leave in the 7th, and press <em>Play the 8th and 9th</em>. A stayer
            gets V − T; a leaver gets −t(k), where k counts every section that leaves. When no section gains by
            switching, the scoreboard reads <strong>Nash equilibrium</strong>.
          </p>
        </header>

        <div className="subpage__stage">
          <CrowdSim />
        </div>

        <div className="subpage__notes">
          <Callout tone="caveat">
            The defaults are the paper&rsquo;s illustrative numbers: T = {fmt(T)}, t = ({t.map((x) => fmt(x)).join(', ')}), and
            V = {fmt(V.close)}, {fmt(V.ordinary)}, {fmt(V.blowout)} for a close game, an ordinary game and a blowout. They have
            not been measured. The animation is illustrative and not to scale.
          </Callout>
          <p className="subpage__more">
            The full explanation, the equilibria and the policy what-if are in the{' '}
            <a href="../#inning-3">article</a>.
          </p>
        </div>
      </main>
      <footer className="site-footer">
        <p>{BYLINE}</p>
        <p className="site-footer__fine">{ORIGINALITY_NOTE}</p>
        <p className="site-footer__fine">{TRADEMARK_NOTICE}</p>
      </footer>
    </>
  );
}
