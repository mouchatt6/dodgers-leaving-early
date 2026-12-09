/**
 * Scroll gate for the title page: on a fresh visit to "/" the page can't be scrolled past the
 * landing until the visitor chooses "Read the article" (or leaves for the simulation sub-page).
 * Deliberate navigation (nav links, inning keys 1–9 / A, deep links, tabbing into the article)
 * also opens the gate, so nothing is ever unreachable.
 */
const LOCK_CLASS = 'landing-locked';

/** Hashes that still mean "the title page" (no hash, or the page top). Any other hash is a deep link. */
export function isLandingUrl(): boolean {
  return window.location.pathname === '/' && (window.location.hash === '' || window.location.hash === '#top');
}

/** Inline <head> script: same test as isLandingUrl, applied before first paint. */
export const LANDING_GATE_BOOT = `try{var h=location.hash;if(location.pathname==='/'&&(h===''||h==='#top'))document.documentElement.classList.add('${LOCK_CLASS}')}catch(e){}`;
const SCROLL_KEYS = new Set([' ', 'Spacebar', 'PageDown', 'PageUp', 'ArrowDown', 'ArrowUp', 'End', 'Home']);

let release: (() => void) | null = null;

function isEditable(t: EventTarget | null): boolean {
  if (!(t instanceof HTMLElement)) return false;
  return t.isContentEditable || ['INPUT', 'TEXTAREA', 'SELECT', 'BUTTON'].includes(t.tagName);
}

export function isLandingLocked(): boolean {
  return release !== null;
}

export function unlockLanding(): void {
  if (release) release();
  else document.documentElement.classList.remove(LOCK_CLASS); // boot-script lock not yet adopted
}

export function lockLanding(landing: HTMLElement): void {
  if (release) return;
  const root = document.documentElement;
  root.classList.add(LOCK_CLASS);

  const block = (e: Event) => e.preventDefault();
  const onKey = (e: KeyboardEvent) => {
    if (e.metaKey || e.ctrlKey || e.altKey) return;
    if (/^[1-9]$/.test(e.key) || e.key === 'a' || e.key === 'A') {
      unlockLanding(); // the shortcut handler runs next and navigates
      return;
    }
    if (SCROLL_KEYS.has(e.key) && !isEditable(e.target)) e.preventDefault();
  };
  const onClick = (e: MouseEvent) => {
    const a = (e.target as Element | null)?.closest?.('a[href*="#"]');
    if (!a) return;
    const id = decodeURIComponent((a as HTMLAnchorElement).hash.slice(1));
    const el = id ? document.getElementById(id) : null;
    if (el && !landing.contains(el)) unlockLanding(); // default hash jump then works
  };
  const onFocus = (e: FocusEvent) => {
    if (e.target instanceof Node && !landing.contains(e.target) && !document.querySelector('.inning-nav')?.contains(e.target)) {
      unlockLanding();
    }
  };
  // Safety net: if the browser restores a mid-article scroll position (e.g. on reload), open up.
  const onScroll = () => {
    if (window.scrollY > landing.offsetHeight / 2) unlockLanding();
  };

  window.addEventListener('wheel', block, { passive: false });
  window.addEventListener('touchmove', block, { passive: false });
  window.addEventListener('keydown', onKey, { capture: true });
  document.addEventListener('click', onClick, { capture: true });
  document.addEventListener('focusin', onFocus);
  window.addEventListener('hashchange', unlockLanding);
  window.addEventListener('scroll', onScroll, { passive: true });

  release = () => {
    root.classList.remove(LOCK_CLASS);
    window.removeEventListener('wheel', block);
    window.removeEventListener('touchmove', block);
    window.removeEventListener('keydown', onKey, { capture: true });
    document.removeEventListener('click', onClick, { capture: true });
    document.removeEventListener('focusin', onFocus);
    window.removeEventListener('hashchange', unlockLanding);
    window.removeEventListener('scroll', onScroll);
    release = null;
  };
}
