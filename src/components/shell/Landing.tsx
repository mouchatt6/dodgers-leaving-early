'use client';

import { useEffect, useRef, useState } from 'react';
import { AUTHORS, DATE, SUBTITLE, TITLE } from '@/data/sections';
import { LandingScene } from '@/components/stadium/LandingScene';
import { smoothScrollTo } from './smoothScroll';
import { isLandingUrl, lockLanding, unlockLanding } from './landingGate';

const SEEN_KEY = 'landing-lit';

/** Full-screen title page: Googie-style stadium sign, lights-on reveal, taillight river, authors and the two ways in. */
export function Landing({ articleId }: { articleId: string }) {
  // Server HTML starts "dark" (intro on); returning visitors and reduced-motion users skip it on mount.
  const [intro, setIntro] = useState(true);
  const sectionRef = useRef<HTMLElement>(null);

  // Gate: a fresh visit to the top of "/" can't scroll past the landing until "Read the article".
  // Deep links (e.g. /#inning-3 from the simulation page) are never gated.
  useEffect(() => {
    const landing = sectionRef.current;
    // The <head> boot script already locked a landing URL; here we attach the event guards, or lift the
    // lock if the browser restored a position down in the article (e.g. reload mid-read).
    if (!landing || !isLandingUrl() || window.scrollY > landing.offsetHeight / 2) {
      unlockLanding();
      return;
    }
    lockLanding(landing);
    return unlockLanding;
  }, []);

  useEffect(() => {
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let seen = false;
    try {
      seen = sessionStorage.getItem(SEEN_KEY) === '1';
      sessionStorage.setItem(SEEN_KEY, '1');
    } catch {
      /* storage unavailable: play the reveal */
    }
    if (reduced || seen) {
      // sessionStorage is only readable after mount, so the skip decision has to be made in an effect
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setIntro(false);
      return;
    }
    const end = () => setIntro(false);
    const timer = window.setTimeout(end, 2700);
    window.addEventListener('pointerdown', end, { once: true });
    window.addEventListener('keydown', end, { once: true });
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener('pointerdown', end);
      window.removeEventListener('keydown', end);
    };
  }, []);

  const toArticle = (e: React.MouseEvent<HTMLAnchorElement>) => {
    const target = document.getElementById(articleId);
    if (!target) return;
    e.preventDefault();
    unlockLanding();
    // No #article-start in the URL: a reload should land on the (gated) title page, not a half-gated state.
    smoothScrollTo(target, 1600);
    target.focus({ preventScroll: true });
  };

  return (
    <section ref={sectionRef} className={`landing${intro ? ' landing--intro' : ''}`} aria-labelledby="landing-title">
      <LandingScene intro={intro} />
      <div className="landing__inner">
        <div className="landing__sign">
          <div className="landing__frame-glow">
            <div className="landing__frame">
              <div className="landing__panel">
                <h1 id="landing-title" className="landing__title">
                  <span className="landing__title-main">{TITLE}:</span>{' '}
                  <span className="landing__title-sub">{SUBTITLE}</span>
                </h1>
                <div className="landing__sheen" aria-hidden="true" />
              </div>
            </div>
          </div>
          <div className="landing__posts" aria-hidden="true">
            <i />
            <i />
            <b />
            <b />
          </div>
        </div>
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
    </section>
  );
}
