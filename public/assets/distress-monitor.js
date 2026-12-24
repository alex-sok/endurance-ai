import {
  blankDirectory,
  detailDrawer as directoryDetail,
  directoryView,
  ensureDirectoryData,
  loadPropertyRecord,
} from "./distress-directory.js";

const AS_OF = "December 22, 2026";

const agency = {
  loans: 2957,
  share: "6.8%",
  reporting: "~43,000",
  upb: "$37.3B",
  units: "~533,000",
  current: "90%",
  equity: "$28.8B",
  equityLow: "$13.0B",
  equityHigh: "$57.0B",
};

const freddie = {
  dq: "0.65%",
  mom: "+3 bps",
  yoy: "+17 bps",
  series: [
    ["Nov 2025", 0.48],
    ["Dec 2025", 0.40],
    ["Jan 2026", 0.45],
    ["Feb 2026", 0.46],
    ["Mar 2026", 0.46],
    ["Apr 2026", 0.50],
    ["May 2026", 0.47],
    ["Jun 2026", 0.47],
    ["Jul 2026", 0.48],
    ["Aug 2026", 0.53],
    ["Sep 2026", 0.54],
    ["Oct 2026", 0.62],
    ["Nov 2026", 0.65],
  ],
  programs: [
    ["K-Deal", "$650.8B", "0.5%", "107", "15.4%", "Oct 2026"],
    ["SB-Deal", "$46.5B", "4.1%", "343", "23.4%", "Oct 2026"],
    ["Multi PC", "$127.7B", "Not listed", "Not listed", "16.4%", "Oct 2026"],
    ["Q-Deal", "$13.2B", "Not listed", "Not listed", "24.4%", "Oct 2026"],
    ["MSCR", "$144.6B", "Not listed", "Not listed", "14.3%", "Sep 2026"],
  ],
};

const stages = [
  ["Loan default", 377, "32.7%"],
  ["Taken back or sold", 312, "27.1%"],
  ["Foreclosure", 233, "20.2%"],
  ["City or state action", 129, "11.2%"],
  ["Receivership", 101, "8.8%"],
];

const metros = [
  ["Bronx, NY", 159, "Northeast & Mid-Atlantic", 40.8448, -73.8648],
  ["Dallas, TX", 79, "Texas & South Central", 32.7767, -96.7970],
  ["Houston, TX", 79, "Texas & South Central", 29.7604, -95.3698],
  ["Chicago, IL", 54, "Midwest", 41.8781, -87.6298],
  ["Atlanta, GA", 41, "Southeast", 33.7490, -84.3880],
  ["Washington, DC", 38, "Northeast & Mid-Atlantic", 38.9072, -77.0369],
  ["San Antonio, TX", 37, "Texas & South Central", 29.4241, -98.4936],
  ["Phoenix, AZ", 36, "West", 33.4484, -112.0740],
  ["Austin, TX", 30, "Texas & South Central", 30.2672, -97.7431],
  ["Denver, CO", 29, "West", 39.7392, -104.9903],
  ["Los Angeles, CA", 29, "West", 34.0522, -118.2437],
  ["Memphis, TN", 27, "Southeast", 35.1495, -90.0490],
  ["Pensacola, FL", 21, "Southeast", 30.4213, -87.2169],
  ["Cleveland, OH", 20, "Midwest", 41.4993, -81.6944],
  ["Jacksonville, FL", 19, "Southeast", 30.3322, -81.6557],
  ["Orlando, FL", 19, "Southeast", 28.5383, -81.3792],
  ["Charlotte, NC", 18, "Southeast", 35.2271, -80.8431],
  ["Oakland, CA", 18, "West", 37.8044, -122.2712],
  ["St. Louis, MO", 18, "Midwest", 38.6270, -90.1994],
  ["Tulsa, OK", 17, "Texas & South Central", 36.1540, -95.9928],
  ["Birmingham, AL", 16, "Southeast", 33.5186, -86.8104],
  ["Columbus, OH", 16, "Midwest", 39.9612, -82.9988],
  ["Detroit, MI", 16, "Midwest", 42.3314, -83.0458],
  ["Oklahoma City, OK", 16, "Texas & South Central", 35.4676, -97.5164],
  ["Tampa, FL", 15, "Southeast", 27.9506, -82.4572],
  ["Hollywood, FL", 12, "Southeast", 26.0112, -80.1495],
  ["Cincinnati, OH", 11, "Midwest", 39.1031, -84.5120],
  ["Albuquerque, NM", 10, "West", 35.0844, -106.6504],
  ["Durham, NC", 9, "Southeast", 35.9940, -78.8986],
  ["Jackson, MS", 9, "Southeast", 32.2988, -90.1848],
  ["Las Vegas, NV", 9, "West", 36.1699, -115.1398],
  ["Seattle, WA", 9, "West", 47.6062, -122.3321],
  ["Tucson, AZ", 9, "West", 32.2226, -110.9747],
];

const unlabeled = 207;
const distressedTotal = 1152;
const labeledTotal = metros.reduce((sum, row) => sum + row[1], 0);
const stageTotal = stages.reduce((sum, row) => sum + row[1], 0);

const regions = ["All regions", ...new Set(metros.map((row) => row[2]))];
const views = [
  ["overview", "Overview"],
  ["agency", "Agency DSCR"],
  ["freddie", "Freddie benchmarks"],
  ["distress", "Distressed properties"],
  ["directory", "Property Directory"],
  ["workflows", "Brain OS"],
];

const workflows = [
  ["Monthly Agency DSCR & Maturity Watchlist", "Refresh agency coverage and maturity flags from Fannie Mae DUS Disclose and Freddie Mac MSIA."],
  ["Automated Neutral-Cash Refi Sizing & Equity-Gap Model", "Size the equity needed for a neutral-cash refinance across the published rate and NOI range."],
  ["Public Distress & Court Docket Intake", "Collect public default, foreclosure, receivership, and municipal actions into one intake queue."],
  ["Human-in-the-Loop Deal Alerts & IC Memos", "Route screened alerts to a reviewer and draft investment committee notes from the verified record."],
];

const usOutline = [
  [-124.7, 48.4], [-124.2, 46.3], [-124.0, 43.3], [-124.4, 40.4], [-123.0, 38.0],
  [-122.4, 37.2], [-120.6, 34.6], [-118.4, 33.7], [-117.1, 32.5], [-114.7, 32.7],
  [-111.0, 31.3], [-108.2, 31.3], [-106.5, 31.8], [-104.9, 30.4], [-103.1, 29.0],
  [-101.4, 29.8], [-99.5, 27.5], [-97.4, 26.0], [-97.1, 27.8], [-96.4, 28.4],
  [-94.7, 29.3], [-93.8, 29.7], [-91.0, 29.2], [-89.2, 29.0], [-88.0, 30.2],
  [-85.0, 29.7], [-84.0, 30.1], [-82.7, 28.9], [-81.8, 26.0], [-80.1, 25.2],
  [-80.1, 26.8], [-80.5, 28.5], [-81.0, 30.7], [-81.3, 31.4], [-80.0, 32.1],
  [-79.0, 33.2], [-77.9, 34.0], [-76.0, 35.0], [-75.5, 35.5], [-75.9, 36.9],
  [-75.0, 38.0], [-74.0, 39.4], [-74.0, 40.5], [-73.7, 40.9], [-72.0, 41.1],
  [-70.0, 41.7], [-70.0, 42.0], [-70.6, 42.9], [-69.9, 43.7], [-68.0, 44.3],
  [-67.0, 44.8], [-67.8, 47.1], [-69.2, 47.4], [-71.5, 45.3], [-74.7, 45.0],
  [-76.8, 43.6], [-79.0, 43.3], [-79.0, 42.8], [-82.4, 41.7], [-83.1, 42.3],
  [-82.5, 45.3], [-84.8, 45.8], [-86.5, 45.0], [-87.0, 45.1], [-87.8, 42.5],
  [-87.6, 41.8], [-86.8, 41.8], [-84.8, 41.7], [-83.4, 41.7],
  [-82.5, 45.3], [-84.0, 46.5], [-86.6, 46.5], [-88.0, 48.0], [-89.5, 48.0],
  [-92.0, 46.7], [-94.5, 48.7], [-95.2, 49.0], [-123.0, 49.0], [-124.7, 48.4],
];

const fmt = new Intl.NumberFormat("en-US");

function escapeHtml(value) {
  return String(value ?? "").replace(/[&<>"']/g, (c) => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;",
  })[c]);
}

function project(lat, lon) {
  const x = 36 + ((lon + 125) / 59) * 888;
  const y = 28 + ((50.2 - lat) / 26.4) * 430;
  return [x, y];
}

function outlinePath() {
  return usOutline.map(([lon, lat], i) => {
    const [x, y] = project(lat, lon);
    return `${i ? "L" : "M"}${x.toFixed(1)} ${y.toFixed(1)}`;
  }).join(" ") + " Z";
}

function filteredMetros(state) {
  return metros.filter((row) => state.region === "All regions" || row[2] === state.region);
}

function kpi(label, value, note, tone) {
  return `<div class="dm-kpi"${tone ? ` data-tone="${tone}"` : ""}><span>${escapeHtml(label)}</span><strong>${escapeHtml(value)}</strong>${note ? `<small>${escapeHtml(note)}</small>` : ""}</div>`;
}

function table(headers, rows, foot) {
  return `<div class="dm-table-wrap"><table class="dm-table"><thead><tr>${headers.map((h) => `<th class="${h.num ? "num" : ""}" scope="col">${escapeHtml(h.label)}</th>`).join("")}</tr></thead><tbody>${rows.join("")}</tbody>${foot ? `<tfoot><tr>${foot}</tr></tfoot>` : ""}</table></div>`;
}

function seriesChart() {
  const max = Math.max(...freddie.series.map((row) => row[1]));
  return `<div class="dm-series" role="img" aria-label="Freddie Mac multifamily 60 plus day delinquency from November 2025 to November 2026">${freddie.series.map(([label, value]) => {
    const height = Math.max(8, Math.round((value / max) * 72));
    return `<div class="dm-bar"><i style="height:${height}px" title="${escapeHtml(label)} ${value.toFixed(2)}%"></i><span>${escapeHtml(label.replace(" 20", " "))}</span></div>`;
  }).join("")}</div>`;
}

function mapSvg(state) {
  const visible = metros.filter((row) => state.region === "All regions" || row[2] === state.region);
  const bubbles = visible.map((row) => {
    const [x, y] = project(row[3], row[4]);
    const r = 4 + Math.sqrt(row[1]) * 0.85;
    const active = state.metro === row[0] ? " is-active" : "";
    const label = state.metro === row[0]
      ? `<text class="dm-map-label" x="${(x + r + 3).toFixed(1)}" y="${(y + 3).toFixed(1)}">${escapeHtml(row[0])}</text>`
      : "";
    return `<g>${label}<circle class="bubble${active}" data-metro="${escapeHtml(row[0])}" cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${r.toFixed(1)}" tabindex="0" role="button" aria-label="${escapeHtml(row[0])}: ${row[1]} distressed properties"><title>${escapeHtml(row[0])}: ${row[1]}</title></circle></g>`;
  }).join("");
  return `<svg class="dm-map" viewBox="0 0 960 490" role="img" aria-label="US metros with labeled distressed apartment counts"><path class="land" d="${outlinePath()}"></path>${bubbles}</svg>`;
}

function overview() {
  return `<div class="dm-kpis">
    ${kpi("Agency loans below 1.0x", fmt.format(agency.loans), agency.share + " of " + agency.reporting)}
    ${kpi("Unpaid principal", agency.upb, "Below 1.0x DSCR")}
    ${kpi("Units in those loans", agency.units, "Agency reporting set")}
    ${kpi("Still current", agency.current, "Reserves or owner cash", "good")}
    ${kpi("Neutral-cash equity gap", agency.equity, agency.equityLow + " to " + agency.equityHigh)}
    ${kpi("Freddie 60+ DQ", freddie.dq, freddie.mom + " MoM, " + freddie.yoy + " YoY")}
  </div>
  <p class="dm-note">Conservative floor from Fannie Mae DUS Disclose and Freddie Mac MSIA, November 2026. CRE CLO bridge loans and CMBS are excluded. Distressed property counts are a separate public inventory.</p>
  <div class="dm-grid">
    <section class="dm-panel">
      <h2>Freddie Mac 60+ day multifamily delinquency</h2>
      ${seriesChart()}
      ${table(
        [{label: "Month"}, {label: "Rate", num: true}],
        freddie.series.map(([month, rate]) => `<tr><td>${escapeHtml(month)}</td><td class="num">${rate.toFixed(2)}%</td></tr>`)
      )}
    </section>
    <section class="dm-panel">
      <h2>Active distressed properties</h2>
      <p class="dm-note">${fmt.format(distressedTotal)} properties, about 221,000 units, across 43 states and Washington, D.C.</p>
      ${table(
        [{label: "Stage"}, {label: "Properties", num: true}, {label: "Share", num: true}],
        stages.map(([name, count, share]) => `<tr><td>${escapeHtml(name)}</td><td class="num">${fmt.format(count)}</td><td class="num">${share}</td></tr>`),
        `<td>Total</td><td class="num">${fmt.format(stageTotal)}</td><td class="num">100%</td>`
      )}
    </section>
  </div>`;
}

function agencyView() {
  return `<div class="dm-kpis">
    ${kpi("Loans below 1.0x DSCR", fmt.format(agency.loans), agency.share + " of reporting loans")}
    ${kpi("Reporting agency loans", agency.reporting, "Fannie Mae and Freddie Mac")}
    ${kpi("UPB below 1.0x", agency.upb, "Unpaid principal balance")}
    ${kpi("Units", agency.units, "In loans below 1.0x")}
    ${kpi("Still current", agency.current, "Debt service still funded", "good")}
    ${kpi("Equity for neutral cash", agency.equity, "Base estimate")}
  </div>
  <p class="dm-note">Source: Fannie Mae DUS Disclose and Freddie Mac MSIA, November 2026, via Gray Capital Research, December 22, 2026. This is a conservative floor and excludes CRE CLO bridge loans and CMBS. 90% of these loans are still current because debt service is funded from reserves or owner cash.</p>
  ${table(
    [{label: "Measure"}, {label: "Value", num: true}],
    [
      `<tr><td>Agency loans below 1.0x DSCR</td><td class="num">${fmt.format(agency.loans)}</td></tr>`,
      `<tr><td>Share of reporting agency loans</td><td class="num">${agency.share}</td></tr>`,
      `<tr><td>Unpaid principal balance</td><td class="num">${agency.upb}</td></tr>`,
      `<tr><td>Units</td><td class="num">${agency.units}</td></tr>`,
      `<tr><td>Still current</td><td class="num">${agency.current}</td></tr>`,
      `<tr><td>Estimated new equity, base</td><td class="num">${agency.equity}</td></tr>`,
      `<tr><td>Sensitivity, low</td><td class="num">${agency.equityLow}</td></tr>`,
      `<tr><td>Sensitivity, high</td><td class="num">${agency.equityHigh}</td></tr>`,
    ],
    `<td>Neutral-cash refinance range</td><td class="num">${agency.equityLow} to ${agency.equityHigh}</td>`
  )}`;
}

function freddieView() {
  return `<div class="dm-kpis">
    ${kpi("Official 60+ DQ, Nov 2026", freddie.dq, "Freddie Mac Monthly Volume Summary")}
    ${kpi("October 2026", "0.62%", "Prior month")}
    ${kpi("Month over month", freddie.mom, "0.62% to 0.65%")}
    ${kpi("November 2025", "0.48%", "Year ago")}
    ${kpi("Year over year", freddie.yoy, "0.48% to 0.65%")}
    ${kpi("K-Deal watchlist UPB", "15.4%", "CREFC watchlist, Oct 2026")}
  </div>
  <p class="dm-note">Official delinquency is from the Freddie Mac November 2026 Monthly Volume Summary. Program performance is from Freddie Mac MSIA, October 2026, with MSCR as of September 2026. Multi PC, Q-Deal, and MSCR delinquency and special servicing counts were not in the verified extract, so those cells stay unlisted.</p>
  ${seriesChart()}
  ${table(
    [{label: "Program"}, {label: "Issuance", num: true}, {label: "Delinquency", num: true}, {label: "Special servicing", num: true}, {label: "Watchlist UPB", num: true}, {label: "As of"}],
    freddie.programs.map((row) => `<tr>${row.map((cell, i) => `<td class="${i > 0 && i < 5 ? "num" : ""}">${escapeHtml(cell)}</td>`).join("")}</tr>`),
    `<td>Programs listed</td><td class="num">5</td><td class="num"></td><td class="num"></td><td class="num"></td><td></td>`
  )}`;
}

function distressView(state) {
  const rows = filteredMetros(state);
  const shown = rows.reduce((sum, row) => sum + row[1], 0);
  const stageRows = stages.filter((row) => state.stage === "All stages" || row[0] === state.stage);
  const selected = state.metro ? metros.find((row) => row[0] === state.metro) : null;
  return `<div class="dm-kpis">
    ${kpi("Active distressed properties", fmt.format(distressedTotal), "About 221,000 units")}
    ${kpi("States plus D.C.", "43 + D.C.", "Public inventory")}
    ${kpi("Labeled metros", "33", fmt.format(labeledTotal) + " properties")}
    ${kpi("Other markets", fmt.format(unlabeled), "Unlabeled remainder")}
    ${kpi("Largest labeled metro", "Bronx, NY", "159 properties")}
    ${kpi("Loan default stage", "377", "32.7% of inventory")}
  </div>
  <p class="dm-note">Stage counts and metro counts are published separately. A stage filter changes the stage table only. Metro counts stay at the labeled totals. Source: Gray Capital Research, as of December 22, 2026. No loan IDs, borrower names, or property addresses are included.</p>
  <div class="dm-filters" role="group" aria-label="Filter by region">
    ${regions.map((region) => `<button type="button" data-region="${escapeHtml(region)}" aria-pressed="${state.region === region}">${escapeHtml(region)}</button>`).join("")}
  </div>
  <div class="dm-filters" role="group" aria-label="Filter by stage">
    ${["All stages", ...stages.map((row) => row[0])].map((stage) => `<button type="button" data-stage="${escapeHtml(stage)}" aria-pressed="${state.stage === stage}">${escapeHtml(stage)}</button>`).join("")}
  </div>
  <div class="dm-grid">
    <section class="dm-panel">
      <h2>Labeled metros</h2>
      ${table(
        [{label: "Metro"}, {label: "Region"}, {label: "Properties", num: true}],
        rows.map((row) => `<tr class="${state.metro === row[0] ? "is-active" : ""}" data-metro="${escapeHtml(row[0])}"><td><button type="button" class="dm-metro" data-metro="${escapeHtml(row[0])}">${escapeHtml(row[0])}</button></td><td>${escapeHtml(row[2])}</td><td class="num">${fmt.format(row[1])}</td></tr>`),
        `<td>Shown</td><td>${rows.length} ${rows.length === 1 ? "metro" : "metros"}</td><td class="num">${fmt.format(shown)}</td>`
      )}
      <p class="dm-note" style="margin-top:8px">Labeled metros sum to ${fmt.format(labeledTotal)}. Other or unlabeled markets add ${fmt.format(unlabeled)}, reconciling to ${fmt.format(distressedTotal)}.</p>
      <h2>Legal and servicing stage</h2>
      ${table(
        [{label: "Stage"}, {label: "Properties", num: true}, {label: "Share", num: true}],
        stageRows.map(([name, count, share]) => `<tr><td>${escapeHtml(name)}</td><td class="num">${fmt.format(count)}</td><td class="num">${share}</td></tr>`),
        state.stage === "All stages" ? `<td>Total</td><td class="num">${fmt.format(stageTotal)}</td><td class="num">100%</td>` : `<td>${escapeHtml(state.stage)}</td><td class="num">${fmt.format(stageRows[0][1])}</td><td class="num">${stageRows[0][2]}</td>`
      )}
    </section>
    <section class="dm-panel dm-map-panel">
      <h2>US metro view</h2>
      <div class="dm-map-wrap">
        ${mapSvg(state)}
        <p class="dm-selected">${selected ? `${escapeHtml(selected[0])}: ${fmt.format(selected[1])} properties` : "Select a metro on the map or in the table."}</p>
        ${selected ? `<button type="button" class="dm-clear" data-clear-metro>Clear metro selection</button>` : ""}
        <p class="dm-map-caption">Bubble size follows the labeled property count. Counts are metro totals, not individual assets.</p>
      </div>
    </section>
  </div>`;
}

function workflowView() {
  return `<p class="dm-note">Four Brain OS workflows for a real estate desk. Each step keeps a person on the approval path before a memo or alert is treated as final.</p>
  <div class="dm-workflows">${workflows.map(([title, copy]) => `<article class="dm-workflow"><strong>${escapeHtml(title)}</strong><p>${escapeHtml(copy)}</p></article>`).join("")}</div>`;
}

function render(host, state, options) {
  const body = {
    overview: overview(state),
    agency: agencyView(),
    freddie: freddieView(),
    distress: distressView(state),
    directory: directoryView(state.directory),
    workflows: workflowView(),
  }[state.view];

  host.innerHTML = `${options.standalone ? `<a class="dm-back" href="/demos">Back to demos</a>` : ""}
    <div class="dm-shell">
      <article class="dm-card">
        <header class="dm-head">
          <p class="dm-kicker">Endurance AI Labs</p>
          <h1>Multifamily Distress and Agency DSCR Monitor</h1>
          <p class="dm-context">Verified market figures as of ${AS_OF}. Agency DSCR, Freddie Mac benchmarks, active distressed apartment inventory, and SEC EDGAR CMBS property filings.</p>
        </header>
        <hr class="dm-rule">
        <div class="dm-body">
          ${options.embedded ? `<p class="dm-note">Market research view for the Blackwater desk. These figures are not Blackwater Partners portfolio loans. <a href="/demos/distress">Open the standalone monitor</a>.</p>` : ""}
          <div class="dm-segments" role="group" aria-label="Monitor views">
            ${views.map(([id, label]) => `<button type="button" data-view="${id}" aria-pressed="${state.view === id}">${label}</button>`).join("")}
          </div>
          ${body}
        </div>
        <hr class="dm-rule">
        <footer class="dm-foot">
          <span>Sources: Gray Capital Research, December 22, 2026. Freddie Mac Monthly Volume Summary, November 2026. Freddie Mac MSIA, October 2026, MSCR September 2026. SEC EDGAR Form ABS-EE CMBS filings, 21,822 properties.</span>
          <span>As of ${AS_OF}</span>
        </footer>
      </article>
    </div>
    ${state.view === "directory" && state.directory.openId ? detailDrawerSafe(state) : ""}`;
}

function detailDrawerSafe(state) {
  const record = state.directory.records.get(state.directory.openId);
  return record ? directoryDetail(record) : "";
}

export function mountDistressMonitor(host, options = {}) {
  if (!host) return;
  if (labeledTotal !== 945 || labeledTotal + unlabeled !== distressedTotal || stageTotal !== distressedTotal) {
    host.textContent = "Monitor figures failed the published reconciliation check.";
    return;
  }
  host.classList.toggle("dm-embed", Boolean(options.embedded));
  const state = { view: "overview", region: "All regions", stage: "All stages", metro: "", directory: blankDirectory() };
  const draw = () => {
    const search = host.querySelector("#dm-dir-search");
    const restore = search && document.activeElement === search;
    const caret = restore ? search.selectionStart : 0;
    render(host, state, options);
    if (restore) {
      const next = host.querySelector("#dm-dir-search");
      next?.focus();
      next?.setSelectionRange(caret, caret);
    }
  };
  const openDirectory = async () => {
    state.directory.loading = true;
    draw();
    await ensureDirectoryData(state.directory);
    draw();
  };
  host.addEventListener("click", async (event) => {
    const view = event.target.closest("[data-view]");
    const region = event.target.closest("[data-region]");
    const stage = event.target.closest("[data-stage]");
    const metro = event.target.closest("[data-metro]");
    const clear = event.target.closest("[data-clear-metro]");
    const scope = event.target.closest("[data-dir-scope]");
    const flag = event.target.closest("[data-dir-flag]");
    const product = event.target.closest("[data-dir-product]");
    const order = event.target.closest("[data-dir-order]");
    const page = event.target.closest("[data-dir-page]");
    const property = event.target.closest("[data-property]");
    const closeDrawer = event.target.closest("[data-close-drawer]");
    if (view) {
      state.view = view.dataset.view;
      if (state.view !== "distress") state.metro = "";
      if (state.view !== "directory") state.directory.openId = "";
      if (state.view === "directory") { await openDirectory(); return; }
      draw();
      return;
    }
    if (region) { state.region = region.dataset.region; state.metro = ""; draw(); return; }
    if (stage) { state.stage = stage.dataset.stage; draw(); return; }
    if (clear) { state.metro = ""; draw(); return; }
    if (metro) {
      state.view = "distress";
      state.metro = state.metro === metro.dataset.metro ? "" : metro.dataset.metro;
      draw();
      return;
    }
    if (scope) {
      state.directory.scope = scope.dataset.dirScope;
      state.directory.page = 0;
      state.directory.openId = "";
      await openDirectory();
      return;
    }
    if (flag) { state.directory.flag = flag.dataset.dirFlag; state.directory.page = 0; draw(); return; }
    if (product) { state.directory.product = product.dataset.dirProduct; state.directory.page = 0; draw(); return; }
    if (order) { state.directory.dir = state.directory.dir === "desc" ? "asc" : "desc"; draw(); return; }
    if (page && !page.disabled) { state.directory.page = Number(page.dataset.dirPage); draw(); return; }
    if (closeDrawer) { state.directory.openId = ""; draw(); return; }
    if (property) {
      const id = property.dataset.property;
      state.directory.openId = id;
      draw();
      try {
        await loadPropertyRecord(state.directory, id);
      } catch (error) {
        state.directory.error = error instanceof Error ? error.message : "Could not load the property record.";
        state.directory.openId = "";
      }
      draw();
    }
  });
  host.addEventListener("input", (event) => {
    if (event.target.id !== "dm-dir-search") return;
    state.directory.query = event.target.value;
    state.directory.page = 0;
    draw();
  });
  host.addEventListener("change", (event) => {
    if (event.target.id === "dm-dir-state") {
      state.directory.state = event.target.value;
      state.directory.page = 0;
      draw();
    }
    if (event.target.id === "dm-dir-sort") {
      state.directory.sort = event.target.value;
      state.directory.page = 0;
      draw();
    }
  });
  host.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && state.directory.openId) {
      state.directory.openId = "";
      draw();
      return;
    }
    if (event.key !== "Enter" && event.key !== " ") return;
    const metro = event.target.closest("[data-metro]");
    if (!metro || metro.tagName === "BUTTON") return;
    event.preventDefault();
    metro.dispatchEvent(new MouseEvent("click", { bubbles: true }));
  });
  draw();
}

const standalone = document.querySelector("#distress-root");
if (standalone) mountDistressMonitor(standalone, { standalone: true });
