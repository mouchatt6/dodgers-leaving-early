/**
 * Eased scroll to an element over a fixed duration (the browser's native smooth scroll
 * is fast and not adjustable). Stops if the visitor scrolls, clicks or presses a key.
 * Returns a cancel function. Instant under prefers-reduced-motion.
 */
export function smoothScrollTo(target: HTMLElement, durationMs = 1600): () => void {
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const margin = parseFloat(getComputedStyle(target).scrollMarginTop) || 0;
  const pad = parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop) || 0;
  const startY = window.scrollY;
  const endY = Math.max(0, startY + target.getBoundingClientRect().top - pad - margin);
  if (reduce || durationMs <= 0 || Math.abs(endY - startY) < 2) {
    window.scrollTo({ top: endY, behavior: 'instant' });
    return () => {};
  }

  // html { scroll-behavior: smooth } would fight the per-frame scrollTo calls.
  const root = document.documentElement;
  const prevBehavior = root.style.scrollBehavior;
  root.style.scrollBehavior = 'auto';

  const ease = (x: number) => (x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2); // easeInOutCubic
  let raf = 0;
  let done = false;
  const t0 = performance.now();
  const finish = () => {
    if (done) return;
    done = true;
    cancelAnimationFrame(raf);
    root.style.scrollBehavior = prevBehavior;
    ['wheel', 'touchstart', 'keydown', 'mousedown'].forEach((ev) => window.removeEventListener(ev, finish));
  };
  const step = (now: number) => {
    const p = Math.min(1, (now - t0) / durationMs);
    window.scrollTo(0, startY + (endY - startY) * ease(p));
    if (p < 1) raf = requestAnimationFrame(step);
    else finish();
  };
  ['wheel', 'touchstart', 'keydown', 'mousedown'].forEach((ev) => window.addEventListener(ev, finish, { passive: true }));
  raf = requestAnimationFrame(step);
  return finish;
}
