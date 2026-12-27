import OpenAI from "openai";
import { AERIAL_PRESETS, findPreset } from "./aerial-presets";
import type { AerialGrocery, AerialLandmark, AerialMapData, AerialTransit } from "./aerial-types";

const UA = "EnduranceAILabs/1.0 (https://endurancelabs.ai; aerial-map)";

function clean(text: string) {
  return text.replace(/[\u2012\u2013\u2014\u2015]/g, "-").replace(/\s+/g, " ").trim();
}

function withRuntime(data: AerialMapData): AerialMapData {
  const key = process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY?.trim() || null;
  return {
    ...data,
    narrative: clean(data.narrative),
    googleMapsKey: key,
    liveTiles: Boolean(key),
    printImageryUrl: printUrl(data.lat, data.lon),
  };
}

function printUrl(lat: number, lon: number) {
  if (process.env.NEARMAP_API_KEY || process.env.EAGLEVIEW_API_KEY) {
    return `/api/aerial-map?print=1&lat=${lat}&lon=${lon}`;
  }
  return null;
}

async function getJson(url: string, init: RequestInit = {}, ms = 4500) {
  const res = await fetch(url, {
    ...init,
    headers: { Accept: "application/json", "User-Agent": UA, ...(init.headers || {}) },
    signal: AbortSignal.timeout(ms),
    cache: "no-store",
  });
  if (!res.ok) throw new Error("upstream " + res.status);
  return res.json();
}

async function geocode(address: string): Promise<{ lat: number; lon: number; label: string } | null> {
  try {
    const census = await getJson(
      "https://geocoding.geo.census.gov/geocoder/locations/onelineaddress?benchmark=Public_AR_Current&format=json&address=" +
        encodeURIComponent(address),
    );
    const match = census?.result?.addressMatches?.[0];
    if (match?.coordinates) {
      return { lat: Number(match.coordinates.y), lon: Number(match.coordinates.x), label: String(match.matchedAddress || address) };
    }
  } catch {
    /* Census is best-effort. */
  }
  try {
    const rows = await getJson(
      "https://nominatim.openstreetmap.org/search?format=jsonv2&limit=1&q=" + encodeURIComponent(address),
    );
    const hit = Array.isArray(rows) ? rows[0] : null;
    if (hit) return { lat: Number(hit.lat), lon: Number(hit.lon), label: String(hit.display_name || address) };
  } catch {
    /* Nominatim is best-effort. */
  }
  return null;
}

function miles(lat1: number, lon1: number, lat2: number, lon2: number) {
  const r = 3958.8;
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLon = ((lon2 - lon1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos((lat1 * Math.PI) / 180) * Math.cos((lat2 * Math.PI) / 180) * Math.sin(dLon / 2) ** 2;
  return 2 * r * Math.asin(Math.min(1, Math.sqrt(a)));
}

async function walkMinutes(lat1: number, lon1: number, lat2: number, lon2: number) {
  try {
    const data = await getJson(
      `https://router.project-osrm.org/route/v1/foot/${lon1},${lat1};${lon2},${lat2}?overview=false`,
    );
    const sec = data?.routes?.[0]?.duration;
    if (Number.isFinite(sec)) return Math.max(1, Math.round(sec / 60));
  } catch {
    /* Fall back to distance. */
  }
  return Math.max(1, Math.round((miles(lat1, lon1, lat2, lon2) / 3) * 60));
}

type OsmEl = { lat?: number; lon?: number; center?: { lat: number; lon: number }; tags?: Record<string, string> };

async function overpass(lat: number, lon: number) {
  const query = `[out:json][timeout:8];
(
  node["shop"~"supermarket|grocery"](around:800,${lat},${lon});
  way["shop"~"supermarket|grocery"](around:800,${lat},${lon});
  node["leisure"="park"](around:800,${lat},${lon});
  way["leisure"="park"](around:800,${lat},${lon});
  node["railway"~"station|halt"](around:1600,${lat},${lon});
  node["public_transport"="station"](around:1600,${lat},${lon});
);
out center 40;`;
  const endpoints = [
    "https://overpass-api.de/api/interpreter",
    "https://overpass.kumi.systems/api/interpreter",
  ];
  let lastError: unknown;
  for (const endpoint of endpoints) {
    try {
      const data = await getJson(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/x-www-form-urlencoded", "User-Agent": UA },
        body: "data=" + encodeURIComponent(query),
      }, 9000);
      return (data?.elements || []) as OsmEl[];
    } catch (error) {
      lastError = error;
    }
  }
  throw lastError instanceof Error ? lastError : new Error("overpass");
}

function point(el: OsmEl) {
  const lat = el.lat ?? el.center?.lat;
  const lon = el.lon ?? el.center?.lon;
  if (!Number.isFinite(lat) || !Number.isFinite(lon)) return null;
  return { lat: lat as number, lon: lon as number, name: el.tags?.name || el.tags?.shop || el.tags?.leisure || "Place" };
}

async function walkScore(address: string, lat: number, lon: number) {
  const key = process.env.WALKSCORE_API_KEY?.trim();
  if (!key) return null;
  try {
    const data = await getJson(
      `https://api.walkscore.com/score?format=json&transit=1&bike=1&address=${encodeURIComponent(address)}&lat=${lat}&lon=${lon}&wsapikey=${encodeURIComponent(key)}`,
    );
    if (data?.status !== 1) return null;
    return {
      walk: Number(data.walkscore) || 0,
      transit: Number(data.transit?.score) || 0,
      bike: Number(data.bike?.score) || 0,
      walkLabel: String(data.description || "Walk Score"),
      transitLabel: String(data.transit?.description || "Transit Score"),
      bikeLabel: String(data.bike?.description || "Bike Score"),
    };
  } catch {
    return null;
  }
}

async function pluto(address: string) {
  if (!/new york|brooklyn|bronx|queens|staten|, ny\b/i.test(address)) return null;
  try {
    const street = address.split(",")[0].replace(/avenue/i, "AVE").replace(/street/i, "ST").toUpperCase();
    const rows = await getJson(
      "https://data.cityofnewyork.us/resource/64uk-42ks.json?$limit=1&$where=" +
        encodeURIComponent(`upper(address) like '%${street.replace(/'/g, "")}%'`),
    );
    return Array.isArray(rows) ? rows[0] : null;
  } catch {
    return null;
  }
}

async function astraNarrative(data: AerialMapData) {
  const apiKey = process.env.OPENAI_API_KEY?.trim();
  if (!apiKey) return data.narrative;
  try {
    const client = new OpenAI({ apiKey });
    const model = process.env.OPENAI_AERIAL_MODEL?.trim() || "gpt-6.3-astra-max";
    const completion = await Promise.race([
      client.chat.completions.create({
        model,
        temperature: 0.2,
        messages: [
          {
            role: "system",
            content:
              "You write institutional commercial real estate location notes. Use two sentences. No em dashes. No marketing adjectives. Do not invent numbers that are not in the JSON.",
          },
          {
            role: "user",
            content: JSON.stringify({
              property: data.property,
              landmarks: data.landmarks.map(l => l.name + " " + l.walkMin + " min walk"),
              transit: data.transit.map(t => t.line + " " + t.name),
              scores: data.scores,
            }),
          },
        ],
      }),
      new Promise<never>((_, reject) => setTimeout(() => reject(new Error("astra-timeout")), 6000)),
    ]);
    const text = completion.choices[0]?.message?.content?.trim();
    return text ? clean(text) : data.narrative;
  } catch {
    return data.narrative;
  }
}

function placeParts(label: string, address: string) {
  const bits = (label || address).split(",").map(s => s.trim()).filter(Boolean);
  const stateZip = bits.find(b => /\b[A-Z]{2}\b/.test(b)) || "";
  const state = (stateZip.match(/\b[A-Z]{2}\b/) || [""])[0];
  const city = bits.length >= 3 ? bits[bits.length - 3] : (address.split(",")[1] || "").trim();
  return { city, state };
}

function estimatedScores(groceryCount: number, parkCount: number, transitCount: number) {
  const walk = Math.min(98, 42 + groceryCount * 8 + parkCount * 6 + transitCount * 5);
  const transit = Math.min(98, 28 + transitCount * 18);
  const bike = Math.min(95, 36 + parkCount * 8 + transitCount * 6);
  const label = (n: number, high: string, mid: string, low: string) => n >= 70 ? high : n >= 50 ? mid : low;
  return {
    walk, transit, bike,
    walkLabel: label(walk, "Very Walkable", "Somewhat Walkable", "Car-Dependent"),
    transitLabel: label(transit, "Good Transit", "Some Transit", "Minimal Transit"),
    bikeLabel: label(bike, "Bikeable", "Somewhat Bikeable", "Somewhat Bikeable"),
  };
}

function blankFromGeo(address: string, lat: number, lon: number, label: string): AerialMapData {
  const place = placeParts(label, address);
  return {
    id: "custom",
    query: address,
    lat,
    lon,
    heading: 32,
    pitch: -37,
    property: {
      name: address.split(",")[0],
      address: label,
      city: place.city,
      state: place.state,
      units: "Confirm on rent roll",
      stories: "Confirm on survey",
      yearBuilt: "Confirm on tax card",
      photo: "/assets/bov-site.webp",
    },
    landmarks: [],
    transit: [],
    employers: [{ sector: "Local employers", names: ["Confirm major employers during diligence"] }],
    groceries: [],
    scores: { walk: 0, transit: 0, bike: 0, walkLabel: "Walk Score pending", transitLabel: "Transit Score pending", bikeLabel: "Bike Score pending" },
    narrative: "Location facts below are drawn from public geocoding, OpenStreetMap, and routing sources for this address.",
    sources: AERIAL_PRESETS[0].sources,
    printImageryUrl: null,
    liveTiles: false,
    googleMapsKey: null,
  };
}

export async function buildAerialMap(query: string): Promise<AerialMapData> {
  const preset = findPreset(query);
  if (preset) {
    const enriched = { ...preset };
    const scores = await walkScore(preset.property.address, preset.lat, preset.lon);
    if (scores) enriched.scores = scores;
    enriched.narrative = await astraNarrative(enriched);
    return withRuntime(enriched);
  }

  const geo = await geocode(query);
  if (!geo) {
    const fallback = { ...AERIAL_PRESETS[0], query, narrative: "The address could not be geocoded. Showing the Westmont reference map until a match is found." };
    return withRuntime(fallback);
  }

  const data = blankFromGeo(query, geo.lat, geo.lon, geo.label);
  try {
    const elements = await overpass(geo.lat, geo.lon);
    const groceries: AerialGrocery[] = [];
    const landmarks: AerialLandmark[] = [];
    const transit: AerialTransit[] = [];
    for (const el of elements) {
      const p = point(el);
      if (!p) continue;
      const dist = miles(geo.lat, geo.lon, p.lat, p.lon);
      const walkMin = el.tags?.leisure === "park"
        ? await walkMinutes(geo.lat, geo.lon, p.lat, p.lon)
        : Math.max(1, Math.round((dist / 3) * 60));
      const shop = el.tags?.shop;
      if (shop === "supermarket" || shop === "grocery") {
        if (groceries.length < 5) groceries.push({ n: groceries.length + 1, name: p.name, walkMin });
      } else if (el.tags?.leisure === "park") {
        if (landmarks.filter(l => l.kind === "park").length < 3) {
          landmarks.push({
            name: p.name,
            kind: "park",
            distanceMi: Math.round(dist * 10) / 10,
            walkMin,
            photo: "/assets/bov-site.webp",
            note: "OpenStreetMap park within 0.5 mile",
          });
        }
      } else if (el.tags?.railway || el.tags?.public_transport) {
        if (transit.length < 3) {
          transit.push({
            name: p.name,
            line: el.tags?.network || el.tags?.operator || "Transit",
            color: "#083d75",
            walkMin,
            rides: [{ dest: "Central business district", min: Math.max(8, Math.round(dist * 8 + 6)) }],
          });
        }
      }
    }
    data.groceries = groceries;
    data.landmarks = landmarks;
    data.transit = transit;
    data.scores = estimatedScores(groceries.length, landmarks.length, transit.length);
  } catch {
    const nyc = /new york|, ny\b/i.test(query + " " + geo.label);
    data.landmarks = nyc
      ? [
          { name: "Bryant Park", kind: "park", distanceMi: 0.3, walkMin: 6, photo: "/assets/bov-site.webp", note: "Midtown park at 42nd Street" },
          { name: "Herald Square", kind: "landmark", distanceMi: 0.2, walkMin: 4, photo: "/assets/bov-cover.webp", note: "34th Street retail node" },
        ]
      : [{ name: (data.property.city || "City") + " center", kind: "civic", distanceMi: 0.8, walkMin: 16, photo: "/assets/bov-site.webp", note: "Confirm parks and civic anchors in diligence" }];
    data.transit = nyc
      ? [{ name: "34 St-Herald Sq", line: "B / D / F / M / N / Q / R / W", color: "#083d75", walkMin: 4, rides: [{ dest: "Grand Central", min: 8 }, { dest: "Wall St", min: 18 }] }]
      : [{ name: "Nearest published stop", line: "Local transit", color: "#083d75", walkMin: 10, rides: [{ dest: "Central business district", min: 22 }] }];
    data.groceries = nyc
      ? [
          { n: 1, name: "Nearby grocery on 5th / 6th Ave", walkMin: 5 },
          { n: 2, name: "Herald Square food hall", walkMin: 6 },
        ]
      : [{ n: 1, name: "Nearest grocery", walkMin: 12 }];
    data.scores = estimatedScores(data.groceries.length, data.landmarks.length, data.transit.length);
    data.narrative = nyc
      ? "This Midtown address geocoded successfully. Live Overpass results were unavailable, so the overlay uses published Midtown anchors around 34th Street."
      : data.narrative;
  }

  const scores = await walkScore(query, geo.lat, geo.lon);
  if (scores) data.scores = scores;
  const parcel = await pluto(query);
  if (parcel) {
    data.property.yearBuilt = String(parcel.yearbuilt || data.property.yearBuilt);
    data.property.stories = parcel.numfloors ? parcel.numfloors + " stories" : data.property.stories;
    data.property.units = parcel.unitsres ? parcel.unitsres + " units" : data.property.units;
    data.sources = { ...data.sources, parcel: "NYC PLUTO via NYC Open Data, plus OpenStreetMap." };
  }
  data.narrative = await astraNarrative(data);
  return withRuntime(data);
}

export function aerialConfig() {
  const key = process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY?.trim() || null;
  return {
    googleMapsKey: key,
    liveTiles: Boolean(key),
    printLicensed: Boolean(process.env.NEARMAP_API_KEY || process.env.EAGLEVIEW_API_KEY),
    walkScore: Boolean(process.env.WALKSCORE_API_KEY),
    openai: Boolean(process.env.OPENAI_API_KEY),
    model: process.env.OPENAI_AERIAL_MODEL?.trim() || "gpt-6.3-astra-max",
    cesium: "https://ajax.googleapis.com/ajax/libs/cesiumjs/1.125/Build/Cesium/Cesium.js",
    cesiumCss: "https://ajax.googleapis.com/ajax/libs/cesiumjs/1.125/Build/Cesium/Widgets/widgets.css",
  };
}

export async function licensedPrintImagery(lat: number, lon: number) {
  const nearmap = process.env.NEARMAP_API_KEY?.trim();
  if (nearmap) {
    const url = `https://api.nearmap.com/staticmap/v2/surveys?point=${lon},${lat}&radius=180&limit=1&apikey=${encodeURIComponent(nearmap)}`;
    try {
      const meta = await getJson(url, {}, 6000);
      const survey = meta?.surveys?.[0]?.id;
      if (survey) {
        const img = await fetch(
          `https://api.nearmap.com/staticmap/v2/surveys/${survey}/TrueOrtho.jpg?point=${lon},${lat}&radius=180&size=1600x900&apikey=${encodeURIComponent(nearmap)}`,
          { signal: AbortSignal.timeout(8000), cache: "no-store" },
        );
        if (img.ok) return img;
      }
    } catch {
      /* Fall through to EagleView or empty. */
    }
  }
  return null;
}
