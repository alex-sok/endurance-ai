// Shared by the React pages and standalone HTML demos. Keep first paint,
// restored scroll positions, hidden tabs and fragment targets as rendered.
/**
 * @param {HTMLElement} root
 * @param {string} selector
 * @param {number} threshold
 */
export function observeArrivals(root, selector, threshold = 0.12) {
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
  if (reduced.matches || !('IntersectionObserver' in window)) return;

  // Read geometry in one pass, before applying any styles. An element in
  // an internally scrolling pane can be taller than its visible area.
  const pending = Array.from(root.querySelectorAll(selector)).filter(item => {
    const rect = item.getBoundingClientRect();
    return rect.height && rect.top >= window.innerHeight && !item.matches(':focus-within');
  });
  if (!pending.length) return;

  const observer = new IntersectionObserver(entries => {
    for (const { target, isIntersecting, intersectionRatio } of entries) {
      if (!isIntersecting || intersectionRatio < threshold) continue;
      observer.unobserve(target);
      target.setAttribute('data-arrival', 'shown');
    }
  }, { threshold });

  for (const item of pending) {
    item.setAttribute('data-arrival', 'waiting');
    observer.observe(item);
  }

  // Never make someone wait for a control. Remove the animation entirely,
  // so focus rings aren't clipped and clicks don't hit a moving target.
  function finish(event) {
    const item = event.target.closest('[data-arrival]');
    if (!item) return;
    observer.unobserve(item);
    item.removeAttribute('data-arrival');
  }

  function clear() {
    observer.disconnect();
    pending.forEach(item => item.removeAttribute('data-arrival'));
    root.removeEventListener('focusin', finish);
    root.removeEventListener('pointerdown', finish);
    reduced.removeEventListener('change', clear);
  }

  root.addEventListener('focusin', finish);
  root.addEventListener('pointerdown', finish);
  reduced.addEventListener('change', clear);
  return clear;
}
