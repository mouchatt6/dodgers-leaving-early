'use client';

import { useEffect, useState } from 'react';
import { INNINGS } from '@/data/sections';
import { toggleAllAppendix, togglePresenter } from './KeyboardShortcuts';

/** Sticky linescore-style nav: innings 1–9 (current one lit), appendix, PDF, presenter mode. */
export function InningNav() {
  const [active, setActive] = useState<number | null>(null);
  const [presenter, setPresenterState] = useState(false);

  useEffect(() => {
    // The last inning whose top has scrolled above 40% of the viewport is the current one.
    const onScroll = () => {
      let current: number | null = null;
      for (const inning of INNINGS) {
        const el = document.getElementById(inning.id);
        if (el && el.getBoundingClientRect().top < window.innerHeight * 0.4) current = inning.n;
      }
      setActive(current);
    };
    const raf = requestAnimationFrame(onScroll);
    window.addEventListener('scroll', onScroll, { passive: true });
    const onPresenter = (e: Event) => setPresenterState(Boolean((e as CustomEvent).detail));
    window.addEventListener('presenterchange', onPresenter);
    const raf2 = requestAnimationFrame(() =>
      setPresenterState(document.documentElement.dataset.presenter === 'true'),
    );
    return () => {
      cancelAnimationFrame(raf);
      cancelAnimationFrame(raf2);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('presenterchange', onPresenter);
    };
  }, []);

  return (
    <nav className="inning-nav" aria-label="Innings">
      <a className="inning-nav__home" href="#top">
        <span aria-hidden="true">◆</span> Leaving Early
      </a>
      <ol className="inning-nav__innings">
        {INNINGS.map((i) => (
          <li key={i.id}>
            <a
              href={`#${i.id}`}
              className="inning-nav__inning"
              aria-current={active === i.n ? 'true' : undefined}
              title={`${i.ordinal} inning — ${i.title} (key ${i.n})`}
            >
              {i.n}
            </a>
          </li>
        ))}
      </ol>
      <div className="inning-nav__tools">
        <a className="inning-nav__tool inning-nav__hide-presenter" href="simulation/">
          Simulation
        </a>
        <a className="inning-nav__tool inning-nav__hide-presenter" href="#appendix">
          Appendix
        </a>
        <button type="button" className="inning-nav__tool inning-nav__hide-presenter" onClick={toggleAllAppendix} title="Open/close all appendix panels (A)">
          Expand all <kbd>A</kbd>
        </button>
        <a className="inning-nav__tool inning-nav__hide-presenter" href="paper.pdf">
          PDF
        </a>
        <button
          type="button"
          className="inning-nav__tool"
          onClick={togglePresenter}
          aria-pressed={presenter}
          title="Presenter mode (P)"
        >
          Presenter <kbd>P</kbd>
        </button>
      </div>
    </nav>
  );
}
