// Keep status marks, playback controls and charts intact.
const hoverOnly = '.wordmark, .masthead summary svg, .fo-specs summary svg, .identify svg';
const siteIcons = `
  svg.lucide:not(.lucide-check, .lucide-circle-alert, .lucide-circle-dashed,
    .lucide-minus, .lucide-x, .lucide-plus, .lucide-chevron-down, .lucide-chevron-right,
    .lucide-play, button .lucide-pause, .lucide-rotate-ccw),
  .sample-head [data-icon] svg`;
const workspaceIcons = `
  :is(a.ws-nav-link, a.bw-nav-link, a.nav-link, a.nav-item, .side-ic,
      .bw-launch, .home-row-icon, .home-app, .home-panel-heading,
      .workspace-store-cta, .cr-store, .dealer-store, .bw-button.demo-primary,
      [data-brain-chat]) svg[viewBox="0 0 24 24"]`;
const storeIcons = '.os-card .os-row:first-child svg, .os-output > b > svg';
const ns = 'http://www.w3.org/2000/svg';

// Find a real point on the upper-right edge of the icon. Sample
// once, on first use, so hidden panels never need geometry measurements.
function lightPoint(icon) {
  if (icon.dataset.highlight) return icon.dataset.highlight;
  const { width, height } = icon.viewBox.baseVal;
  const lightX = width * .71;
  const lightY = height * .125;
  let best = Infinity;
  let point = lightX + ' ' + lightY;
  for (const edge of icon.children) {
    if (!(edge instanceof SVGGeometryElement)) continue;
    const length = edge.getTotalLength();
    for (let i = 0; i <= 32; i++) {
      const { x, y } = edge.getPointAtLength(length * i / 32);
      const distance = (x - lightX) ** 2 + (y - lightY) ** 2;
      if (distance < best) {
        best = distance;
        point = x + ' ' + y;
      }
    }
  }
  return point;
}

/** @param {HTMLElement} root */
export function observeIconGlimmers(root) {
  if (!('IntersectionObserver' in window)) return;
  const site = root.classList.contains('endurance-site');
  const selector = [site ? siteIcons : workspaceIcons, storeIcons, hoverOnly].join(', ');
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
  const symbols = document.createElementNS(ns, 'svg');
  symbols.setAttribute('width', '0');
  symbols.setAttribute('height', '0');
  symbols.setAttribute('aria-hidden', 'true');
  symbols.style.position = 'absolute';
  symbols.innerHTML = `<defs>
    <radialGradient id="el-silver" gradientUnits="userSpaceOnUse" cx="17" cy="4" r="24">
      <stop stop-color="#f8f9fa"/><stop offset=".48" stop-color="#d1d3d8"/><stop offset="1" stop-color="#a1a4ac"/>
    </radialGradient>
    <radialGradient id="el-graphite" gradientUnits="userSpaceOnUse" cx="17" cy="4" r="24">
      <stop stop-color="#62656d"/><stop offset=".48" stop-color="#34363c"/><stop offset="1" stop-color="#16171b"/>
    </radialGradient>
  </defs>`;
  document.body.append(symbols);

  // A single highlight is shared by every icon, including those in dialogs.
  const shine = document.createElementNS(ns, 'g');
  shine.innerHTML = '<path class="el-glint" d="M-7 0Q0 -.6 0 -6Q.6 0 7 0Q0 .6 0 6Q-.6 0 -7 0"/>';
  const points = new WeakMap();
  const visible = new Set();
  const watched = new Set();
  let hovered, previous, glimmer, timer;

  function highlight(icon) {
    previous = icon;
    glimmer?.cancel();
    if (icon.matches('.wordmark')) {
      const sheen = icon.querySelector('.wordmark-sheen');
      if (!sheen) return;
      // A larger mask moves right as its position percentage decreases.
      sheen.style.backgroundImage = `url("${icon.querySelector('img').src}")`;
      glimmer = sheen.animate(
        [
          { maskPosition: '86% 50%', opacity: 0 },
          { opacity: .45, offset: .2 },
          { opacity: .45, offset: .8 },
          { maskPosition: '14% 50%', opacity: 0 }
        ],
        { duration: 1250, easing: 'cubic-bezier(.31, .24, .66, .78)' }
      );
      return;
    }
    if (!points.has(icon)) points.set(icon, lightPoint(icon));
    shine.setAttribute('transform', 'translate(' + points.get(icon) + ') scale(' + icon.viewBox.baseVal.width / 24 + ')');
    icon.append(shine);
    glimmer = shine.firstElementChild.animate(
      [{ opacity: .9, transform: 'scale(1.08)', offset: .35 }],
      { duration: 1100, easing: 'ease-in-out' }
    );
  }

  function schedule(delay = 2500 + Math.random() * 1500) {
    timer = window.setTimeout(() => {
      const choices = [...visible].filter(icon => visible.size === 1 || icon !== previous);
      highlight(choices[Math.floor(Math.random() * choices.length)]);
      schedule();
    }, delay);
  }

  function stop() {
    window.clearTimeout(timer);
    timer = undefined;
    hovered = undefined;
    glimmer?.cancel();
  }

  function sync() {
    if (reduced.matches || document.hidden || (!hovered && !visible.size)) stop();
    else if (!hovered && timer === undefined) schedule(700);
  }

  function onHover(event) {
    if (event.pointerType === 'touch' || reduced.matches || document.hidden) return;
    const icon = event.currentTarget;
    if (event.type === 'pointerenter') {
      stop();
      hovered = icon;
      highlight(icon);
    } else if (hovered === icon) {
      hovered = undefined;
      if (visible.size) schedule();
    }
  }

  const headerHeight = (root.querySelector('.masthead')?.clientHeight ?? 0) +
    (root.querySelector('.guide-index')?.clientHeight ?? 0);
  const observer = new IntersectionObserver(entries => {
    for (const { target, intersectionRatio } of entries) {
      if (!watched.has(target)) continue;
      if (intersectionRatio >= .75) visible.add(target);
      else visible.delete(target);
    }
    sync();
  }, { threshold: .75, rootMargin: '-' + headerHeight + 'px 0px 0px' });
  const events = ['pointerenter', 'pointerleave', 'pointercancel'];

  function release(icon) {
    if (icon === previous) {
      stop();
      previous = undefined;
      shine.remove();
    }
    visible.delete(icon);
    watched.delete(icon);
    observer.unobserve(icon);
    for (const name of events) icon.removeEventListener(name, onHover);
  }

  // Workflow searches replace their results, and the site swaps examples
  // in place. Only the foreground dialog should run while a modal is open.
  function refresh() {
    const scope = root.querySelector('dialog[open]') || root;
    for (const icon of watched) {
      if (!scope.contains(icon)) release(icon);
    }
    for (const icon of scope.querySelectorAll(selector)) {
      if (watched.has(icon) || icon.closest('[data-static-icons]')) continue;
      icon.setAttribute('data-icon-light', '');
      watched.add(icon);
      // Branding and small controls respond only to direct hover.
      if (!icon.matches(hoverOnly)) observer.observe(icon);
      for (const name of events) icon.addEventListener(name, onHover);
    }
    sync();
  }
  const changes = new MutationObserver(records => {
    const hasIcon = node => node instanceof Element && (node.localName === 'svg' || node.querySelector('svg'));
    if (records.some(r => r.target.localName === 'dialog' ||
      [...r.addedNodes, ...r.removedNodes].some(hasIcon))) refresh();
  });
  refresh();
  changes.observe(root, { subtree: true, childList: true, attributeFilter: ['open'] });
  reduced.addEventListener('change', sync);
  document.addEventListener('visibilitychange', sync);
  return () => {
    changes.disconnect();
    stop();
    watched.forEach(release);
    observer.disconnect();
    symbols.remove();
    reduced.removeEventListener('change', sync);
    document.removeEventListener('visibilitychange', sync);
  };
}
