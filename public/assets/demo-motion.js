import { observeArrivals } from './arrivals.js';
import { observeIconGlimmers } from './icon-light.js';

// Standalone demos redraw the contents of <main> during searches and edits.
// Only sample the first render of a route. Never reanimate filtered results.
const panels = {
  freight: '.home-app, .home-rows > .home-row, .kpistrip, .lane-body > .lcard:nth-child(-n+6)',
  construction: '.origin-overview-grid > .card, .overview-aside > *, .company-snapshot, .lower-grid > .card, .ws-metrics > div, .ws-scroll tbody tr:nth-child(-n+18)',
  'real-estate': '.bw-launch, .bw-card:not(.pipe-desk), .pipe-record',
  dealership: '.bbox, .kpis > .kpi, .section > .alist > *, .section > .tablewrap tbody tr:nth-child(-n+18)',
  console: '.herocard, .stat-tiles > .stat, .twocol > .card, .view > .card',
};

const main = document.querySelector('main');
const { desk, brain } = document.documentElement.dataset;
const selector = panels[desk || brain];
const visited = new Set();
let cleanup;
function enter() {
  cleanup?.();
  cleanup = undefined;
  const view = location.hash.split('?')[0];
  if (visited.has(view)) return;
  visited.add(view);
  const show = () => { cleanup = observeArrivals(main, selector, 0); };
  // The load board mounts asynchronously. Watch only its empty host and
  // disconnect on the first render, before any filters or drag operations.
  const host = main.querySelector('.freight-workflow:empty');
  if (host) {
    const mount = new MutationObserver(() => {
      mount.disconnect();
      show();
    });
    mount.observe(host, { childList: true });
    cleanup = () => mount.disconnect();
  } else {
    show();
  }
}

if ((main && selector) || brain === 'demo') observeIconGlimmers(document.body);

if (main && selector) {
  // These documents use deferred and module scripts to populate their views.
  window.addEventListener('DOMContentLoaded', enter, { once: true });
  window.addEventListener('hashchange', () => requestAnimationFrame(enter));
}
