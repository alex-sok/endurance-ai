const PAGE_SIZE = 25;
const FLAGS = ["All", "DSCR < 1.0x", "Special Servicing", "Delinquent", "Foreclosure", "REO", "Modified"];
const PRODUCT_TYPES = ["All", "Multifamily", "Office", "Retail", "Industrial", "Lodging", "Mixed Use", "Self Storage", "Manufactured Housing", "Cooperative Housing", "Healthcare", "Other"];
const DATA = "/data/edgar-all-cre";
const SORTS = [
  ["upb", "UPB"],
  ["dscr", "DSCR"],
  ["units", "Units"],
  ["occ", "Occupancy"],
  ["maturity", "Maturity Date"],
  ["name", "Name"],
];

const moneyFmt = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 });
const moneyExact = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 2 });
const numFmt = new Intl.NumberFormat("en-US");

export function blankDirectory() {
  return {
    scope: "distressed",
    query: "",
    flag: "All",
    product: "All",
    state: "All states",
    sort: "upb",
    dir: "desc",
    page: 0,
    openId: "",
    loading: false,
    error: "",
    index: null,
    distressed: null,
    records: new Map(),
    shards: new Set(),
  };
}

function escapeHtml(value) {
  return String(value ?? "").replace(/[&<>"']/g, (c) => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;",
  })[c]);
}

function present(value) {
  return value !== null && value !== undefined && value !== "";
}

function money(value) {
  if (!present(value) || !Number.isFinite(Number(value))) return "Not reported";
  const n = Number(value);
  return Math.abs(n) >= 1000 ? moneyFmt.format(n) : moneyExact.format(n);
}

function number(value) {
  return present(value) && Number.isFinite(Number(value)) ? numFmt.format(Number(value)) : "Not reported";
}

function pct(value) {
  return present(value) && Number.isFinite(Number(value)) ? (Number(value) * 100).toFixed(1) + "%" : "Not reported";
}

function dscr(value) {
  return present(value) && Number.isFinite(Number(value)) ? Number(value).toFixed(2) + "x" : "Not reported";
}

function text(value) {
  return present(value) ? String(value) : "Not reported";
}

function flagMatch(flags, flag) {
  if (flag === "All") return true;
  if (flag === "DSCR < 1.0x") return flags.some((item) => item === "DSCR < 1.0x" || item === "DSCR < 1.0x (NCF)");
  return flags.includes(flag);
}

function haystack(row) {
  return [row.name, row.address, row.city, row.state, row.zip, row.county, row.trust, row.loan, row.servicer, row.id, row.product]
    .filter(present)
    .join(" ")
    .toLowerCase();
}

function compare(a, b, key, dir) {
  const left = a[key];
  const right = b[key];
  const leftMissing = !present(left);
  const rightMissing = !present(right);
  if (leftMissing && rightMissing) return a.name.localeCompare(b.name);
  if (leftMissing) return 1;
  if (rightMissing) return -1;
  let result = 0;
  if (key === "name" || key === "maturity") result = String(left).localeCompare(String(right));
  else result = Number(left) - Number(right);
  return dir === "asc" ? result : -result;
}

function scopeRows(dir) {
  return dir.scope === "all" ? dir.index || [] : (dir.distressed || []).map(recordToIndex);
}

function matchesBase(row, dir) {
  const query = dir.query.trim().toLowerCase();
  return (dir.state === "All states" || row.state === dir.state)
    && flagMatch(row.flags || [], dir.flag)
    && (!query || haystack(row).includes(query));
}

export function directoryRows(dir) {
  return scopeRows(dir)
    .filter((row) => matchesBase(row, dir) && (dir.product === "All" || row.product === dir.product))
    .sort((a, b) => compare(a, b, dir.sort, dir.dir));
}

function productCounts(dir) {
  const counts = Object.fromEntries(PRODUCT_TYPES.map((type) => [type, 0]));
  for (const row of scopeRows(dir)) {
    if (!matchesBase(row, dir)) continue;
    counts.All += 1;
    if (counts[row.product] !== undefined) counts[row.product] += 1;
  }
  return counts;
}

function recordToIndex(record) {
  const prop = record.property || {};
  const loan = record.loan || {};
  const dscrBlock = record.dscr || {};
  const occ = record.occupancy || {};
  const distress = record.distress || {};
  const noi = dscrBlock.most_recent_noi_dscr;
  return {
    id: record.property_id,
    name: prop.name,
    address: prop.street_address,
    city: prop.city,
    state: prop.state,
    zip: prop.zip,
    county: prop.county,
    trust: record.trust?.trust_name,
    loan: loan.loan_id,
    servicer: loan.primary_servicer,
    upb: loan.combined_current_actual_balance ?? loan.current_actual_balance,
    dscr: noi ?? dscrBlock.most_recent_ncf_dscr,
    units: prop.units,
    occ: occ.most_recent_occupancy,
    maturity: loan.maturity_date,
    flags: distress.distress_flags || [],
    product: prop.product_type || record.product_type,
    shard: null,
  };
}

function normalizeIndex(row) {
  return {
    id: row.id,
    name: row.name,
    address: row.address,
    city: row.city,
    state: row.state,
    zip: row.zip,
    county: row.county,
    trust: row.trust_name,
    loan: row.loan_number,
    servicer: row.servicer,
    upb: row.upb,
    dscr: row.dscr,
    units: row.units,
    occ: row.occupancy,
    maturity: row.maturity,
    flags: row.distress_flags || [],
    product: row.product_type,
    shard: row.shard_id,
  };
}

async function fetchJson(url) {
  const response = await fetch(url);
  if (!response.ok) throw new Error("Could not load " + url);
  const bytes = new Uint8Array(await response.arrayBuffer());
  if (bytes[0] === 0x1f && bytes[1] === 0x8b) {
    const stream = new Blob([bytes]).stream().pipeThrough(new DecompressionStream("gzip"));
    return new Response(stream).json();
  }
  return JSON.parse(new TextDecoder().decode(bytes));
}

export async function ensureDirectoryData(dir) {
  if (dir.scope === "distressed" && dir.distressed) return;
  if (dir.scope === "all" && dir.index) return;
  dir.loading = true;
  dir.error = "";
  try {
    if (!dir.distressed) {
      const rows = await fetchJson(DATA + "/all_cre_distressed.json.gz");
      if (rows.length !== 2913) throw new Error("Distressed file count did not match the verified dataset.");
      dir.distressed = rows;
      for (const row of rows) dir.records.set(row.property_id, row);
    }
    if (dir.scope === "all" && !dir.index) {
      const rows = await fetchJson(DATA + "/all_cre_index.json.gz");
      if (rows.length !== 21822) throw new Error("Index count did not match the verified dataset.");
      dir.index = rows.map(normalizeIndex);
    }
  } catch (error) {
    dir.error = error instanceof Error ? error.message : "Could not load the property directory.";
  } finally {
    dir.loading = false;
  }
}

export async function loadPropertyRecord(dir, id) {
  if (dir.records.has(id)) return dir.records.get(id);
  if (!dir.index) {
    const rows = await fetchJson(DATA + "/all_cre_index.json.gz");
    dir.index = rows.map(normalizeIndex);
  }
  const row = dir.index.find((item) => item.id === id);
  if (!row?.shard) throw new Error("Property record is not in the verified index.");
  if (!dir.shards.has(row.shard)) {
    const shardNumber = row.shard.replace(/^s/, "");
    const shard = await fetchJson(DATA + "/shards/all_cre_shard_" + shardNumber + ".json.gz");
    for (const record of shard) dir.records.set(record.property_id, record);
    dir.shards.add(row.shard);
  }
  const found = dir.records.get(id);
  if (!found) throw new Error("Property record is not in the verified shard.");
  return found;
}

function badges(flags) {
  if (!flags?.length) return `<span class="dm-badge">No distress flag</span>`;
  return flags.map((flag) => `<span class="dm-badge dm-badge-flag">${escapeHtml(flag)}</span>`).join("");
}

function field(label, value, mono = false) {
  return `<div class="dm-field"><span>${escapeHtml(label)}</span><strong class="${mono ? "dm-id" : ""}">${escapeHtml(value)}</strong></div>`;
}

function section(title, body) {
  return `<section class="dm-drawer-section"><h3>${escapeHtml(title)}</h3>${body}</section>`;
}

function notesTable(notes) {
  if (!notes?.length || notes.length < 2) return "";
  const rows = notes.map((note) => `<tr>
    <td>${escapeHtml(text(note.trust_name))}</td>
    <td class="dm-id">${escapeHtml(text(note.loan_id))}</td>
    <td class="num">${escapeHtml(money(note.current_actual_balance))}</td>
    <td class="num">${escapeHtml(pct(note.interest_rate))}</td>
    <td>${escapeHtml(text(note.maturity_date))}</td>
    <td>${escapeHtml(text(note.payment_status))}</td>
  </tr>`).join("");
  return `<div class="dm-table-wrap"><table class="dm-table"><thead><tr><th>Trust</th><th>Loan</th><th class="num">UPB</th><th class="num">Rate</th><th>Maturity</th><th>Payment status</th></tr></thead><tbody>${rows}</tbody></table></div>`;
}

export function detailDrawer(record) {
  if (!record) return "";
  const prop = record.property || {};
  const val = record.valuation || {};
  const occ = record.occupancy || {};
  const fin = record.financials || {};
  const cov = record.dscr || {};
  const loan = record.loan || {};
  const dist = record.distress || {};
  const trust = record.trust || {};
  const advances = loan.servicer_advances || {};
  const filing = trust.edgar_filing_url || "";
  const indexUrl = trust.edgar_filing_index_url || "";
  return `<div class="dm-drawer-scrim" data-close-drawer></div>
  <aside class="dm-drawer" role="dialog" aria-modal="true" aria-labelledby="dm-drawer-title">
    <header class="dm-drawer-head">
      <div>
        <p class="dm-kicker">SEC EDGAR ABS-EE public record</p>
        <h2 id="dm-drawer-title">${escapeHtml(text(prop.name))}</h2>
        <p class="dm-context">${escapeHtml([prop.street_address, prop.city, prop.state, prop.zip].filter(present).join(", "))}</p>
      </div>
      <button type="button" class="dm-clear" data-close-drawer>Close</button>
    </header>
    <div class="dm-drawer-body">
      ${section("Property profile", `<div class="dm-fields">
        ${field("Property ID", text(record.property_id), true)}
        ${field("Product type", text(prop.product_type || record.product_type))}
        ${field("Name", text(prop.name))}
        ${field("Street address", text(prop.street_address))}
        ${field("City", text(prop.city))}
        ${field("State", text(prop.state))}
        ${field("ZIP", text(prop.zip), true)}
        ${field("County", text(prop.county))}
        ${field("Units", number(prop.units))}
        ${field("Units at securitization", number(prop.units_at_securitization))}
        ${field("Year built", text(prop.year_built))}
        ${field("Year renovated", text(prop.year_renovated))}
        ${field("Net rentable sq ft", number(prop.net_rentable_sq_ft))}
        ${field("Property status", text(prop.property_status))}
        ${field("Portfolio", text(prop.portfolio_name))}
      </div>`)}
      ${section("Valuation and occupancy", `<div class="dm-fields">
        ${field("Value at securitization", money(val.value_at_securitization))}
        ${field("Securitization valuation date", text(val.valuation_date_at_securitization))}
        ${field("Securitization valuation source", text(val.valuation_source_at_securitization))}
        ${field("Most recent value", money(val.most_recent_value))}
        ${field("Most recent valuation date", text(val.most_recent_valuation_date))}
        ${field("Most recent valuation source", text(val.most_recent_valuation_source))}
        ${field("Occupancy at securitization", pct(occ.occupancy_at_securitization))}
        ${field("Most recent occupancy", pct(occ.most_recent_occupancy))}
      </div>`)}
      ${section("Income statement and DSCR", `<div class="dm-fields">
        ${field("Most recent revenue", money(fin.most_recent_revenue))}
        ${field("Most recent operating expenses", money(fin.most_recent_operating_expenses))}
        ${field("Most recent NOI", money(fin.most_recent_noi))}
        ${field("Most recent NCF", money(fin.most_recent_ncf))}
        ${field("Most recent debt service", money(fin.most_recent_debt_service))}
        ${field("Most recent NOI DSCR", dscr(cov.most_recent_noi_dscr))}
        ${field("Most recent NCF DSCR", dscr(cov.most_recent_ncf_dscr))}
        ${field("NOI DSCR at securitization", dscr(cov.noi_dscr_at_securitization))}
        ${field("NCF DSCR at securitization", dscr(cov.ncf_dscr_at_securitization))}
        ${field("Most recent financials start", text(fin.most_recent_financials_start_date))}
        ${field("Most recent financials end", text(fin.most_recent_financials_end_date))}
        ${field("Securitization financials date", text(fin.securitization_financials_date))}
        ${field("Revenue at securitization", money(fin.revenue_at_securitization))}
        ${field("Operating expenses at securitization", money(fin.operating_expenses_at_securitization))}
        ${field("NOI at securitization", money(fin.noi_at_securitization))}
        ${field("NCF at securitization", money(fin.ncf_at_securitization))}
      </div>`)}
      ${section("Loan and capital structure", `<div class="dm-fields">
        ${field("Loan number", text(loan.loan_id), true)}
        ${field("Asset number", text(loan.reported_asset_number), true)}
        ${field("Primary UPB", money(loan.current_actual_balance))}
        ${field("Combined UPB", money(loan.combined_current_actual_balance))}
        ${field("Note count", number(loan.note_count))}
        ${field("Original amount", money(loan.original_loan_amount))}
        ${field("Combined original amount", money(loan.combined_original_note_amount))}
        ${field("Interest rate", pct(loan.interest_rate))}
        ${field("Original interest rate", pct(loan.original_interest_rate))}
        ${field("Origination date", text(loan.origination_date))}
        ${field("Maturity date", text(loan.maturity_date))}
        ${field("Paid-through date", text(loan.paid_through_date))}
        ${field("Payment status", text(loan.payment_status))}
        ${field("Primary servicer", text(loan.primary_servicer))}
        ${field("Originator", text(loan.originator))}
        ${field("Loan structure", text(loan.loan_structure))}
        ${field("Defeasance", text(loan.defeasance_status))}
        ${field("Total servicer advances", money(advances.total_servicer_advances_outstanding))}
        ${field("P&I advances", money(advances.principal_interest_advanced_outstanding))}
        ${field("Tax and insurance advances", money(advances.taxes_insurance_advanced_outstanding))}
        ${field("Other advances", money(advances.other_expenses_advanced_outstanding))}
      </div>${notesTable(loan.notes)}`)}
      ${section("Distress and servicing", `<div class="dm-fields">
        ${field("Distress flags", (dist.distress_flags || []).join(", ") || "None")}
        ${field("Watch flags", (dist.watch_flags || []).join(", ") || "None")}
        ${field("In special servicing", dist.in_special_servicing === true ? "Yes" : dist.in_special_servicing === false ? "No" : "Not reported")}
        ${field("Special servicer transfer", text(dist.special_servicer_transfer_date))}
        ${field("Master servicer return", text(dist.master_servicer_return_date))}
        ${field("Workout strategy", text(dist.workout_strategy))}
        ${field("Modified", dist.modified === true ? "Yes" : dist.modified === false ? "No" : "Not reported")}
        ${field("Modification type", text(dist.modification_type))}
        ${field("Last modification date", text(dist.last_modification_date))}
        ${field("Liquidation or prepayment", text(dist.liquidation_prepayment))}
        ${field("Liquidation date", text(dist.liquidation_prepayment_date))}
        ${field("Foreclosure", dist.in_foreclosure === true ? "Yes" : dist.in_foreclosure === false ? "No" : "Not reported")}
        ${field("REO", dist.reo === true ? "Yes" : dist.reo === false ? "No" : "Not reported")}
      </div>`)}
      ${section("SEC EDGAR filing", `<div class="dm-fields">
        ${field("Trust", text(trust.trust_name))}
        ${field("Trust CIK", text(trust.trust_cik), true)}
        ${field("Accession number", text(trust.accession_number), true)}
        ${field("Form", text(trust.form_type))}
        ${field("Filed date", text(trust.filed_date))}
        ${field("Reporting period end", text(trust.reporting_period_end_date))}
      </div>
      <p class="dm-drawer-links">
        ${filing.startsWith("https://www.sec.gov/") ? `<a href="${escapeHtml(filing)}" target="_blank" rel="noopener">View SEC EDGAR Filing</a>` : ""}
        ${indexUrl.startsWith("https://www.sec.gov/") ? `<a href="${escapeHtml(indexUrl)}" target="_blank" rel="noopener">View filing index</a>` : ""}
      </p>`)}
    </div>
  </aside>`;
}

export function directoryView(dir) {
  if (dir.loading) return `<div class="dm-directory"><p class="dm-note">Loading SEC EDGAR Form ABS-EE CMBS property filings.</p></div>`;
  if (dir.error) return `<div class="dm-directory"><p class="dm-note">${escapeHtml(dir.error)}</p></div>`;
  const rows = directoryRows(dir);
  const pages = Math.max(1, Math.ceil(rows.length / PAGE_SIZE));
  const page = Math.min(dir.page, pages - 1);
  const slice = rows.slice(page * PAGE_SIZE, page * PAGE_SIZE + PAGE_SIZE);
  const states = ["All states", ...new Set(scopeRows(dir).map((row) => row.state).filter(Boolean))].sort((a, b) => a === "All states" ? -1 : b === "All states" ? 1 : a.localeCompare(b));
  const counts = productCounts(dir);
  const tableRows = slice.map((row) => `<tr data-property="${escapeHtml(row.id)}">
    <td><button type="button" class="dm-metro" data-property="${escapeHtml(row.id)}">${escapeHtml(text(row.name))}</button><div class="dm-sub">${escapeHtml([row.address, row.city, row.state].filter(present).join(", "))}</div></td>
    <td><span class="dm-badge">${escapeHtml(text(row.product))}</span></td>
    <td class="dm-id">${escapeHtml(text(row.id))}</td>
    <td class="dm-id">${escapeHtml(text(row.loan))}</td>
    <td>${escapeHtml(text(row.state))}</td>
    <td class="num">${escapeHtml(money(row.upb))}</td>
    <td class="num">${escapeHtml(dscr(row.dscr))}</td>
    <td class="num">${escapeHtml(number(row.units))}</td>
    <td class="num">${escapeHtml(pct(row.occ))}</td>
    <td>${escapeHtml(text(row.maturity))}</td>
    <td>${badges(row.flags)}</td>
  </tr>`).join("");
  return `<div class="dm-directory">
    <p class="dm-note">Live SEC EDGAR Form ABS-EE CMBS filings across 11 product types (21,822 properties, 2,913 distressed). These loan-level CMBS records sit alongside the aggregate Fannie Mae and Freddie Mac agency totals. They are not agency loan tapes.</p>
    <div class="dm-filters" role="group" aria-label="Directory scope">
      <button type="button" data-dir-scope="distressed" aria-pressed="${dir.scope === "distressed"}">Distressed (2,913)</button>
      <button type="button" data-dir-scope="all" aria-pressed="${dir.scope === "all"}">All properties (21,822)</button>
    </div>
    <div class="dm-filters" role="group" aria-label="Product type">
      ${PRODUCT_TYPES.map((type) => `<button type="button" data-dir-product="${escapeHtml(type)}" aria-pressed="${dir.product === type}">${escapeHtml(type)} ${numFmt.format(counts[type] || 0)}</button>`).join("")}
    </div>
    <div class="dm-dir-toolbar">
      <label>Search<input id="dm-dir-search" type="search" value="${escapeHtml(dir.query)}" placeholder="Name, address, city, trust, loan, servicer"></label>
      <label>State<select id="dm-dir-state">${states.map((state) => `<option${state === dir.state ? " selected" : ""}>${escapeHtml(state)}</option>`).join("")}</select></label>
      <label>Sort<select id="dm-dir-sort">${SORTS.map(([key, label]) => `<option value="${key}"${key === dir.sort ? " selected" : ""}>${label}</option>`).join("")}</select></label>
      <button type="button" class="dm-clear" data-dir-order>${dir.dir === "desc" ? "High to low" : "Low to high"}</button>
    </div>
    <div class="dm-filters" role="group" aria-label="Distress flags">
      ${FLAGS.map((flag) => `<button type="button" data-dir-flag="${escapeHtml(flag)}" aria-pressed="${dir.flag === flag}">${escapeHtml(flag)}</button>`).join("")}
    </div>
    <p class="dm-scroll-hint">Scroll sideways for DSCR, units, occupancy, maturity, and flags.</p>
    <div class="dm-table-wrap"><table class="dm-table dm-dir-table">
      <thead><tr><th>Property</th><th>Product type</th><th>ID</th><th>Loan</th><th>State</th><th class="num">UPB</th><th class="num">DSCR</th><th class="num">Units</th><th class="num">Occupancy</th><th>Maturity</th><th>Flags</th></tr></thead>
      <tbody>${tableRows || `<tr><td colspan="11">No properties match these filters.</td></tr>`}</tbody>
      <tfoot><tr><td>Shown</td><td class="num" colspan="10">${numFmt.format(rows.length)} properties</td></tr></tfoot>
    </table></div>
    <div class="dm-pager">
      <button type="button" class="dm-clear" data-dir-page="${page - 1}" ${page <= 0 ? "disabled" : ""}>Previous</button>
      <span>Page ${page + 1} of ${pages}</span>
      <button type="button" class="dm-clear" data-dir-page="${page + 1}" ${page >= pages - 1 ? "disabled" : ""}>Next</button>
    </div>
  </div>`;
}
