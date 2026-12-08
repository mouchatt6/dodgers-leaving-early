import type { ComponentType } from 'react';
import { HeroScene, TldrCard, InningHeader } from '@/components/stadium';
import { KeyboardShortcuts } from '@/components/shell/KeyboardShortcuts';
import { InningNav } from '@/components/shell/InningNav';
import { Landing } from '@/components/shell/Landing';
import { Reveal } from '@/components/shell/Reveal';
import { CodeBlock } from '@/components/shell/CodeBlock';
import { CopyButton } from '@/components/shell/CopyButton';
import { ReferenceList } from '@/components/shell/MdxParts';
import { INNINGS, APPENDIX, TITLE, SUBTITLE, BYLINE } from '@/data/sections';
import { TLDR_BULLETS, TLDR_CAVEAT } from '@/data/tldr';
import { CODE_LISTINGS } from '@/data/code-listings';
import { BIBTEX, CITATION_TEXT } from '@/data/citation';

import Hero from '@content/hero.mdx';
import Inning1 from '@content/inning-1.mdx';
import Inning2 from '@content/inning-2.mdx';
import Inning3 from '@content/inning-3.mdx';
import Inning4 from '@content/inning-4.mdx';
import Inning5 from '@content/inning-5.mdx';
import Inning6 from '@content/inning-6.mdx';
import Inning7 from '@content/inning-7.mdx';
import Inning8 from '@content/inning-8.mdx';
import Inning9 from '@content/inning-9.mdx';
import Stability from '@content/appendix/stability.mdx';
import RepeatedGame from '@content/appendix/repeated-game.mdx';
import Regimes from '@content/appendix/regimes.mdx';
import Correlated from '@content/appendix/correlated.mdx';
import Extensions from '@content/appendix/extensions.mdx';
import Code from '@content/appendix/code.mdx';
import References from '@content/appendix/references.mdx';

const INNING_BODY: Record<number, ComponentType> = {
  1: Inning1,
  2: Inning2,
  3: Inning3,
  4: Inning4,
  5: Inning5,
  6: Inning6,
  7: Inning7,
  8: Inning8,
  9: Inning9,
};

const APPENDIX_BODY: Record<string, ComponentType> = {
  stability: Stability,
  'repeated-game': RepeatedGame,
  regimes: Regimes,
  correlated: Correlated,
  extensions: Extensions,
  code: Code,
  references: References,
};

export default function Home() {
  return (
    <>
      <a className="skip-link" href="#tldr">
        Skip to the article
      </a>
      <KeyboardShortcuts />
      <InningNav />
      <main id="top">
        <Landing articleId="article-start" />
        <div id="article-start" tabIndex={-1}>
        <HeroScene cycle>
          <h2 className="hero__title">Bottom of the 7th.</h2>
          <div className="hero__lede">
            <Hero />
          </div>
          <p className="hero__byline">
            <span className="hero__subtitle">
              {TITLE}: {SUBTITLE}
            </span>
            <span>{BYLINE}</span>
          </p>
          <p className="hero__actions">
            <a className="btn btn-primary" href="#figure-4">
              Play it out
            </a>
            <a className="hero__link" href="paper.pdf">
              Read the paper (PDF)
            </a>
          </p>
        </HeroScene>
        </div>

        <div className="article">
          <section id="tldr" className="article__tldr" aria-label="TL;DR" tabIndex={-1}>
            <TldrCard title="TL;DR" items={TLDR_BULLETS} />
            <p className="tldr__caveat">{TLDR_CAVEAT}</p>
          </section>

          {INNINGS.map((inning) => {
            const Body = INNING_BODY[inning.n];
            return (
              <section key={inning.id} id={inning.id} className="inning" tabIndex={-1} aria-labelledby={`${inning.id}-heading`}>
                <InningHeader n={inning.n} title={inning.title} id={`${inning.id}-heading`} />
                <Reveal className="prose">
                  <Body />
                </Reveal>
              </section>
            );
          })}

          <section id="appendix" className="appendix" aria-labelledby="appendix-heading" tabIndex={-1}>
            <header className="appendix__header">
              <h2 id="appendix-heading">Extra innings: appendix</h2>
              <p className="appendix__hint">
                Details for the curious. Panels are closed by default; press <kbd>A</kbd> to open or close them all.
              </p>
            </header>

            {APPENDIX.map((panel) => {
              const Body = APPENDIX_BODY[panel.slug];
              return (
                <details key={panel.id} id={panel.id} className="appendix-panel">
                  <summary>
                    <span className="appendix-panel__title">{panel.title}</span>
                    {panel.section && <span className="appendix-panel__section">{panel.section}</span>}
                  </summary>
                  <div className="appendix-panel__body prose">
                    {Body && <Body />}
                    {panel.slug === 'code' &&
                      CODE_LISTINGS.map((l) => <CodeBlock key={l.id} code={l.code} title={l.title} lang="python" />)}
                    {panel.slug === 'references' && <ReferenceList />}
                  </div>
                </details>
              );
            })}

            <details id="appendix-cite" className="appendix-panel">
              <summary>
                <span className="appendix-panel__title">Cite this paper</span>
              </summary>
              <div className="appendix-panel__body prose">
                <p>{CITATION_TEXT}</p>
                <div className="code-block">
                  <div className="code-block__bar">
                    <span className="code-block__title">BibTeX</span>
                    <CopyButton text={BIBTEX} label="Copy BibTeX" />
                  </div>
                  <pre className="code-block__plain">
                    <code>{BIBTEX}</code>
                  </pre>
                </div>
                <p>
                  <a href="paper.pdf">Download the paper (PDF)</a>
                </p>
              </div>
            </details>
          </section>
        </div>
      </main>
      <footer className="site-footer">
        <p>{BYLINE}</p>
        <p className="site-footer__fine">
          An independent student project. All illustrations are original; no team or league marks are used. &ldquo;Dodger Stadium&rdquo; is used only as a
          place name.
        </p>
        <p className="site-footer__keys">
          Keys: <kbd>1</kbd>–<kbd>9</kbd> innings · <kbd>A</kbd> appendix · <kbd>P</kbd> presenter mode
        </p>
      </footer>
    </>
  );
}
