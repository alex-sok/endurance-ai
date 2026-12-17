const paths = {
  brand: '<path d="M3 19 13 3M9 21 20 3m-4 18 5-8" stroke-width="2.3"/>',
  spark: '<path d="M12 2v20M2 12h20M5 5l14 14M5 19 19 5"/>',
  arrow: '<path d="M4 12h15m-6-6 6 6-6 6"/>',
  arrowUp: '<path d="M6 18 18 6M8 6h10v10"/>',
  arrowDown: '<path d="M12 4v15m-6-6 6 6 6-6"/>',
  close: '<path d="m6 6 12 12M18 6 6 18"/>',
  corner: '<path d="M4 10V4h6m4 0h6v6m0 4v6h-6m-4 0H4v-6"/>',
  play: '<path d="m8 5 11 7-11 7z"/>',
  invoice: '<path d="M6 3h9l4 4v14H5V3zm8 0v5h5M8 12h8m-8 4h8"/>',
  calc: '<rect x="5" y="3" width="14" height="18" rx="2"/><path d="M8 7h8M8 12h2m4 0h2m-8 4h2m4 0h2"/>',
  calendar: '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M7 3v5m10-5v5M3 11h18m-13 4h2m4 0h2"/>',
  crane: '<path d="M2 21h20M8 21V3l3 3v15M4 8h17L8 3m12 5v7m-2 0h3v3h-3z"/>',
  factory: '<path d="M3 21V10l6 4v-4l6 4V8h5l1 13zM16 8V3h3l1 5M6 17h2m3 0h2m3 0h2"/>',
  truck: '<path d="M3 5h12v12H3zm12 4h4l3 4v4h-7"/><circle cx="7" cy="18" r="2"/><circle cx="18" cy="18" r="2"/>',
  building: '<path d="M3 21h18M6 21V7l8-4v18m0-11 4 2v9M9 9h1m-1 4h1m-1 4h1"/>',
  car: '<path d="m5 11 2-5h10l2 5M4 11h16l1 3v4H3v-4zm1 7v2m14-2v2M7 14h2m6 0h2"/>',
  plug: '<path d="M8 3v5m8-5v5M6 8h12v3a6 6 0 0 1-12 0zm6 9v4"/>',
  grid: '<rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/>',
  check: '<circle cx="12" cy="12" r="9"/><path d="m8 12 3 3 5-6"/>',
  bars: '<path d="M3 3v18h18M8 16v-4m5 4V8m5 8V5"/>',
  users: '<circle cx="10" cy="8" r="3"/><path d="M4 20v-2a6 6 0 0 1 12 0v2m1-15a3 3 0 0 1 0 6m1 3a5 5 0 0 1 3 4v2"/>',
  inbox: '<path d="M3 13 6 5h12l3 8v6H3zm0 0h5l2 3h4l2-3h5"/>'
};

export function icon(name) {
  return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + paths[name] + '</svg>';
}

export function hydrateIcons(root = document) {
  for (const el of root.querySelectorAll('[data-icon]')) {
    if (Object.hasOwn(paths,el.dataset.icon)) el.innerHTML = icon(el.dataset.icon);
  }
}
