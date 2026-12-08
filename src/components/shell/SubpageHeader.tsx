'use client';

import { useEffect, useState } from 'react';
import { togglePresenter } from './KeyboardShortcuts';

/** Slim top bar for sub-pages: back to the article, PDF, presenter mode. */
export function SubpageHeader({ backHref, backLabel }: { backHref: string; backLabel: string }) {
  const [presenter, setPresenter] = useState(false);
  useEffect(() => {
    const onPresenter = (e: Event) => setPresenter(Boolean((e as CustomEvent).detail));
    window.addEventListener('presenterchange', onPresenter);
    const raf = requestAnimationFrame(() => setPresenter(document.documentElement.dataset.presenter === 'true'));
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('presenterchange', onPresenter);
    };
  }, []);
  return (
    <nav className="inning-nav" aria-label="Page">
      <a className="inning-nav__home inning-nav__back" href={backHref}>
        <span aria-hidden="true">←</span> {backLabel}
      </a>
      <div className="inning-nav__tools subpage-nav__tools">
        <a className="inning-nav__tool inning-nav__hide-presenter" href="../paper.pdf">
          PDF
        </a>
        <button type="button" className="inning-nav__tool" onClick={togglePresenter} aria-pressed={presenter} title="Presenter mode (P)">
          Presenter <kbd>P</kbd>
        </button>
      </div>
    </nav>
  );
}
