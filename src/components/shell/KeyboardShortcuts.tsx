'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';

const PRESENTER_KEY = 'dodgers:presenter';

function isTyping(target: EventTarget | null): boolean {
  if (!(target instanceof HTMLElement)) return false;
  const tag = target.tagName;
  return tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || target.isContentEditable;
}

export function setPresenter(on: boolean) {
  document.documentElement.dataset.presenter = on ? 'true' : 'false';
  try {
    sessionStorage.setItem(PRESENTER_KEY, on ? '1' : '0');
  } catch {
    /* storage unavailable */
  }
  window.dispatchEvent(new CustomEvent('presenterchange', { detail: on }));
}

export function togglePresenter() {
  setPresenter(document.documentElement.dataset.presenter !== 'true');
}

export function toggleAllAppendix() {
  const panels = Array.from(document.querySelectorAll<HTMLDetailsElement>('details.appendix-panel'));
  const anyClosed = panels.some((p) => !p.open);
  panels.forEach((p) => {
    p.open = anyClosed;
  });
  window.dispatchEvent(new CustomEvent('appendixchange', { detail: anyClosed }));
}

/** Opens the <details> that contains (or is) the hash target, so appendix panels are deep-linkable. */
function openHashTarget() {
  const id = decodeURIComponent(window.location.hash.slice(1));
  if (!id) return;
  const el = document.getElementById(id);
  if (!el) return;
  const details = el.closest('details');
  if (details && !details.open) {
    details.open = true;
    requestAnimationFrame(() => el.scrollIntoView());
  }
}

/** Global keys: 1–9 jump to innings, A toggles appendix panels, P toggles presenter mode. */
export function KeyboardShortcuts() {
  const router = useRouter();
  useEffect(() => {
    try {
      if (sessionStorage.getItem(PRESENTER_KEY) === '1') setPresenter(true);
    } catch {
      /* ignore */
    }
    openHashTarget();
    window.addEventListener('hashchange', openHashTarget);

    const onKey = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey || isTyping(e.target)) return;
      if (/^[1-9]$/.test(e.key)) {
        const el = document.getElementById(`inning-${e.key}`);
        if (el) {
          e.preventDefault();
          const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
          el.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' });
          history.replaceState(null, '', `#inning-${e.key}`);
          el.focus({ preventScroll: true });
        } else {
          e.preventDefault();
          // No innings on this page (the simulation sub-page): go to that inning in the article.
          router.push(`/#inning-${e.key}`);
        }
      } else if (e.key === 'a' || e.key === 'A') {
        e.preventDefault();
        toggleAllAppendix();
      } else if (e.key === 'p' || e.key === 'P') {
        e.preventDefault();
        togglePresenter();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => {
      window.removeEventListener('keydown', onKey);
      window.removeEventListener('hashchange', openHashTarget);
    };
  }, [router]);
  return null;
}
