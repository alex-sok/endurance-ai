import { findPreset, presetForDeal, AERIAL_PRESETS } from "./aerial-presets.js";

const esc = value => String(value ?? "").replace(/[&<>"']/g, c => ({
  "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;",
}[c]));

function hash(text) {
  let h = 2166136261;
  for (const ch of String(text)) h = Math.imul(h ^ ch.charCodeAt(0), 16777619);
  return h >>> 0;
}

function drawFallback(canvas, data) {
  const dpr = Math.min(2, window.devicePixelRatio || 1);
  const w = canvas.clientWidth || 1200;
  const h = canvas.clientHeight || 640;
  canvas.width = Math.round(w * dpr);
  canvas.height = Math.round(h * dpr);
  const ctx = canvas.getContext("2d");
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  const seed = hash(data.id + data.lat + data.lon);
  const rnd = n => {
    const x = Math.sin(seed + n * 12.9898) * 43758.5453;
    return x - Math.floor(x);
  };

  const sky = ctx.createLinearGradient(0, 0, 0, h * 0.38);
  sky.addColorStop(0, "#6f97b0");
  sky.addColorStop(0.55, "#c5d5de");
  sky.addColorStop(1, "#dfe6ea");
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, w, h);

  ctx.save();
  ctx.translate(w * 0.5, h * 0.56);
  ctx.transform(1, 0.16, -0.68, 0.58, 0, 0);

  const ground = ctx.createLinearGradient(-w, -h, w, h);
  ground.addColorStop(0, "#5f7d58");
  ground.addColorStop(0.5, "#7d9468");
  ground.addColorStop(1, "#4e6a4c");
  ctx.fillStyle = ground;
  ctx.fillRect(-w, -h, w * 2, h * 2);

  for (let i = -10; i <= 10; i++) {
    ctx.fillStyle = "#8b8680";
    ctx.fillRect(-w, i * 52, w * 2, 14);
    ctx.fillRect(i * 64, -h, 12, h * 2);
    ctx.fillStyle = "#d9d3c6";
    ctx.fillRect(-w, i * 52 + 5, w * 2, 1.2);
  }

  if (data.property.state === "NY" || data.property.city === "Tampa" || data.property.city === "Charlotte") {
    ctx.fillStyle = "#4f86a0";
    ctx.beginPath();
    ctx.ellipse(data.property.state === "NY" ? 220 : -260, -40, 180, 70, 0.2, 0, Math.PI * 2);
    ctx.fill();
  }

  for (let i = 0; i < 46; i++) {
    const x = (rnd(i) - 0.5) * 720;
    const y = (rnd(i + 40) - 0.5) * 420;
    if (Math.hypot(x, y) < 48) continue;
    const bw = 18 + rnd(i + 80) * 34;
    const bd = 16 + rnd(i + 90) * 28;
    const bh = 18 + rnd(i + 100) * (data.property.state === "NY" ? 90 : 42);
    ctx.fillStyle = "#00000033";
    ctx.fillRect(x + 8, y + 10, bw, bd);
    ctx.fillStyle = "#b7b1a4";
    ctx.fillRect(x, y, bw, bd);
    ctx.fillStyle = "#8d877c";
    ctx.fillRect(x + bw, y, 8, bd);
    ctx.fillStyle = "#ece6d8";
    ctx.fillRect(x, y - bh, bw, bh);
    ctx.fillStyle = "#9aa7ad";
    for (let wy = y - bh + 6; wy < y - 6; wy += 8) {
      ctx.fillRect(x + 4, wy, bw - 8, 3);
    }
  }

  ctx.fillStyle = "#00000040";
  ctx.fillRect(-34, -18, 78, 52);
  ctx.fillStyle = "#c4b49a";
  ctx.fillRect(-40, -24, 78, 52);
  ctx.fillStyle = "#efe6d2";
  ctx.fillRect(-40, -78, 78, 54);
  ctx.restore();

  const haze = ctx.createLinearGradient(0, h * 0.35, 0, h);
  haze.addColorStop(0, "transparent");
  haze.addColorStop(1, "#0b1f3a22");
  ctx.fillStyle = haze;
  ctx.fillRect(0, 0, w, h);
}

function star() {
  return `<svg class="aerial-star" viewBox="0 0 64 64" aria-hidden="true"><polygon points="32,4 39,24 60,24 43,37 50,58 32,45 14,58 21,37 4,24 25,24" fill="#d21f1f" stroke="#fff" stroke-width="3"/></svg>`;
}

function overlays(data) {
  const landmarks = (data.landmarks || []).slice(0, 3).map((lm, i) => `
    <article class="aerial-callout aerial-callout-${i}">
      <img src="${esc(lm.photo)}" alt="">
      <div><strong>${esc(lm.name)}</strong><span>${esc(lm.distanceMi)} mi · ${esc(lm.walkMin)} min walk</span><small>${esc(lm.note)}</small></div>
    </article>`).join("");
  const transit = (data.transit || []).map(t => `
    <div class="aerial-transit" style="--line:${esc(t.color)}">
      <b>${esc(t.line)}</b> ${esc(t.name)}
      <span>${esc(t.walkMin)} min walk</span>
      <small>${(t.rides || []).map(r => esc(r.dest) + " " + esc(r.min) + " min").join(" · ")}</small>
    </div>`).join("");
  const employers = (data.employers || []).map(g => `
    <div><strong>${esc(g.sector)}</strong><p>${(g.names || []).map(esc).join(", ")}</p></div>`).join("");
  const groceries = (data.groceries || []).map(g => `<li><b>${esc(g.n)}</b> ${esc(g.name)} <span>${esc(g.walkMin)} min</span></li>`).join("");
  const groceryDots = (data.groceries || []).map(g => `<i style="--n:${g.n}">${esc(g.n)}</i>`).join("");
  return `
    <div class="aerial-panels">
      <div class="aerial-transit-stack">${transit}</div>
      <div class="aerial-landmarks">${landmarks}</div>
      <aside class="aerial-employers"><h3>Major employers</h3>${employers}</aside>
      <aside class="aerial-inset">
        <img src="${esc(data.property.photo)}" alt="">
        <div>
          <strong>${esc(data.property.name)}</strong>
          <p>${esc(data.property.units)} · ${esc(data.property.stories)} · ${esc(data.property.yearBuilt)}</p>
          <div class="aerial-radius" aria-hidden="true">${groceryDots}</div>
          <ol>${groceries}</ol>
        </div>
      </aside>
    </div>`;
}

export function aerialMarkup(data, opts = {}) {
  const compact = opts.compact ? " is-compact" : "";
  const printSrc = data.printImageryUrl ? ` src="${esc(data.printImageryUrl)}"` : "";
  return `<figure class="aerial-map${compact}" data-aerial-map data-aerial-id="${esc(data.id)}" data-address="${esc(data.property.address)}" data-lat="${data.lat}" data-lon="${data.lon}">
    <div class="aerial-stage">
      <canvas class="aerial-fallback" aria-hidden="true"></canvas>
      <div class="aerial-cesium" hidden></div>
      ${data.printImageryUrl ? `<img class="aerial-print"${printSrc} alt="Licensed oblique aerial of ${esc(data.property.name)}">` : ""}
      <div class="aerial-live-label">${data.liveTiles ? "Google Photorealistic 3D" : "Oblique 3D aerial"} · ${esc(data.property.city)}${data.property.state ? ", " + esc(data.property.state) : ""}</div>
      <div class="aerial-lines" aria-hidden="true">${(data.transit || []).map((t, i) => `<i style="--line:${esc(t.color)};--i:${i}"></i>`).join("")}</div>
      ${star()}
    </div>
    ${overlays(data)}
    <div class="aerial-scores">
      <div><small>Walk Score</small><strong>${esc(data.scores.walk)}</strong><span>${esc(data.scores.walkLabel)}</span></div>
      <div><small>Transit Score</small><strong>${esc(data.scores.transit)}</strong><span>${esc(data.scores.transitLabel)}</span></div>
      <div><small>Bike Score</small><strong>${esc(data.scores.bike)}</strong><span>${esc(data.scores.bikeLabel)}</span></div>
    </div>
    <figcaption class="aerial-attr">
      Imagery: ${esc(data.sources.imagery)}
      Transit: ${esc(data.sources.transit)}
      Parcel: ${esc(data.sources.parcel)}
      ${esc(data.sources.osm)} ${esc(data.sources.walkscore)}
    </figcaption>
    <p class="aerial-note">${esc(data.narrative)}</p>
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
  host.hidden = false;
  figure.querySelector(".aerial-fallback").hidden = true;
  Cesium.GoogleMaps.defaultApiKey = config.googleMapsKey;
  if (Cesium.RequestScheduler) Cesium.RequestScheduler.requestsByServer["tile.googleapis.com:443"] = 18;
  const viewer = new Cesium.Viewer(host, {
    animation: false, timeline: false, geocoder: false, homeButton: false,
    sceneModePicker: false, baseLayerPicker: false, navigationHelpButton: false,
    fullscreenButton: false, infoBox: false, selectionIndicator: false,
    globe: false, requestRenderMode: true,
  });
  viewer.scene.backgroundColor = Cesium.Color.fromCssColorString("#8fb4c9");
  try {
    const tileset = viewer.scene.primitives.add(new Cesium.Cesium3DTileset({
      url: "https://tile.googleapis.com/v1/3dtiles/root.json?key=" + encodeURIComponent(config.googleMapsKey),
      showCreditsOnScreen: true,
    }));
    await tileset.readyPromise?.catch?.(() => {});
  } catch {
    host.hidden = true;
    figure.querySelector(".aerial-fallback").hidden = false;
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
    const local = aerialFor(figure.dataset.address, figure.dataset.aerialId);
    const canvas = figure.querySelector(".aerial-fallback");
    if (canvas) drawFallback(canvas, local);
    if (local.printImageryUrl) {
      const img = figure.querySelector(".aerial-print");
      if (img) img.src = local.printImageryUrl;
    }
    try {
      await mountLive(figure, local, config);
    } catch {
      /* Keep the canvas fallback. */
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
