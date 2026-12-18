/* Isolated visual prototype. All records are fictional; no API or storage access. */
"use strict";
const paths = {
  bids:'<path d="M4 3h16v18H4zM8 7h8M8 12h8M8 17h5"/>',
  workbook:'<path d="M3 4h18v16H3zM3 9h18M9 9v11M15 9v11"/>',
  shop:'<path d="M3 21V9l6-4v4l6-4v4h2V3h3l1 18zM6 15h3m3 0h3"/>',
  timecards:'<circle cx="12" cy="12" r="9"/><path d="M12 6v6l4 2"/>',
  billing:'<path d="M4 3h16v18H4zM8 7h8M8 12h8M8 17h5"/>',
  budget:'<path d="M3 4h18v16H3zM3 9h18M9 9v11M3 14h18"/>',
  service:'<path d="M3 19l9-9a6 6 0 0 1 7-7l-4 4 3 3 4-4a6 6 0 0 1-7 7l-9 9z"/>',
  pipeline:'<path d="M3 4h18l-7 9v5l-4 2v-7z"/>',
  manpower:'<circle cx="11" cy="7" r="4"/><path d="M3 21v-2a8 6 0 0 1 16 0v2M19 4v6m-3-3h6"/>',
  analytics:'<path d="M4 4v16h16M8 16v-4m5 4V7m5 9v-6"/>',
  menu: '<path d="M4 6h16M4 12h16M4 18h16"/>',
  close: '<path d="m6 6 12 12M6 18 18 6"/>',
  up: '<path d="M12 20V4m-6 6 6-6 6 6"/>',
  wip: '<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M3 10h18M10 10v10M3 15h18"/>',
  overview:
    '<rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/>',
  projects:
    '<rect x="3" y="7" width="18" height="14" rx="2"/><path d="M8 7V4a1 1 0 0 1 1-1h6a1 1 0 0 1 1 1v3M3 12h18M10 12v3h4v-3"/>',
  cash: '<rect x="2" y="5" width="20" height="14" rx="2"/><path d="M2 9h20M6 15h3M16 15h2"/>',
  receivables:
    '<path d="M6 3h12v18l-3-2-3 2-3-2-3 2V3Z"/><path d="M9 7h6M9 11h6M9 15h3"/>',
  forecast: '<path d="M4 20V4M4 20h17M8 15l4-5 4 2 5-7M17 5h4v4"/>',
  arrow: '<path d="M5 12h14m-5-5 5 5-5 5"/>',
  search: '<circle cx="10.5" cy="10.5" r="6.5"/><path d="m16 16 5 5"/>',
  calendar:
    '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M7 3v4M17 3v4M3 11h18M7 15h3"/>',
  alert: '<path d="m12 3 10 18H2L12 3Z"/><path d="M12 9v5M12 17h.01"/>',
  clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
  check: '<path d="m5 12 4 4L19 6"/>',
  source:
    '<ellipse cx="12" cy="5" rx="8" ry="3"/><path d="M4 5v14c0 4 16 4 16 0V5M4 12c0 4 16 4 16 0"/>',
  download: '<path d="M12 3v12m-5-5 5 5 5-5M4 16v5h16v-5"/>',
  spark:
    '<path d="m12 3 2.5 6.5L21 12l-6.5 2.5L12 21l-2.5-6.5L3 12l6.5-2.5L12 3Z"/>',
};
const icon = (name) =>
  `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${paths[name] || paths.overview}</svg>`;
const esc = (value) =>
  String(value).replace(
    /[&<>"']/g,
    (c) =>
      ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[
        c
      ],
  );
const money = (value) =>
  new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 0,
  }).format(value);
const compact = (value) =>
  value >= 1e6
    ? "$" + (value / 1e6).toFixed(2) + "M"
    : "$" + (value / 1000).toFixed(value % 1000 ? 1 : 0) + "K";
const pages = crPages;
const state = {
  page: "overview",
  period: "October",
  range: 6,
  chart: "revenue",
  filter: "active",
  query: "",
};
const revenue = [0.84, 0.91, 0.94, 1.02, 0.97, 1.06, 1.11, 1.08, 1.17, 1.28];
const costs = [0.66, 0.69, 0.71, 0.76, 0.71, 0.78, 0.81, 0.79, 0.84, 0.904];
const receipts = [0.76, 0.84, 0.8, 0.96, 0.91, 1.01, 0.99, 1.03, 1.06, 1.09];
const payments = [0.67, 0.72, 0.69, 0.77, 0.73, 0.82, 0.75, 0.78, 0.81, 0.83];
const months = [
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "May",
  "Jun",
  "Jul",
  "Aug",
  "Sep",
  "Oct",
];
const projects = [
  {
    id: "p1",
    name: "Westhaven Medical Center",
    type: "Building automation",
    initial: "WM",
    pm: "Jordan Lee",
    contract: 1240000,
    progress: 72,
    margin: 31.2,
    status: "On track",
    cost: 614000,
  },
  {
    id: "p2",
    name: "Riverside School District",
    type: "Controls modernization",
    initial: "RS",
    pm: "Morgan Ellis",
    contract: 865000,
    progress: 48,
    margin: 19.8,
    status: "Review margin",
    cost: 362000,
  },
  {
    id: "p3",
    name: "Oakridge Business Park",
    type: "HVAC controls",
    initial: "OB",
    pm: "Sam Carter",
    contract: 780000,
    progress: 61,
    margin: 28.6,
    status: "On track",
    cost: 340000,
  },
  {
    id: "p4",
    name: "Northline Distribution",
    type: "System integration",
    initial: "ND",
    pm: "Jordan Lee",
    contract: 690000,
    progress: 34,
    margin: 30.4,
    status: "On track",
    cost: 163000,
  },
  {
    id: "p5",
    name: "Cedar Point Library",
    type: "Energy management",
    initial: "CP",
    pm: "Morgan Ellis",
    contract: 795000,
    progress: 18,
    margin: 27.1,
    status: "On track",
    cost: 104000,
  },
  {
    id: "p6",
    name: "Summit Community Center",
    type: "Controls upgrade",
    initial: "SC",
    pm: "Sam Carter",
    contract: 420000,
    progress: 100,
    margin: 29.2,
    status: "Complete",
    cost: 297360,
  },
];
const invoices = [
  {
    id: "i1",
    number: "INV-26081",
    name: "Westhaven Medical Center",
    amount: 54000,
    due: "Sep 18",
    days: 19,
  },
  {
    id: "i2",
    number: "INV-26086",
    name: "Riverside School District",
    amount: 62200,
    due: "Sep 25",
    days: 12,
  },
  {
    id: "i3",
    number: "INV-26091",
    name: "Oakridge Business Park",
    amount: 32000,
    due: "Sep 30",
    days: 7,
  },
  {
    id: "i4",
    number: "INV-26104",
    name: "Westhaven Medical Center",
    amount: 214500,
    due: "Oct 15",
    days: 0,
  },
  {
    id: "i5",
    number: "INV-26108",
    name: "Northline Distribution",
    amount: 182400,
    due: "Oct 18",
    days: 0,
  },
  {
    id: "i6",
    number: "INV-26112",
    name: "Cedar Point Library",
    amount: 118300,
    due: "Oct 21",
    days: 0,
  },
  {
    id: "i7",
    number: "INV-26116",
    name: "Oakridge Business Park",
    amount: 96200,
    due: "Oct 25",
    days: 0,
  },
  {
    id: "i8",
    number: "INV-26118",
    name: "Summit Community Center",
    amount: 83000,
    due: "Oct 28",
    days: 0,
  },
];
window.brainOSAnalyticsRecords=()=>projects.map(job=>({
  name:job.name,contract:job.contract,cost:job.cost,progress:job.progress,margin:job.margin,status:job.status,pm:job.pm
}));
window.brainChatData = () => ({projects,invoices});
const contour = `<svg class="contour" viewBox="0 0 240 240" aria-hidden="true">${Array.from({ length: 10 }, (_, i) => `<ellipse cx="120" cy="120" rx="${30 + i * 11}" ry="${55 + i * 12}" transform="rotate(-33 120 120)"/>`).join("")}</svg>`;
const spark = (n = 0, amber = false) =>
  `<svg class="sparkline ${amber ? "amber" : ""}" viewBox="0 0 80 28" aria-hidden="true"><path d="${["M2 24 10 20 18 22 26 16 34 18 42 11 50 14 58 6 66 8 78 2", "M2 23 10 21 18 14 26 19 34 13 42 16 50 10 58 11 66 7 78 5", "M2 5 10 9 18 7 26 15 34 12 42 18 50 14 58 20 66 18 78 23", "M2 24 10 24 18 21 26 23 34 17 42 18 50 12 58 13 66 7 78 4"][n % 4]}"/></svg>`;
function metric(label, value, change, n, action, amber = false) {
  return `<button class="metric reveal" data-detail="${action}"><span class="metric-top">${label}${icon("arrow")}</span><span class="metric-value">${value}</span><span class="metric-bottom"><span class="metric-change">${change}</span>${spark(n, amber)}</span></button>`;
}
function reportingPeriod() {
  if(state.page==="budget")return months[crPlan.month]+" 2026 close";
  if(["billing","service","pipeline","manpower"].includes(state.page))return "October 2026 · Planning cycle";
  if(state.page === "forecast") return "Revenue forecast · Oct 2026 – Jan 2027";
  if(state.page === "receivables") return "Invoice aging as of October 7, 2026";
  if(state.page === "projects" || state.page === "wip") return "October 2026 · Projected month-end positions";
  const cash=state.page === "cash" || state.chart === "cash";
  const {start,a}=chartSeries(cash?"cash":"revenue");
  const cutoff=state.period === "October" ? "Sep close + Oct forecast" : "Through Sep 30";
  return months[start]+" – "+months[start+a.length-1]+" 2026 · "+cutoff;
}
function heading(
  title,
  subtitle,
  action = "sources",
  actionLabel = "View sources",
) {
  return `<div class="page-heading"><div><p class="eyebrow">${state.page === "overview" ? "WEDNESDAY, OCTOBER 7, 2026" : "YOUR COMPANY / " + pages.find((p) => p[0] === state.page)[1].toUpperCase()}</p><h1>${title}</h1><p class="subtitle">${subtitle}</p></div><div class="heading-actions">${state.page === "overview" || state.page === "cash" ? `<select class="period-select" id="period" aria-label="Reporting period"><option ${state.period === "October" ? "selected" : ""}>October 2026</option><option ${state.period === "September" ? "selected" : ""}>September 2026</option></select>` : ""}<button class="button" data-action="${action}">${icon(action === "sources" ? "source" : "calendar")}${actionLabel}</button></div></div><div class="status-line"><button class="preview-tag" data-action="about">Demo · sample data</button><span class="source-status">${iconSmall()} ${reportingPeriod()}</span></div>`;
}
function iconSmall() {
  return '<i class="tiny-dot"></i>';
}
// One coordinate system keeps both charts, hit targets and labels aligned.
function chartSeries(mode) {
  const end = state.period === "September" ? 9 : 10,
    start = Math.max(0, end - state.range);
  return {
    start,
    a: (mode === "cash" ? receipts : revenue).slice(start, end),
    b: (mode === "cash" ? payments : costs).slice(start, end),
  };
}
function chartPlot(mode, kind = "line") {
  const { start, a, b } = chartSeries(mode),
    baseline = 232;
  const y = (v) => baseline - (v / 1.5) * 216;
  const x = (i) =>
    kind === "line"
      ? 24 + (i * 752) / (a.length - 1)
      : 24 + ((i + 0.5) * 752) / a.length;
  const curve = (values) =>
    values
      .map((v, i) =>
        i
          ? `C ${(x(i - 1) + x(i)) / 2} ${y(values[i - 1])}, ${(x(i - 1) + x(i)) / 2} ${y(v)}, ${x(i)} ${y(v)}`
          : `M ${x(0)} ${y(v)}`,
      )
      .join(" ");
  const drawing =
    kind === "line"
      ? `<defs><linearGradient id="area-fill" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="var(--chart)" stop-opacity=".24"/><stop offset="100%" stop-color="var(--chart)" stop-opacity=".015"/></linearGradient></defs><path d="${curve(a)} L${x(a.length - 1)} ${baseline} L${x(0)} ${baseline} Z" fill="url(#area-fill)"/><path class="comparison-line" d="${curve(b)}"/><path class="primary-line" d="${curve(a)}"/><circle class="endpoint" cx="${x(a.length - 1)}" cy="${y(a[a.length - 1])}" r="4"/>`
      : a
          .map(
            (v, i) =>
              `<rect class="bar-primary" x="${x(i) - 24}" y="${y(v)}" width="20" height="${baseline - y(v)}" rx="3"/><rect class="bar-comparison" x="${x(i) + 4}" y="${y(b[i])}" width="20" height="${baseline - y(b[i])}" rx="3"/>`,
          )
          .join("");
  return `<div class="line-chart" role="group" aria-label="${mode === "cash" ? "Receipts and payments" : "Revenue and job costs"} by month"><div class="line-plot" data-dense="${a.length > 6}" data-count="${a.length}"><svg class="revenue-svg" viewBox="0 0 800 256" preserveAspectRatio="none" aria-hidden="true">${[0, 0.5, 1, 1.5].map((v) => `<path class="grid-line" data-tick="${v}" d="M0 ${y(v)} H800"/>`).join("")}${drawing}</svg>${a.map((v, i) => `<button class="line-hit" style="left:${x(i) / 8}%" data-chart-month="${i + start}" data-mode="${mode}" aria-label="${months[start + i]}: ${mode === "cash" ? "receipts" : "revenue"} ${money(v * 1e6)}, ${mode === "cash" ? "payments" : "job costs"} ${money(b[i] * 1e6)}"><span>${months[start + i]}<strong>${compact(v * 1e6)}</strong></span>${kind === "line" ? `<i style="top:${(y(v) / 256) * 100}%"></i>` : ""}</button>`).join("")}<div class="line-months">${a.map((_, i) => `<span style="left:${x(i) / 8}%">${months[start + i]}</span>`).join("")}</div></div><div class="line-axis">${[
    [1.5, "$1.5M"],
    [1, "$1M"],
    [0.5, "$500K"],
    [0, "$0"],
  ]
    .map(
      ([value, label]) =>
        `<span data-tick="${value}" style="top:${(y(value) / 256) * 100}%">${label}</span>`,
    )
    .join("")}</div></div>`;
}
function rangeControls(kind = "range-pills") {
  return `<div class="${kind}" role="group" aria-label="Chart time range">${[
    [3, "3M"],
    [6, "6M"],
    [10, "YTD"],
  ]
    .map(
      ([n, label]) =>
        `<button data-range="${n}" class="${state.range === n ? "selected" : ""}" aria-pressed="${state.range === n}" aria-label="${n === 10 ? "Year to date" : n + " months"}">${label}</button>`,
    )
    .join("")}</div>`;
}
function chartCard(mode = "revenue") {
  const { a } = chartSeries(mode),
    sum = a.reduce((n, v) => n + v, 0) * 1e6;
  return `<section class="card bar-chart reveal"><div class="card-head"><div><h2>${mode === "cash" ? "Cash coming in & going out" : "Revenue & job costs"}</h2><p class="subtitle">${state.period === "October" ? "October includes projected receipts and payments." : "Closed periods through September 30, 2026."}</p></div>${rangeControls("segment")}</div><div class="chart-summary"><div class="chart-number">${compact(sum)}<span>${mode === "cash" ? "received" : "revenue"} in this period</span></div><div class="chart-legend"><span><i class="legend-dot"></i>${mode === "cash" ? "Receipts" : "Revenue"}</span><span><i class="legend-dot pale"></i>${mode === "cash" ? "Payments" : "Job costs"}</span></div></div>${chartPlot(mode, "bars")}<div class="card-foot"><span>Illustrative cash transactions · USD</span><button data-action="sources">See what’s included ↗</button></div></section>`;
}
function attention() {
  return `<section class="card attention reveal"><div class="card-head"><h2>Worth your attention</h2><span class="count-badge">3 items</span></div><div class="attention-list"><button class="attention-item" data-detail="overdue"><span class="attention-symbol">${icon("clock")}</span><span class="attention-copy"><strong>A few invoices need a nudge</strong><small>$148.2K across 3 overdue invoices.</small></span><span class="arrow">›</span></button><button class="attention-item" data-detail="p2"><span class="attention-symbol blue">${icon("projects")}</span><span class="attention-copy"><strong>Check in on Riverside</strong><small>Projected margin is below the 25% plan.</small></span><span class="arrow">›</span></button><button class="attention-item" data-detail="forecast-review"><span class="attention-symbol green">${icon("calendar")}</span><span class="attention-copy"><strong>Your forecast is ready to review</strong><small>October’s draft brings 4 months into view.</small></span><span class="arrow">›</span></button></div><div class="attention-bottom">A short list. A clear place to start.</div></section>`;
}
function projectsTable(list, full = false) {
  return `<div class="table-wrap"><table class="record-table project-table ${full ? "wide-table" : ""}" aria-label="Illustrative project performance"><thead><tr><th>Project</th>${full ? '<th>Project manager</th><th class="numeric">Contract</th>' : ""}<th>Progress</th><th class="numeric">Proj. margin</th><th>Status</th></tr></thead><tbody>${list.map((p) => `<tr><td><button class="project-link" data-detail="${p.id}"><span class="project-initial">${p.initial}</span><span class="project-copy">${p.name}<span class="cell-sub">${p.type}</span></span></button></td>${full ? `<td data-label="Project manager">${p.pm}</td><td class="numeric" data-label="Contract">${compact(p.contract)}</td>` : ""}<td data-label="Progress"><span class="progress"><span class="progress-track"><i style="--progress:${p.progress}%"></i></span>${p.progress}%</span></td><td data-label="Projected margin" class="numeric ${p.margin < 25 ? "caution" : "positive"}">${p.margin.toFixed(1)}%</td><td data-label="Status"><span class="badge ${p.margin < 25 ? "amber" : p.status === "Complete" ? "gray" : ""}">${p.status}</span></td></tr>`).join("") || '<tr><td colspan="6" class="empty"><strong>No projects found</strong>Try a project name or choose a different filter.</td></tr>'}</tbody></table></div>`;
}
function lineChart(mode = "revenue") {
  const { a } = chartSeries(mode),
    current = a.at(-1),
    previous = a.at(-2),
    change = ((current / previous - 1) * 100).toFixed(1);
  return `<section class="card hero-chart reveal"><div class="origin-card-head"><h2>${mode === "cash" ? "CASH FLOW" : "REVENUE & JOB COSTS"}</h2><button class="ai-button" data-action="advisor" aria-label="BrainOS Chat about ${mode}">${icon("spark")}</button></div><div class="hero-chart-summary"><div><div class="hero-number">${compact(current * 1e6)}</div><div class="hero-change">+${change}% <span>vs. ${months[state.period === "October" ? 8 : 7]} · ${state.period === "October" ? "Oct forecast" : "Sep close"}</span></div></div><div class="chart-legend"><span><i class="legend-dot"></i>${mode === "cash" ? "Receipts" : "Revenue"}</span><span><i class="legend-dot pale"></i>${mode === "cash" ? "Payments" : "Job costs"}</span></div></div>${chartPlot(mode)}${rangeControls()}<div class="hero-source"><span>Illustrative ${mode === "cash" ? "cash transactions" : "project financials"} · USD</span><button data-action="sources">Explore the source ${icon("arrow")}</button></div></section>`;
}
function overview() {
  const sep = state.period === "September";
  return (
    heading("Good morning, Jordan.", "A little clarity for the day ahead.") +
    `<div class="overview-tabs" role="group" aria-label="Overview focus"><button data-chart="revenue" class="${state.chart === "revenue" ? "selected" : ""}" aria-pressed="${state.chart === "revenue"}">Overview</button><button data-chart="cash" class="${state.chart === "cash" ? "selected" : ""}" aria-pressed="${state.chart === "cash"}">Cash perspective</button></div><div class="origin-overview-grid">${lineChart(state.chart)}<div class="overview-aside"><a class="editorial-card" href="#forecast"><span class="eyebrow">YOUR NEXT CHAPTER</span><h2>See the months ahead.<br><em>Shape what comes next.</em></h2><span class="editorial-link">Explore your forecast <span>↗</span></span></a><button class="recap-card" data-action="advisor"><span class="eyebrow">YOUR COMPANY RECAP <span class="ai-star">✦</span></span><h2>The bigger picture,<br>in a few words.</h2><p>Three things worth a closer look today.</p><span class="recap-bottom">A conversation with BrainOS <span>↗</span></span></button></div></div><section class="company-snapshot"><div class="section-heading"><h2>YOUR COMPANY AT A GLANCE</h2><span>Balances as of Oct 7, 2026</span></div><div class="metrics">${metric("Projected gross margin", sep ? "28.2%" : "29.4%", sep ? "September 2026 estimate" : "<b>↗ 1.2 pts</b> vs. September", 1, "margin")}${metric("Open receivables", "$842.6K", '<b class="amber">$148.2K</b> past due', 2, "overdue", true)}${metric("Booked backlog", "$6.42M", "<b>5.0 months</b> at current pace", 3, "backlog")}${metric("Active projects", "5", "<b>4 on track</b> · 1 to review", 0, "project-summary")}</div></section><div class="lower-grid"><section class="card reveal"><div class="card-head"><div><h2>Projects at a glance</h2><p class="subtitle">The work behind the numbers.</p></div><a class="text-link" href="#projects">All projects ${icon("arrow")}</a></div>${projectsTable(projects.slice(0, 4))}</section>${attention()}</div>`
  );
}
function projectsView() {
  const active = projects.filter((p) => p.status !== "Complete");
  return (
    heading(
      'Good work. <span class="serif">In view.</span>',
      "A shared picture of your projects, progress, and performance.",
    ) +
    `<div class="metrics">${metric("Active projects", "5", "<b>4 on track</b> · 1 to review", 0, "project-summary")}${metric("Active contract value", compact(active.reduce((s, p) => s + p.contract, 0)), "Across your active project book", 3, "project-summary")}${metric("Average projected margin", "27.4%", "<b>25.0%</b> illustrative target", 1, "project-margin")}${metric("Needs a closer look", "1 project", "Riverside School District", 2, "p2", true)}</div><section class="card reveal"><div class="view-toolbar"><div class="tab-list" role="group" aria-label="Filter projects"><button data-filter="active" class="${state.filter === "active" ? "selected" : ""}" aria-pressed="${state.filter === "active"}">Active <span class="muted">5</span></button><button data-filter="all" class="${state.filter === "all" ? "selected" : ""}" aria-pressed="${state.filter === "all"}">All projects <span class="muted">6</span></button><button data-filter="review" class="${state.filter === "review" ? "selected" : ""}" aria-pressed="${state.filter === "review"}">Needs review <span class="muted">1</span></button></div><input class="filter-input" id="project-filter" placeholder="Find a project…" aria-label="Filter project names" value="${esc(state.query)}"></div><div id="projects-table">${projectsTable(filteredProjects(), true)}</div><div class="card-foot"><span>Illustrative project portfolio</span><button data-action="sources">About these figures ↗</button></div></section>`
  );
}
function filteredProjects() {
  return projects.filter(
    (p) =>
      (state.filter === "all" ||
        (state.filter === "active" && p.status !== "Complete") ||
        (state.filter === "review" && p.margin < 25)) &&
      p.name.toLowerCase().includes(state.query.toLowerCase()),
  );
}
function cashView() {
  const sep = state.period === "September";
  return (
    heading(
      'Room to move. <span class="serif">Clarity to plan.</span>',
      "See what came in, what went out, and what lies ahead.",
    ) +
    `<div class="metrics">${metric("Customer receipts", sep ? "$1.06M" : "$1.09M", "<b>Illustrative</b> monthly receipts", 0, "receipts")}${metric("Cash disbursements", sep ? "$810K" : "$830K", "Vendor payments and operating costs", 1, "payments")}${metric("Net movement", sep ? "+$250K" : "+$260K", "Receipts less disbursements", 3, "movement")}${metric("Forecast closing cash", "$680K", "<b>Scenario</b> · not a bank balance", 1, "closing")}</div><div class="view-grid">${chartCard("cash")}<section class="card"><div class="card-head"><div><h2>The month ahead</h2><p class="subtitle">October · illustrative cash bridge</p></div>${icon("cash")}</div><div class="horizon-list"><div class="horizon-row"><span>Opening cash assumption</span><strong>$420,000</strong></div><div class="horizon-row"><span>Expected receipts</span><strong>+$1,090,000</strong></div><div class="horizon-row"><span>Expected disbursements</span><strong>−$830,000</strong></div><div class="horizon-row"><span>Forecast closing cash</span><strong class="positive">$680,000</strong></div></div><div class="coverage-note"><b>A forecast, with its assumptions visible.</b><br>This example includes operating costs. Actual source coverage must be confirmed before this view is connected to Canyon Ridge data.</div></section></div><section class="card"><div class="card-head"><div><h2>Expected receipts</h2><p class="subtitle">A little visibility into the next few weeks.</p></div><a class="text-link" href="#receivables">See receivables ${icon("arrow")}</a></div>${invoiceTable(invoices.filter((i) => !i.days).slice(0, 4))}</section>`
  );
}
function invoiceTable(list) {
  return `<div class="table-wrap"><table class="record-table wide-table" aria-label="Illustrative invoices"><thead><tr><th>Customer</th><th>Invoice</th><th>Due date</th><th class="numeric">Open balance</th><th>Status</th></tr></thead><tbody>${list.map((i) => `<tr><td><button class="project-link" data-detail="${i.id}">${i.name}</button></td><td data-label="Invoice" class="muted">${i.number}</td><td data-label="Due date" class="muted">${i.due}, 2026</td><td data-label="Open balance" class="numeric">${money(i.amount)}</td><td data-label="Status"><span class="badge ${i.days ? "amber" : "gray"}">${i.days ? i.days + " days overdue" : "Upcoming"}</span></td></tr>`).join("")}</tbody></table></div>`;
}
function receivablesView() {
  const overdue = state.filter === "review";
  return (
    heading(
      'Keep the good work <span class="serif">moving.</span>',
      "A thoughtful view of what’s owed and who needs a follow-up.",
    ) +
    `<div class="view-grid"><section class="card"><div class="card-head"><div><h2>Your receivables, at a glance</h2><p class="subtitle">Illustrative invoice balances · October 7</p></div>${icon("receivables")}</div><div class="card-summary"><div><small>Total outstanding</small><strong>$842,600</strong></div><div><small>Past due</small><strong class="caution">$148,200</strong></div><div><small>Overdue invoices</small><strong>3</strong></div></div><div class="aging-chart" role="img" aria-label="Current $694,400; 1 to 30 days overdue $148,200; 31 to 60 and 61 plus days $0"><div class="aging-column"><strong>$694.4K</strong><div class="aging-fill" style="--h:120px"></div><span>Current</span></div><div class="aging-column overdue"><strong>$148.2K</strong><div class="aging-fill" style="--h:25.6px"></div><span>1–30 days</span></div><div class="aging-column"><strong>$0</strong><div class="aging-fill" style="--h:0px"></div><span>31–60 days</span></div><div class="aging-column"><strong>$0</strong><div class="aging-fill" style="--h:0px"></div><span>61+ days</span></div></div></section><section class="forecast-card"><p class="eyebrow">A GOOD NEXT STEP</p><h2>Start with a<br>conversation.</h2><p>Three invoices are past due. Open each one for context before choosing your next step.</p><button class="button" data-action="overdue-filter">Review overdue invoices ${icon("arrow")}</button>${contour}</section></div><section class="card"><div class="view-toolbar"><h2>${overdue ? "Overdue invoices" : "Open invoices"}</h2><div class="tab-list" role="group" aria-label="Filter invoices"><button data-invoices="all" class="${!overdue ? "selected" : ""}" aria-pressed="${!overdue}">All open · 8</button><button data-invoices="review" class="${overdue ? "selected" : ""}" aria-pressed="${overdue}">Overdue · 3</button></div></div>${invoiceTable(overdue ? invoices.filter((i) => i.days) : invoices)}<div class="card-foot"><span>Balances shown in USD · fictional customers</span><button data-action="sources">View source coverage ↗</button></div></section>`
  );
}
function forecastView() {
  const periods = [
    ["Oct", 0.98, 0.21, 0.09],
    ["Nov", 1, 0.22, 0.12],
    ["Dec", 1.06, 0.23, 0.17],
    ["Jan", 0.97, 0.24, 0.18],
  ];
  return (
    heading(
      'The next chapter, <span class="serif">in focus.</span>',
      "Connect today’s work with the months ahead.",
      "forecast-review",
      "Review draft",
    ) +
    `<div class="forecast-months reveal">${periods.map((p, i) => `<section class="forecast-month"><span>${p[0]} ${i === 3 ? "2027" : "2026"}${i === 0 ? " · forecast" : ""}</span><h3>${compact((p[1] + p[2] + p[3]) * 1e6)}</h3><div class="forecast-parts" aria-hidden="true"><i style="width:${(p[1] / (p[1] + p[2] + p[3])) * 100}%"></i><i style="width:${(p[2] / (p[1] + p[2] + p[3])) * 100}%"></i><i style="width:${(p[3] / (p[1] + p[2] + p[3])) * 100}%"></i></div><small>Illustrative revenue forecast</small></section>`).join("")}</div><div class="view-grid"><section class="card"><div class="card-head"><div><h2>A forecast you can follow</h2><p class="subtitle">Every month, broken into its building blocks.</p></div><span class="badge amber">Draft</span></div><div class="table-wrap"><table class="forecast-table"><caption class="sr-only">Illustrative revenue forecast by month</caption><thead><tr><th>Revenue source</th>${periods.map((p) => `<th class="numeric">${p[0]}</th>`).join("")}</tr></thead><tbody>${["Booked projects", "Service agreements", "Weighted pipeline"].map((label, i) => `<tr><td>${label}</td>${periods.map((p) => `<td class="numeric">${compact(p[i + 1] * 1e6)}</td>`).join("")}</tr>`).join("")}<tr><td>Total forecast</td>${periods.map((p) => `<td class="numeric"><strong>${compact((p[1] + p[2] + p[3]) * 1e6)}</strong></td>`).join("")}</tr></tbody></table></div><div class="forecast-strip">${icon("source")}Assumptions and source coverage stay with the forecast.</div></section><section class="card"><div class="card-head"><div><h2>October forecast</h2><p class="subtitle">A place for a shared point of view.</p></div>${icon("calendar")}</div><div class="horizon-list"><div class="horizon-row"><span>Four-month revenue</span><strong>$5.47M</strong></div><div class="horizon-row"><span>Booked project revenue</span><strong>$4.01M</strong></div><div class="horizon-row"><span>Service agreement revenue</span><strong>$900K</strong></div><div class="horizon-row"><span>Weighted pipeline</span><strong>$560K</strong></div></div><div class="coverage-note"><b>For discussion, before approval.</b><br>This is an illustrative draft. Publishing and version history will use the existing forecast workflow when connected.</div></section></div><section class="forecast-card forecast-note"><p class="eyebrow">PERSPECTIVE, NOT JUST PROJECTIONS</p><h2>Make the assumptions part of the conversation.</h2><p>Booked work, recurring service, and potential wins have different levels of certainty. Keeping them visible helps everyone understand the plan.</p>${contour}</section>`
  );
}
// Fictional cumulative billings for active jobs at the October close.
const billedByProject = {p1: 850000, p2: 440000, p3: 461000, p4: 235000, p5: 135000};
function wipView() {
  return heading(state.page==="wip"?"WIP Schedule":"WIP Report","Review cost to complete, earned revenue and billing positions across 120 fictional contracts.") + '<div id="job-schedule"></div>';
}
function render() {
  drawModules();
  document.title = "Canyon Ridge · " + pages.find((p) => p[0] === state.page)[1];
  document.querySelector("#main").innerHTML = ({
    overview,
    projects: projectsView,
    wip: wipView, 'wip-report':wipView,
    cash: ()=>cashView()+crRegister(),
    workbook: crWorkbook, bids: crBidDesk, shop: crShop, timecards: crTimesheets,
    service: crRegister, pipeline: crRegister, budget: crRegister, manpower: crRegister, billing: crRegister,
    receivables: receivablesView,
    forecast: ()=>forecastView()+crRegister(),
    analytics: () => '<div data-demo-analytics-host></div>',
  }[state.page]||crModuleView)();
  if(state.page.startsWith("wip"))mountSchedule(document.querySelector("#job-schedule"),projects,billedByProject,state.page==="wip-report"?"projects":"schedule");
  window.renderInlineDemoAnalytics?.();
  refineScrollRegions();
}
function refineScrollRegions() {
  document.querySelectorAll(".table-wrap").forEach((el) => {
    const scrollable = el.scrollWidth > el.clientWidth + 1;
    if (scrollable) {
      el.tabIndex = 0;
      el.setAttribute("role", "region");
      el.setAttribute(
        "aria-label",
        el.querySelector("table")?.getAttribute("aria-label") ||
          "Forecast comparison table",
      );
    } else {
      el.removeAttribute("tabindex");
      el.removeAttribute("role");
      el.removeAttribute("aria-label");
    }
  });
}
window.addEventListener("resize", () => {
  refineScrollRegions();
  setNavigation(document.body.classList.contains("nav-open"), false);
});

const rows = (items) =>
  `<div class="detail-list">${items.map(([label, value]) => `<div class="detail-row"><span>${label}</span><strong>${value}</strong></div>`).join("")}</div>`;
const detailHeader = (title, description, ic = "source") =>
  `<div class="detail-icon">${icon(ic)}</div><span class="preview-tag">Illustrative preview</span><h2 id="detail-title">${title}</h2><p class="lead">${description}</p>`;
function openDetail(key) {
  setNavigation(false, false);
  const project = projects.find((p) => p.id === key),
    invoice = invoices.find((i) => i.id === key);
  let html = "";
  if (project) {
    html = crProject(project);
  } else if (invoice) {
    html =
      detailHeader(invoice.name, invoice.number, "receivables") +
      `<div class="detail-value">${money(invoice.amount)}</div><p class="detail-label">Open balance · sample invoice</p>` +
      rows([
        ["Invoice", invoice.number],
        ["Aging date", "October 7, 2026"],
        ["Due date", invoice.due + ", 2026"],
        ["Status", invoice.days ? invoice.days + " days overdue" : "Upcoming"],
        ["Intended source", "QuickBooks invoice"],
      ]) +
      `<div class="detail-note">Draft follow-up · Hi team, can you confirm payment timing for ${invoice.number} for ${money(invoice.amount)}, due ${invoice.due}? Please flag any outstanding documentation.</div>${crAction("invoice"+invoice.id,"Queue sample follow-up","Queued locally")}<button class="button" data-detail="${projects.find(p=>p.name===invoice.name).id}">Open job book →</button>`;
  } else if (key === "sources") {
    html =
      detailHeader(
        "Know what’s behind a number.",
        "Source context should be close at hand, without taking over the page.",
      ) +
      rows([
        ["QuickBooks", "Accounting & receivables"],
        ["ServiceTitan", "Service operations"],
        ["BrainOS", "Projects & forecasts"],
        ["Preview connection", "No live sources connected"],
      ]) +
      `<div class="detail-note">All numbers and customers in this preview are fictional. The connected product should show the last successful import, what is included, and any missing inputs beside each figure.</div>`;
  } else if (key === "about") {
    html =
      detailHeader(
        "A clearer view for Canyon Ridge.",
        "A visual direction for Jordan’s daily financial and operational workspace.",
        "spark",
      ) +
      rows([
        ["Design direction", "Origin-inspired calm & clarity"],
        [
          "Working views",
          "Job books, billing, service, bids, finance & staffing",
        ],
        ["Data", "Fictional, in memory only"],
        ["Production changes", "None"],
      ]) +
      `<div class="detail-note">Planning edits and sample approvals last until you reload this page. No financial records are modified or messages sent.</div>`;
  } else if (key === "profile") {
    html =
      detailHeader(
        "Jordan’s workspace",
        "A sample leadership view, designed around financial clarity.",
        "overview",
      ) +
      rows([
        ["Preview profile", "Jordan Lee"],
        ["View", "Company overview"],
        ["Authentication", "Not connected"],
      ]) +
      `<div class="detail-note">The existing sign-in and permissions will remain authoritative when the design is integrated. This sample profile grants no access to Canyon Ridge data.</div>`;
  } else if (key === "overdue") {
    html =
      detailHeader(
        "A good place to start.",
        "Three illustrative invoices are overdue.",
        "clock",
      ) +
      `<div class="detail-value">$148,200</div><p class="detail-label">Total past due</p>` +
      rows(
        invoices.filter((i) => i.days).map((i) => [i.name, money(i.amount)]),
      ) +
      `<div class="detail-note">See the invoice and collection history before following up. Nothing is sent from this preview.</div><button class="button primary" data-go="receivables">Open receivables ${icon("arrow")}</button>`;
  } else if (key === "forecast-review") {
    html =
      detailHeader(
        "A shared view of what’s next.",
        "October’s four-month forecast · illustrative draft",
        "forecast",
      ) +
      `<div class="detail-value">$5.47M</div><p class="detail-label">Forecast revenue · October through January</p>` +
      rows([
        ["Booked project revenue", "$4.01M"],
        ["Service agreements", "$900K"],
        ["Weighted pipeline", "$560K"],
        ["Version status", "Illustrative draft"],
      ]) +
      `<div class="detail-note">The connected review will use existing forecast versions and permissions. This preview neither approves nor publishes a forecast.</div><button class="button primary" data-go="forecast">Explore the forecast ${icon("arrow")}</button>`;
  } else {
    const idx = state.period === "September" ? 8 : 9;
    const details = {
      revenue: [
        "Monthly revenue",
        compact(revenue[idx] * 1e6),
        "Illustrative project revenue for " + state.period,
        [
          [months[idx - 1]+" 2026", compact(revenue[idx - 1] * 1e6)],
          ["View", idx === 9 ? "Oct 2026 forecast" : "Sep 2026 close"],
          ["Intended evidence", "Project financial snapshot"],
        ],
      ],
      margin: [
        "Projected gross margin",
        state.period === "September" ? "28.2%" : "29.4%",
        "Expected margin at project completion",
        [
          ["Definition", "(Contract − expected cost) ÷ contract"],
          ["Actual or forecast", "Forecast"],
          ["Important distinction", "Not cash margin or net profit"],
        ],
      ],
      "project-margin": [
        "Average projected margin",
        "27.4%",
        "Simple average across the five illustrative active projects",
        [
          ["Scope", "Active project list"],
          ["Target", "25.0%"],
          ["Method", "Unweighted project average"],
        ],
      ],
      backlog: [
        "Work already won.",
        "$6.42M",
        "Illustrative contracted revenue remaining",
        [
          ["Coverage at current pace", "5.0 months"],
          ["Pipeline included", "No"],
          ["Service included", "Separate in forecast"],
        ],
      ],
      receipts: [
        "Customer receipts",
        compact(receipts[idx] * 1e6),
        "Illustrative monthly cash receipts",
        [
          ["Reporting month", state.period === "October" ? "Oct 2026 forecast" : "Sep 2026 close"],
          ["Intended evidence", "Customer payments"],
          ["Duplicate deposits", "Excluded"],
        ],
      ],
      payments: [
        "Cash disbursements",
        compact(payments[idx] * 1e6),
        "Illustrative vendor and operating payments",
        [
          ["Reporting month", state.period === "October" ? "Oct 2026 forecast" : "Sep 2026 close"],
          ["Operating costs", "Included in this example"],
          ["Card charges", "Not added to bill payments"],
        ],
      ],
      movement: [
        "Net cash movement",
        compact((receipts[idx] - payments[idx]) * 1e6),
        "Receipts less disbursements in this sample",
        [
          ["Receipts", compact(receipts[idx] * 1e6)],
          ["Disbursements", compact(payments[idx] * 1e6)],
          ["Bank balance", "Not represented by this figure"],
        ],
      ],
      closing: [
        "Looking ahead.",
        "$680K",
        "October’s illustrative forecast closing cash",
        [
          ["Opening assumption", "$420K"],
          ["Forecast receipts", "$1.09M"],
          ["Forecast disbursements", "$830K"],
          ["Status", "Scenario, not a bank balance"],
        ],
      ],
      "project-summary": [
        "Your project portfolio",
        "5 active",
        "A focused, illustrative project book",
        [
          ["Active contracts", "$4.37M"],
          ["Completed projects", "1"],
          ["Projects needing review", "1"],
        ],
      ],
    };
    const d = details[key] || details.revenue;
    html =
      detailHeader(
        d[0],
        d[2],
        state.page === "projects" ? "projects" : "source",
      ) +
      `<div class="detail-value">${d[1]}</div><p class="detail-label">Design sample · not a Canyon Ridge financial statement</p>` +
      rows(d[3]) +
      `<div class="detail-note">The connected version should use the approved financial definition and show its source coverage here. Missing source data will be shown as unavailable, never silently as zero.</div>`;
  }
  document.querySelector("#detail-body").innerHTML = html;
  const dialog = document.querySelector("#detail");
  if (!dialog.open) dialog.showModal();
  dialog.scrollTop=0;
}
function closeDialogs() {
  document.querySelectorAll("dialog[open]").forEach((d) => d.close());
}
function navigate(page) {
  closeDialogs();
  setNavigation(false, false);
  if (state.page === page) {
    render();
    document.querySelector("#main").focus({ preventScroll: true });
    window.scrollTo(0, 0);
  } else location.hash = page;
}
function openSearch() {
  setNavigation(false, false);
  const d = document.querySelector("#search");
  document.querySelector("#search-input").value = "";
  searchResults("");
  d.showModal();
  document.querySelector("#search-input").focus();
}
function searchResults(query) {
  const q = query.toLowerCase().trim();
  const items = [
    ...pages.map(([id, name,root,group]) => ({ name, kind: group, ic: root, go: id })),
    ...projects.map((p) => ({
      name: p.name,
      kind: "Project",
      ic: "projects",
      detail: p.id,
    })),
    ...invoices.map((i) => ({
      name: i.number + " · " + i.name,
      kind: money(i.amount),
      ic: "receivables",
      detail: i.id,
    })),
  ]
    .filter((i) => i.name.toLowerCase().includes(q))
    .slice(0, q ? 12 : 5);
  document.querySelector("#search-results").innerHTML =
    items
      .map(
        (i) =>
          `<button class="search-result" ${i.go ? `data-go="${i.go}"` : `data-detail="${i.detail}"`}>${icon(i.ic)}<span>${esc(i.name)}</span><small>${esc(i.kind)}</small></button>`,
      )
      .join("") ||
    '<p class="empty"><strong>No matches found</strong>Try “Riverside” or “Forecast”.</p>';
}
document.addEventListener("click", (event) => {
  const navigationLink = event.target.closest('.sidebar a[href^="#"]');
  if (navigationLink) {
    event.preventDefault();
    navigate(navigationLink.hash.slice(1));
    return;
  }
  const target = event.target.closest("button,[data-go]");
  if (!target) return;
  if (target.dataset.chart) {
    state.chart = target.dataset.chart;
    render();
    document
      .querySelector(`[data-chart="${state.chart}"]`)
      ?.focus({ preventScroll: true });
  } else if (target.dataset.detail) {
    if (document.querySelector("#search").open)
      document.querySelector("#search").close();
    openDetail(target.dataset.detail);
  } else if (target.dataset.go) {
    navigate(target.dataset.go);
  } else if (target.dataset.range) {
    state.range = Number(target.dataset.range);
    render();
    document
      .querySelector(`[data-range="${state.range}"]`)
      ?.focus({ preventScroll: true });
  } else if (target.dataset.filter) {
    state.filter = target.dataset.filter;
    render();
    document
      .querySelector(`[data-filter="${state.filter}"]`)
      ?.focus({ preventScroll: true });
  } else if (target.dataset.invoices) {
    state.filter = target.dataset.invoices;
    render();
    document
      .querySelector(`[data-invoices="${state.filter}"]`)
      ?.focus({ preventScroll: true });
  } else if (target.dataset.chartMonth !== undefined) {
    const i = Number(target.dataset.chartMonth),
      cash = target.dataset.mode === "cash";
    document.querySelector("#detail-body").innerHTML =
      detailHeader(
        months[i] + " 2026",
        i === 9 ? "October 2026 forecast" : "Closed month · 2026",
        "forecast",
      ) +
      rows([
        [
          cash ? "Receipts" : "Revenue",
          money((cash ? receipts : revenue)[i] * 1e6),
        ],
        [
          cash ? "Disbursements" : "Job costs",
          money((cash ? payments : costs)[i] * 1e6),
        ],
        ["Data", "Illustrative monthly totals"],
      ]) +
      `<div class="detail-note">In the connected workspace, this drilldown would show the records behind the totals.</div>`;
    document.querySelector("#detail").showModal();
  } else if (target.dataset.action) {
    const action = target.dataset.action;
    if (action === "close") closeDialogs();
    else if (action === "search") openSearch();
    else if (action === "advisor") document.querySelector("[data-brain-chat]").click();
    else if (action === "overdue-filter") {
      state.filter = "review";
      render();
      document
        .querySelector('[data-invoices="review"]')
        .focus({ preventScroll: true });
      document
        .querySelector(".view-toolbar")
        .scrollIntoView({ behavior: "smooth", block: "center" });
    } else openDetail(action);
  }
});
document.addEventListener("change", (e) => {
  if (e.target.id === "period") {
    state.period = e.target.value.split(" ")[0];
    render();
    document.querySelector("#period").focus({ preventScroll: true });
  }
});
document.addEventListener("input", (e) => {
  if (e.target.id === "project-filter") {
    state.query = e.target.value;
    document.querySelector("#projects-table").innerHTML = projectsTable(
      filteredProjects(),
      true,
    );
    refineScrollRegions();
  }
  if (e.target.id === "search-input") searchResults(e.target.value);
});
document.addEventListener("keydown", (e) => {
  if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
    e.preventDefault();
    closeDialogs();
    openSearch();
  }
  if (e.key === "Enter" && e.target.id === "search-input") {
    e.preventDefault();
    document.querySelector(".search-result")?.click();
  }
  if (e.key === "Escape") {
    if (document.body.classList.contains("nav-open")) setNavigation(false);
  }
});
function setNavigation(open, restoreFocus = true) {
  const sidebar = document.querySelector(".sidebar");
  const mobile = innerWidth <= 800;
  document.body.classList.toggle("nav-open", open && mobile);
  document
    .querySelector("#menu")
    .setAttribute("aria-expanded", String(open && mobile));
  document.querySelector(".workspace-body").inert = open && mobile;
  sidebar.inert = mobile && !open;
  if (open && mobile) {
    document.querySelector(".nav-close").focus({preventScroll:true});
    const active=sidebar.querySelector('[aria-current="page"]');
    if(active)sidebar.scrollTop=Math.max(0,active.offsetTop-sidebar.clientHeight*.55);
  }
  else if (restoreFocus && mobile) document.querySelector("#menu").focus();
}
document
  .querySelector("#menu")
  .addEventListener("click", () =>
    setNavigation(!document.body.classList.contains("nav-open")),
  );
document
  .querySelector(".nav-close")
  .addEventListener("click", () => setNavigation(false));
document
  .querySelector("#scrim")
  .addEventListener("click", () => setNavigation(false));
document.querySelector(".sidebar").addEventListener("keydown", (e) => {
  if (e.key !== "Tab" || !document.body.classList.contains("nav-open")) return;
  const items = [...e.currentTarget.querySelectorAll("a,button,summary")].filter(
    (el) => el.getClientRects().length,
  );
  const first = items[0],
    last = items.at(-1);
  if (e.shiftKey && document.activeElement === first) {
    e.preventDefault();
    last.focus();
  } else if (!e.shiftKey && document.activeElement === last) {
    e.preventDefault();
    first.focus();
  }
});
document.querySelectorAll("dialog").forEach((d) =>
  d.addEventListener("click", (e) => {
    if (e.target === d) {
      const r = d.getBoundingClientRect();
      if (
        e.clientX < r.left ||
        e.clientX > r.right ||
        e.clientY < r.top ||
        e.clientY > r.bottom
      )
        d.close();
    }
  }),
);
function readHash() {
  const id = location.hash.slice(1);
  state.page = pages.some((p) => p[0] === id) ? id : "overview";
  state.filter = state.page === "projects" ? "active" : "all";
  state.query = "";
  setNavigation(false, false);
  render();
  window.scrollTo(0, 0);
}
window.addEventListener("hashchange", () => {
  readHash();
  document.querySelector("#main").focus({ preventScroll: true });
});
document
  .querySelectorAll("[data-icon]")
  .forEach((el) => (el.innerHTML = icon(el.dataset.icon)));
readHash();
setNavigation(false, false);
