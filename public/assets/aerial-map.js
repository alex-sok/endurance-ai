import { findPreset, presetForDeal, AERIAL_PRESETS } from "./aerial-presets.js";

const esc = value => String(value ?? "").replace(/[&<>"']/g, c => ({
  "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;",
}[c]));

const NYC = {
  plate: "/images/aerial/westmont-aerial.jpg",
  closeup: "/images/aerial/westmont-closeup.jpg",
  mini: "/images/aerial/westmont-aerial.jpg",
  horizon: "MIDTOWN",
  pin: [57, 46],
  lines: [
    { color: "#EE352E", d: "M18 78 C 32 62, 46 50, 58 44 S 78 30, 92 22" },
    { color: "#00933C", d: "M8 70 C 24 58, 40 52, 54 48" },
    { color: "#FF6319", d: "M22 84 C 38 70, 52 58, 64 50" },
    { color: "#2850AD", d: "M26 86 C 42 72, 56 60, 68 52" },
    { color: "#FCCC0A", d: "M70 88 C 74 70, 80 54, 86 36" },
  ],
  bullets: [
    { x: 28, y: 62, items: [["4", "#00933C"], ["5", "#00933C"], ["6", "#00933C"]] },
    { x: 48, y: 52, items: [["1", "#EE352E"], ["2", "#EE352E"], ["3", "#EE352E"]] },
    { x: 62, y: 58, items: [["B", "#FF6319"], ["C", "#2850AD"]] },
    { x: 78, y: 50, items: [["Q", "#FCCC0A"]] },
  ],
  walks: [
    { d: "M57 46 C 48 50, 40 56, 32 62", x: 40, y: 64, label: "4 min" },
    { d: "M57 46 C 62 52, 68 56, 74 52", x: 68, y: 56, label: "6 min" },
    { d: "M57 46 C 50 40, 42 36, 34 34", x: 46, y: 42, label: "23 min or M96 bus 13 min" },
    { d: "M57 46 C 64 40, 72 38, 80 40", x: 70, y: 36, label: "11 min" },
  ],
  pois: [
    { name: "Natural History Museum", meta: "0.8 mi · 16 min walk", photo: "/images/aerial/thumb-museum.jpg", x: 8, y: 24, ax: 28, ay: 36 },
    { name: "Central Park", meta: "0.2 mi · 5 min walk", photo: "/images/aerial/thumb-park.jpg", x: 10, y: 42, ax: 30, ay: 48 },
    { name: "The Reservoir", meta: "0.5 mi · 10 min walk", photo: "/images/aerial/thumb-reservoir.jpg", x: 12, y: 60, ax: 28, ay: 62 },
    { name: "Riverside Park", meta: "0.5 mi · 11 min walk", photo: "/images/aerial/thumb-riverside.jpg", x: 46, y: 30, ax: 76, ay: 42 },
  ],
  stations: [
    { bullets: [["1", "#EE352E"], ["2", "#EE352E"], ["3", "#EE352E"]], name: "96 St", rides: [["Times Sq", "8 min"], ["Wall St", "22 min"]], x: 76, y: 22 },
    { bullets: [["B", "#FF6319"], ["C", "#2850AD"]], name: "96 St", rides: [["Rockefeller Ctr", "11 min"], ["Fulton St", "27 min"]], x: 36, y: 82 },
    { bullets: [["6", "#00933C"]], name: "96 St", rides: [["Grand Central", "12 min"], ["City Hall", "26 min"]], x: 6, y: 82 },
  ],
  employers: {
    left: ["JPMorganChase", "Morgan Stanley", "Blackstone", "Bank of America"],
    right: ["amazon", "Meta", "Microsoft", "Salesforce"],
  },
  metrics: ["163 units", "16 stories", "Built 1986"],
  groceries: ["Whole Foods Market", "Trader Joe's", "Target", "Westside Market", "Key Food"],
  scores: { walk: 98, transit: 100, bike: 84 },
};

const SUNBELT = {
  plate: "/images/aerial/sunbelt-aerial.jpg",
  closeup: "/images/aerial/sunbelt-closeup.jpg",
  mini: "/images/aerial/sunbelt-aerial.jpg",
  horizon: "DOWNTOWN",
  pin: [52, 58],
  lines: [
    { color: "#EE352E", d: "M10 72 C 28 64, 44 58, 58 54" },
    { color: "#00933C", d: "M16 80 C 34 70, 50 64, 66 60" },
    { color: "#2850AD", d: "M40 86 C 52 74, 64 66, 78 58" },
  ],
  bullets: [
    { x: 30, y: 66, items: [["A", "#EE352E"]] },
    { x: 48, y: 62, items: [["B", "#00933C"]] },
    { x: 66, y: 60, items: [["C", "#2850AD"]] },
  ],
  walks: [
    { d: "M52 58 C 42 60, 34 64, 28 68", x: 34, y: 66, label: "8 min" },
    { d: "M52 58 C 60 54, 68 50, 74 46", x: 66, y: 50, label: "12 min" },
    { d: "M52 58 C 48 66, 44 72, 40 78", x: 42, y: 72, label: "6 min" },
  ],
  pois: [
    { name: "Neighborhood Park", meta: "0.4 mi · 8 min walk", photo: "/images/aerial/sun-thumb-park.jpg", x: 18, y: 48, ax: 24, ay: 62 },
    { name: "Greenway Lake", meta: "0.6 mi · 12 min walk", photo: "/images/aerial/sun-thumb-lake.jpg", x: 22, y: 72, ax: 30, ay: 70 },
    { name: "Downtown Core", meta: "1.8 mi · 12 min ride", photo: "/images/aerial/sun-thumb-downtown.jpg", x: 42, y: 22, ax: 58, ay: 32 },
    { name: "Campus District", meta: "0.9 mi · 18 min walk", photo: "/images/aerial/sun-thumb-campus.jpg", x: 28, y: 36, ax: 48, ay: 46 },
  ],
  stations: [
    { bullets: [["A", "#EE352E"]], name: "Local rail", rides: [["Downtown", "12 min"], ["Airport", "28 min"]], x: 8, y: 28 },
    { bullets: [["B", "#00933C"]], name: "Transit center", rides: [["Midtown", "18 min"], ["Campus", "14 min"]], x: 8, y: 78 },
  ],
  employers: {
    left: ["Regional banks", "Hospital systems", "Logistics operators", "Insurers"],
    right: ["Software campuses", "Research labs", "Cloud vendors", "Device makers"],
  },
  metrics: null,
  groceries: null,
  scores: null,
};

function sceneFor(data) {
  const nyc = data.id === "westmont" || data.property?.state === "NY" || /new york/i.test(data.property?.city || "");
  return nyc ? NYC : SUNBELT;
}

function bullets(items) {
  return items.map(([label, color]) => `<i class="aerial-bullet" style="--bullet:${color}">${esc(label)}</i>`).join("");
}

function overlay(data) {
  const scene = sceneFor(data);
  const metrics = scene.metrics
    ? [["163", "units"], ["16", "stories"], ["Built", "1986"]]
    : [
        [String(data.property.units).split(" ")[0], String(data.property.units).split(" ").slice(1).join(" ") || "units"],
        [String(data.property.stories).split(" ")[0], String(data.property.stories).split(" ").slice(1).join(" ") || "stories"],
        ["Built", String(data.property.yearBuilt).replace(/^Built\s+/i, "")],
      ];
  const groceries = scene.groceries || (data.groceries || []).slice(0, 5).map(g => g.name);
  const employers = scene.employers;
  const lines = scene.lines.map(line => `<path d="${line.d}" fill="none" stroke="${line.color}" stroke-width="1.15" stroke-linecap="round" filter="url(#aerial-glow)"/>`).join("");
  const walks = scene.walks.map(walk => `<path d="${walk.d}" fill="none" stroke="#fff" stroke-width="0.45" stroke-dasharray="1.1 1.1" stroke-linecap="round"/>`).join("");
  const leaders = scene.pois.map(poi => `<line x1="${poi.x + 8}" y1="${poi.y + 4}" x2="${poi.ax}" y2="${poi.ay}" stroke="#fff" stroke-width="0.28"/><circle cx="${poi.ax}" cy="${poi.ay}" r="0.7" fill="#fff"/>`).join("");
  const routeBullets = scene.bullets.map(group => group.items.map((item, i) => {
    const [label, color] = item;
    return `<g transform="translate(${group.x + i * 3.1} ${group.y})"><circle r="1.7" fill="${color}" stroke="#fff" stroke-width="0.35"/><text y="0.55" text-anchor="middle" fill="#fff" font-size="1.7" font-weight="700">${esc(label)}</text></g>`;
  }).join("")).join("");
  const pois = scene.pois.map(poi => `
    <article class="aerial-poi" style="left:${poi.x}%;top:${poi.y}%">
      <img src="${esc(poi.photo)}" alt="" loading="eager" decoding="sync">
      <div><strong>${esc(poi.name)}</strong><span>${esc(poi.meta)}</span></div>
    </article>`).join("");
  const stations = scene.stations.map(st => `
    <article class="aerial-station" style="left:${st.x}%;top:${st.y}%">
      <header>${bullets(st.bullets)}<b>${esc(st.name)}</b></header>
      ${st.rides.map(([dest, time]) => `<p><span>${esc(dest)}</span><em>${esc(time)}</em></p>`).join("")}
    </article>`).join("");
  const pills = scene.walks.map(walk => `<span class="aerial-walk" style="left:${walk.x}%;top:${walk.y}%">Walk ${esc(walk.label)}</span>`).join("");
  const groceryPins = groceries.map((_, i) => `<i class="pin-${i + 1}">${i + 1}</i>`).join("");
  return `
    <svg class="aerial-svg" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
      <defs><filter id="aerial-glow" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="0.55" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter></defs>
      ${lines}${walks}${leaders}${routeBullets}
    </svg>
    <div class="aerial-horizon">${esc(scene.horizon)}</div>
    <div class="aerial-pin" style="left:${scene.pin[0]}%;top:${scene.pin[1]}%" aria-hidden="true"><span>★</span></div>
    ${pills}${pois}${stations}
    <aside class="aerial-employers">
      <h3>Big employers in ${esc(scene.horizon === "MIDTOWN" ? "Midtown" : "the market")}</h3>
      <div class="aerial-emp-cols">
        <div><small>FINANCE</small>${employers.left.map(name => `<b>${esc(name)}</b>`).join("")}</div>
        <div><small>TECH</small>${employers.right.map(name => `<b>${esc(name)}</b>`).join("")}</div>
      </div>
    </aside>
    <aside class="aerial-hero">
      <div class="aerial-hero-photo">
        <img src="${esc(scene.closeup)}" alt="" loading="eager" decoding="sync">
        <div class="aerial-pin aerial-pin-inset" aria-hidden="true"><span>★</span></div>
        <div class="aerial-hero-title"><strong>${esc(data.property.name)}</strong><span>${esc(data.property.address.split(",")[0])}</span></div>
      </div>
      <div class="aerial-hero-metrics">${metrics.map(([value, label]) => `<div><strong>${esc(value)}</strong><span>${esc(label)}</span></div>`).join("")}</div>
      <div class="aerial-hero-body">
        <div class="aerial-mini">
          <img src="${esc(scene.mini)}" alt="" loading="eager" decoding="sync">
          <i class="aerial-radius"></i>
          <span class="aerial-pin aerial-pin-mini" aria-hidden="true"><span>★</span></span>
          ${groceryPins}
        </div>
        <div class="aerial-grocers">
          <small>GROCERIES WITHIN 1/2 MILE</small>
          <ol>${groceries.map((name, i) => `<li><b>${i + 1}</b>${esc(name)}</li>`).join("")}</ol>
        </div>
      </div>
    </aside>`;
}

export function aerialMarkup(data, opts = {}) {
  const scene = sceneFor(data);
  const scores = scene.scores || data.scores;
  const compact = opts.compact ? " is-compact" : "";
  return `<figure class="aerial-map${compact}" data-aerial-map data-aerial-id="${esc(data.id)}" data-address="${esc(data.property.address)}" data-lat="${data.lat}" data-lon="${data.lon}">
    <div class="aerial-stage">
      <img class="aerial-photo" src="${esc(scene.plate)}" alt="Oblique aerial photograph of ${esc(data.property.name)}" loading="eager" decoding="sync" fetchpriority="high">
      <div class="aerial-cesium" hidden></div>
      ${data.printImageryUrl ? `<img class="aerial-print" src="${esc(data.printImageryUrl)}" alt="Licensed oblique aerial of ${esc(data.property.name)}">` : ""}
      <div class="aerial-vignette" aria-hidden="true"></div>
      ${overlay(data)}
    </div>
    <div class="aerial-scores">
      <strong>Walk Score®</strong>
      <span><b>${esc(scores.walk)}</b> Walk</span>
      <span><b>${esc(scores.transit)}</b> Transit</span>
      <span><b>${esc(scores.bike)}</b> Bike</span>
    </div>
    <figcaption class="aerial-attr">Imagery: Google Photorealistic 3D Tiles when configured, otherwise the oblique aerial photograph. Transit schedules, parcel records, OpenStreetMap, and Walk Score.</figcaption>
  </figure>`;
}

export function aerialFor(query, dealId) {
  return presetForDeal(dealId) || findPreset(query) || AERIAL_PRESETS[0];
}

let cesiumLoader;
function loadCesium(config) {
  if (window.Cesium) return Promise.resolve(window.Cesium);
  if (cesiumLoader) return cesiumLoader;
  cesiumLoader = new Promise((resolve, reject) => {
    const css = document.createElement("link");
    css.rel = "stylesheet";
    css.href = config.cesiumCss;
    document.head.append(css);
    const script = document.createElement("script");
    script.src = config.cesium;
    script.onload = () => resolve(window.Cesium);
    script.onerror = reject;
    document.head.append(script);
  });
  return cesiumLoader;
}

async function mountLive(figure, data, config) {
  if (!config?.googleMapsKey || !window.WebGLRenderingContext) return;
  const Cesium = await loadCesium(config);
  const host = figure.querySelector(".aerial-cesium");
  const photo = figure.querySelector(".aerial-photo");
  host.hidden = false;
  Cesium.GoogleMaps.defaultApiKey = config.googleMapsKey;
  if (Cesium.RequestScheduler) Cesium.RequestScheduler.requestsByServer["tile.googleapis.com:443"] = 18;
  const viewer = new Cesium.Viewer(host, {
    animation: false, timeline: false, geocoder: false, homeButton: false,
    sceneModePicker: false, baseLayerPicker: false, navigationHelpButton: false,
    fullscreenButton: false, infoBox: false, selectionIndicator: false,
    globe: false, requestRenderMode: true,
  });
  try {
    const tileset = viewer.scene.primitives.add(new Cesium.Cesium3DTileset({
      url: "https://tile.googleapis.com/v1/3dtiles/root.json?key=" + encodeURIComponent(config.googleMapsKey),
      showCreditsOnScreen: true,
    }));
    await tileset.readyPromise?.catch?.(() => {});
    if (photo) photo.hidden = true;
  } catch {
    host.hidden = true;
    if (photo) photo.hidden = false;
    viewer.destroy();
    return;
  }
  const target = Cesium.Cartesian3.fromDegrees(data.lon, data.lat, 40);
  viewer.camera.lookAt(target, new Cesium.HeadingPitchRange(
    Cesium.Math.toRadians(data.heading || 32),
    Cesium.Math.toRadians(data.pitch || -37),
    420,
  ));
  figure.dataset.live = "google";
}

async function fetchMap(address) {
  const res = await fetch("/api/aerial-map?address=" + encodeURIComponent(address), { headers: { Accept: "application/json" } });
  if (!res.ok) return null;
  return res.json();
}

async function fetchConfig() {
  try {
    const res = await fetch("/api/aerial-map?config=1", { headers: { Accept: "application/json" } });
    if (!res.ok) return { googleMapsKey: null };
    return res.json();
  } catch {
    return { googleMapsKey: null };
  }
}

export async function mountAerialMaps(root = document) {
  const figures = [...root.querySelectorAll("[data-aerial-map]")];
  if (!figures.length) return;
  const config = await fetchConfig();
  for (const figure of figures) {
    await Promise.all([...figure.querySelectorAll("img")].map(img => img.decode ? img.decode().catch(() => {}) : Promise.resolve()));
    const local = aerialFor(figure.dataset.address, figure.dataset.aerialId);
    if (local.printImageryUrl) {
      const img = figure.querySelector(".aerial-print");
      if (img) img.src = local.printImageryUrl;
    }
    try {
      await mountLive(figure, local, config);
    } catch {
      /* Keep the photographic plate. */
    }
  }
}

export async function renderAerialWorkspace(host, query) {
  const local = aerialFor(query);
  host.innerHTML = aerialMarkup(local);
  await mountAerialMaps(host);
  const live = await fetchMap(query);
  if (live) {
    host.innerHTML = aerialMarkup(live);
    await mountAerialMaps(host);
  }
}

export { AERIAL_PRESETS, findPreset, presetForDeal };
