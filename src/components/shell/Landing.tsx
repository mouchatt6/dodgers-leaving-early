'use client';

import { useReducedMotion } from 'motion/react';
import { AUTHORS, DATE, SUBTITLE, TITLE } from '@/data/sections';

/** Full-screen title page: title, authors, date, and the two ways in. */
export function Landing({ articleId }: { articleId: string }) {
  const reduce = useReducedMotion();

  const toArticle = (e: React.MouseEvent<HTMLAnchorElement>) => {
    const target = document.getElementById(articleId);
    if (!target) return;
    e.preventDefault();
    target.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' });
    history.replaceState(null, '', `#${articleId}`);
    target.focus({ preventScroll: true });
  };

  return (
    <section className="landing" aria-labelledby="landing-title">
      <div className="landing__inner">
        <h1 id="landing-title" className="landing__title">
          <span className="landing__title-main">{TITLE}:</span>{' '}
          <span className="landing__title-sub">{SUBTITLE}</span>
        </h1>
        <p className="landing__authors">
          {AUTHORS.map((name, i) => (
            <span key={name}>
              {i > 0 && ', '}
              <span className="landing__name">{name}</span>
            </span>
          ))}
        </p>
        <p className="landing__date">{DATE}</p>
        <div className="landing__actions">
          <a className="btn btn-primary landing__btn" href={`#${articleId}`} onClick={toArticle}>
            Read the article
          </a>
          <a className="btn landing__btn" href="simulation/">
            Simulation
          </a>
        </div>
      </div>
      <a className="landing__cue" href={`#${articleId}`} onClick={toArticle} aria-label="Scroll to the article">
        <svg viewBox="0 0 24 24" width="28" height="28" aria-hidden="true">
          <path d="M5 9l7 7 7-7" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </a>
    </section>
  );
}
