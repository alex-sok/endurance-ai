/**
 * bov-ppm-logic.js
 *
 * Backend and calculation logic for two demo apps in the Blackwater Partners
 * real estate portal:
 *   PART 1  BOV Generator (broker opinion of value) for Copper Ridge Commerce Center
 *   PART 2  Institutional PPM Builder for Blackwater Southwest Industrial Fund III, LP
 *
 * IMPORTANT: Blackwater Partners and every property, comp, tenant, buyer, seller,
 * lender, sponsor, and person in this file are fictional. Any resemblance to a
 * real entity is coincidental. Nothing here is investment, legal, or tax advice.
 *
 * Plain ES module. No dependencies, no network access.
 * Deterministic: fixed demo date 2026-12-11, no random numbers, no clock reads.
 * Dates are handled as ISO strings (YYYY-MM-DD) and converted with Date.UTC only.
 *
 * Usage (browser):
 *   import { bov, ppm, computeAllOutputs } from './bov-ppm-logic.js';
 *   const screen = bov.screenComps(bov.salesComps, bov.subject);
 *   const value  = bov.pricing(bov.subject, screen.selected);
 *   console.table(bov.selfTest());
 */

// ===========================================================================
// 0. CONSTANTS AND SHARED UTILITIES
// ===========================================================================

export const DEMO_DATE = '2026-12-11';

export const DISCLAIMER =
  'Fictional demo data for illustration only. All names, properties, figures, and parties are invented. ' +
  'This is not an offer to sell or a solicitation of an offer to buy any security, and it is not investment, legal, or tax advice.';

const DAY_MS = 86400000;
const MONTH_ABBR = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

// ---- Dates (ISO strings, UTC day arithmetic) --------------------------------

function parseIso(iso) {
  const [y, m, d] = iso.split('-').map(Number);
  return { y, m, d };
}
function pad2(n) {
  return String(n).padStart(2, '0');
}
function makeIso(y, m, d) {
  return `${y}-${pad2(m)}-${pad2(d)}`;
}
function daysInMonth(y, m) {
  return new Date(Date.UTC(y, m, 0)).getUTCDate();
}
function isoToDayNumber(iso) {
  const { y, m, d } = parseIso(iso);
  return Math.round(Date.UTC(y, m - 1, d) / DAY_MS);
}
function dayNumberToIso(n) {
  return new Date(n * DAY_MS).toISOString().slice(0, 10);
}
/** Whole days from fromIso to toIso (positive when toIso is later). */
export function daysBetween(fromIso, toIso) {
  return isoToDayNumber(toIso) - isoToDayNumber(fromIso);
}
function yearsBetween(fromIso, toIso) {
  return daysBetween(fromIso, toIso) / 365.25;
}
function addDays(iso, n) {
  return dayNumberToIso(isoToDayNumber(iso) + n);
}
/** Calendar month arithmetic; the day is clamped to the target month length. */
function addMonths(iso, n) {
  const { y, m, d } = parseIso(iso);
  const idx = y * 12 + (m - 1) + n;
  const ny = Math.floor(idx / 12);
  const nm = idx - ny * 12 + 1;
  return makeIso(ny, nm, Math.min(d, daysInMonth(ny, nm)));
}
function addYears(iso, n) {
  return addMonths(iso, 12 * n);
}
function monthIndex(iso) {
  const { y, m } = parseIso(iso);
  return y * 12 + (m - 1);
}
function monthsBetween(fromIso, toIso) {
  return monthIndex(toIso) - monthIndex(fromIso);
}
function monthLabel(iso) {
  const { y, m } = parseIso(iso);
  return `${MONTH_ABBR[m - 1]} ${y}`;
}
function longDate(iso) {
  const { y, m, d } = parseIso(iso);
  return `${MONTH_ABBR[m - 1]} ${d}, ${y}`;
}

/**
 * Independent day count (Howard Hinnant's days_from_civil algorithm).
 * Used only by selfTest to verify the Date.UTC based day arithmetic.
 */
function daysFromCivil(iso) {
  let { y, m, d } = parseIso(iso);
  y -= m <= 2 ? 1 : 0;
  const era = Math.floor(y / 400);
  const yoe = y - era * 400;
  const mp = (m + 9) % 12;
  const doy = Math.floor((153 * mp + 2) / 5) + d - 1;
  const doe = yoe * 365 + Math.floor(yoe / 4) - Math.floor(yoe / 100) + doy;
  return era * 146097 + doe - 719468;
}

// ---- Rounding and formatting ---------------------------------------------

/** Round half away from zero to dp decimals (small nudge guards float noise such as 1.005). */
export function round(x, dp = 0) {
  const f = 10 ** dp;
  const v = Math.abs(x) * f;
  const r = (Math.sign(x) * Math.round(v + 1e-7)) / f;
  return r === 0 ? 0 : r;
}
/** Round to the nearest multiple of step (for example 100000). */
export function roundTo(x, step) {
  return round(x / step) * step;
}
function ceilTo(x, step) {
  return Math.ceil(x / step - 1e-9) * step;
}
function clamp(x, lo, hi) {
  return Math.min(hi, Math.max(lo, x));
}
function withCommas(n) {
  const s = Math.abs(Math.round(n)).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ',');
  return (n < 0 ? '-' : '') + s;
}
function fmtUsd(n) {
  return (n < 0 ? '-$' : '$') + withCommas(Math.abs(n));
}
function fmtUsd2(n) {
  return `$${n.toFixed(2)}`;
}
function fmtPct(x, dp = 2) {
  return `${(x * 100).toFixed(dp)}%`;
}
function fmtMillions(n, dp = 1) {
  return `$${(n / 1e6).toFixed(dp)}M`;
}

// ---- Statistics ------------------------------------------------------------

function sum(arr) {
  return arr.reduce((a, b) => a + b, 0);
}
function mean(arr) {
  return arr.length ? sum(arr) / arr.length : 0;
}
/** Quantile with linear interpolation between order statistics, position (n - 1) * p. */
function quantile(values, p) {
  const s = values.slice().sort((a, b) => a - b);
  if (!s.length) return NaN;
  const pos = (s.length - 1) * p;
  const lo = Math.floor(pos);
  const hi = Math.ceil(pos);
  return s[lo] + (s[hi] - s[lo]) * (pos - lo);
}
function median(values) {
  return quantile(values, 0.5);
}

// ---- Finance -----------------------------------------------------------------

/** Net present value of periodic cash flows; cashFlows[0] is undiscounted (t = 0). */
export function npv(rate, cashFlows) {
  return cashFlows.reduce((acc, cf, t) => acc + cf / (1 + rate) ** t, 0);
}

/**
 * IRR by bisection on NPV(rate) = 0. Returns null when there is no sign change
 * on [lo, hi]. No external libraries; converges to |hi - lo| < tol.
 */
export function irrBisection(cashFlows, lo = -0.99, hi = 10, tol = 1e-12, maxIter = 300) {
  let fLo = npv(lo, cashFlows);
  const fHi = npv(hi, cashFlows);
  if (!Number.isFinite(fLo) || !Number.isFinite(fHi) || fLo * fHi > 0) return null;
  for (let i = 0; i < maxIter; i++) {
    const mid = (lo + hi) / 2;
    const fMid = npv(mid, cashFlows);
    if (fMid === 0 || (hi - lo) / 2 < tol) return mid;
    if (Math.sign(fMid) === Math.sign(fLo)) {
      lo = mid;
      fLo = fMid;
    } else {
      hi = mid;
    }
  }
  return (lo + hi) / 2;
}

/** Level monthly payment: P = L * r / (1 - (1 + r)^-n), r = annual rate / 12. */
export function amortizingPayment(principal, annualRate, amortMonths) {
  const r = annualRate / 12;
  if (r === 0) return principal / amortMonths;
  return (principal * r) / (1 - (1 + r) ** -amortMonths);
}

/** Closed-form balance after k level payments: B = L(1+r)^k - P((1+r)^k - 1) / r. */
export function remainingBalance(principal, annualRate, amortMonths, k) {
  const r = annualRate / 12;
  const p = amortizingPayment(principal, annualRate, amortMonths);
  if (r === 0) return principal - p * k;
  const g = (1 + r) ** k;
  return principal * g - (p * (g - 1)) / r;
}

// ---- Text hygiene: no em dashes, en dashes, or emojis in any string ----------

const FORBIDDEN_TEXT = /[\u2013\u2014]|\p{Extended_Pictographic}/u;

/** Recursively scan any value for forbidden characters; returns a list of JSON paths. */
export function findForbiddenText(value, path = '$', hits = []) {
  if (typeof value === 'string') {
    if (FORBIDDEN_TEXT.test(value)) hits.push(path);
  } else if (Array.isArray(value)) {
    value.forEach((v, i) => findForbiddenText(v, `${path}[${i}]`, hits));
  } else if (value && typeof value === 'object') {
    for (const [k, v] of Object.entries(value)) findForbiddenText(v, `${path}.${k}`, hits);
  }
  return hits;
}

// ===========================================================================
// PART 1: BOV GENERATOR
// ===========================================================================

// ---- 1.1 Subject property profile -------------------------------------------

/** 3D aerial geometry: schematic 0-100 grid. Building sizes use 60 ft per grid unit. */
const GRID_FT_PER_UNIT = 60;
const VERTICAL_EXAGGERATION = 4;

function footprintGeometry(sf, stories, aspect, heightFt) {
  const footprintSf = sf / stories;
  const widthFt = Math.sqrt(footprintSf * aspect);
  const depthFt = footprintSf / widthFt;
  return {
    footprintSf: Math.round(footprintSf),
    widthFt: Math.round(widthFt),
    depthFt: Math.round(depthFt),
    heightFt,
    w: round(widthFt / GRID_FT_PER_UNIT, 1),
    d: round(depthFt / GRID_FT_PER_UNIT, 1),
    h: round((heightFt / GRID_FT_PER_UNIT) * VERTICAL_EXAGGERATION, 2),
  };
}

const SUBJECT_PROFILE = {
  id: 'SUBJECT',
  name: 'Copper Ridge Commerce Center',
  address: '4455 E Copper Ridge Parkway, Mesa, AZ 85215',
  city: 'Mesa',
  state: 'AZ',
  market: 'Phoenix Metro',
  submarket: 'Southeast Valley',
  propertyType: 'Industrial',
  subtype: 'Multi-tenant industrial and flex',
  owner: 'Blackwater Southwest Industrial Fund II, LP',
  yearBuilt: 2016,
  buildings: 2,
  rentableSf: 186000,
  siteAcres: 12.6,
  clearHeightFt: 28,
  dockDoors: 44,
  gradeDoors: 18,
  parkingSpaces: 410,
  sprinklers: 'ESFR',
  power: '3,000 amps, 277/480V, 3-phase',
  construction: 'Concrete tilt-up',
  zoning: 'LI (Light Industrial)',
  x: 58,
  y: 52,
  stories: 1,
  aspect: 1.8,
  heightFt: 36,
};

// ---- 1.2 Rent roll (rates in effect as of DEMO_DATE, NNN) -------------------

export const rentRoll = [
  {
    suite: '100', tenant: 'Halverine Precision Components', industry: 'Aerospace machining', sf: 42000,
    start: '2019-03-01', expiry: '2029-02-28', baseRentPsf: 11.85, escalationPct: 0.03, escalationTiming: 'annual on Mar 1',
    options: 'One 5-year renewal at 95% of fair market rent', status: 'Occupied',
  },
  {
    suite: '200', tenant: 'Dune Relay Logistics', industry: 'Third-party logistics', sf: 38500,
    start: '2021-07-01', expiry: '2031-06-30', baseRentPsf: 12.4, escalationPct: 0.035, escalationTiming: 'annual on Jul 1',
    options: 'Two 5-year renewals at fair market rent', status: 'Occupied',
  },
  {
    suite: '300', tenant: 'Coppervale Cabinetry', industry: 'Millwork and cabinetry', sf: 24000,
    start: '2018-01-01', expiry: '2027-12-31', baseRentPsf: 11.2, escalationPct: 0.03, escalationTiming: 'annual on Jan 1',
    options: 'One 3-year renewal at fair market rent (notice due Jun 30, 2027)', status: 'Occupied',
  },
  {
    suite: '400', tenant: 'Brightmesa Solar Supply', industry: 'Solar equipment distribution', sf: 31000,
    start: '2022-04-01', expiry: '2030-03-31', baseRentPsf: 12.9, escalationPct: 0.035, escalationTiming: 'annual on Apr 1',
    options: 'One 5-year renewal at fair market rent; right of first offer on Suite 700', status: 'Occupied',
  },
  {
    suite: '500', tenant: 'Corridane Medical Distribution', industry: 'Medical supply distribution', sf: 22500,
    start: '2020-10-01', expiry: '2028-09-30', baseRentPsf: 12.1, escalationPct: 0.03, escalationTiming: 'annual on Oct 1',
    options: 'One 5-year renewal at fair market rent', status: 'Occupied',
  },
  {
    suite: '600', tenant: 'Ironleaf Fabrication Works', industry: 'Metal fabrication', sf: 15000,
    start: '2023-02-01', expiry: '2033-01-31', baseRentPsf: 13.25, escalationPct: 0.035, escalationTiming: 'annual on Feb 1',
    options: 'One 5-year renewal at fair market rent', status: 'Occupied',
  },
  {
    suite: '700', tenant: 'Vacant', industry: null, sf: 13000,
    start: null, expiry: null, baseRentPsf: 0, escalationPct: 0, escalationTiming: null,
    options: null, status: 'Vacant',
  },
].map((r) => ({
  ...r,
  annualRent: round(r.sf * r.baseRentPsf, 2),
  monthlyRent: round((r.sf * r.baseRentPsf) / 12, 2),
  escalations: r.escalationPct ? `${(r.escalationPct * 100).toFixed(1)}% ${r.escalationTiming}` : null,
}));

function isOccupied(r) {
  return r.status === 'Occupied';
}

/** Number of lease anniversaries (start + k years, k >= 1) in the window (fromIso, toIso]. */
function escalationCount(startIso, fromIso, toIso) {
  let n = 0;
  for (let k = 1; k < 100; k++) {
    const a = addYears(startIso, k);
    if (a > toIso) break;
    if (a > fromIso) n += 1;
  }
  return n;
}

/**
 * Contract base rent ($/SF/yr) in effect on a date. The rent roll stores the rate in
 * effect on asOf; earlier dates de-escalate and later dates escalate on each lease
 * anniversary, rounded to cents.
 */
export function rentRateOn(lease, iso, asOf = DEMO_DATE) {
  if (!isOccupied(lease)) return 0;
  const e = lease.escalationPct;
  if (iso >= asOf) return round(lease.baseRentPsf * (1 + e) ** escalationCount(lease.start, asOf, iso), 2);
  return round(lease.baseRentPsf / (1 + e) ** escalationCount(lease.start, iso, asOf), 2);
}

// ---- 1.3 T12 operating statement (Dec 2025 to Nov 2026) ---------------------

const T12_FIRST_MONTH = '2025-12-01';
const T12_OPEX_ANNUAL = {
  realEstateTaxes: 182280, // $0.98/SF, recoverable
  insurance: 78120, // $0.42/SF, recoverable
  camRepairs: 158100, // $0.85/SF, recoverable, seasonal
  utilities: 55800, // $0.30/SF common area, recoverable, summer peak
  adminNonRecoverable: 27900, // $0.15/SF, owner-level legal and accounting
};
const T12_MANAGEMENT_FEE_PCT = 0.03; // of monthly base rent, recoverable
// Seasonality factors, Dec through Nov (normalized so they sum to 12).
const CAM_SEASONALITY = [0.95, 0.92, 0.92, 0.97, 1.0, 1.03, 1.08, 1.1, 1.09, 1.02, 0.98, 0.94];
const UTILITY_SEASONALITY = [0.85, 0.82, 0.83, 0.88, 0.95, 1.08, 1.25, 1.32, 1.28, 1.1, 0.93, 0.86];

/**
 * Builds the trailing-12 statement month by month. Every monthly line is a whole
 * dollar and the annual totals are the sums of the monthly lines, so they tie exactly.
 *   revenue    = sum over occupied suites of SF x rate in effect that month / 12
 *   recoveries = recoverable opex x (leased SF / rentable SF)   (NNN pro rata share)
 *   NOI        = revenue + recoveries - opex
 */
function buildT12(rr, rentableSf) {
  const occupied = rr.filter(isOccupied);
  const leasedShare = sum(occupied.map((r) => r.sf)) / rentableSf;
  const camNorm = sum(CAM_SEASONALITY) / 12;
  const utilNorm = sum(UTILITY_SEASONALITY) / 12;
  const months = [];
  for (let i = 0; i < 12; i++) {
    const iso = addMonths(T12_FIRST_MONTH, i);
    const revenue = Math.round(sum(occupied.map((r) => (r.sf * rentRateOn(r, iso)) / 12)));
    const opexDetail = {
      realEstateTaxes: Math.round(T12_OPEX_ANNUAL.realEstateTaxes / 12),
      insurance: Math.round(T12_OPEX_ANNUAL.insurance / 12),
      camRepairs: Math.round(((T12_OPEX_ANNUAL.camRepairs / 12) * CAM_SEASONALITY[i]) / camNorm),
      utilities: Math.round(((T12_OPEX_ANNUAL.utilities / 12) * UTILITY_SEASONALITY[i]) / utilNorm),
      managementFee: Math.round(revenue * T12_MANAGEMENT_FEE_PCT),
      adminNonRecoverable: Math.round(T12_OPEX_ANNUAL.adminNonRecoverable / 12),
    };
    const recoverableOpex =
      opexDetail.realEstateTaxes + opexDetail.insurance + opexDetail.camRepairs + opexDetail.utilities + opexDetail.managementFee;
    const recoveries = Math.round(recoverableOpex * leasedShare);
    const opex = recoverableOpex + opexDetail.adminNonRecoverable;
    const noi = revenue + recoveries - opex;
    months.push({ month: iso.slice(0, 7), label: monthLabel(iso), revenue, recoveries, opex, noi, recoverableOpex, opexDetail });
  }
  const detailKeys = Object.keys(months[0].opexDetail);
  const totals = {
    revenue: sum(months.map((m) => m.revenue)),
    recoveries: sum(months.map((m) => m.recoveries)),
    opex: sum(months.map((m) => m.opex)),
    noi: sum(months.map((m) => m.noi)),
    recoverableOpex: sum(months.map((m) => m.recoverableOpex)),
    opexDetail: Object.fromEntries(detailKeys.map((k) => [k, sum(months.map((m) => m.opexDetail[k]))])),
  };
  return {
    period: `${months[0].label} to ${months[11].label}`,
    basis: 'Revenue is contract base rent (NNN). Recoveries are the leased pro rata share of recoverable opex. Whole dollars.',
    leasedShare: round(leasedShare, 6),
    months,
    totals,
  };
}

// ---- 1.4 WALT and rollover ------------------------------------------------

function remainingYears(lease, asOf) {
  return Math.max(0, daysBetween(asOf, lease.expiry)) / 365.25;
}

/** WALT weighted by annual base rent, in years: sum(rent_i x max(0, expiry_i - asOf)) / sum(rent_i). Vacant suites excluded. */
export function waltByRent(rr, asOf = DEMO_DATE) {
  const occ = rr.filter((r) => isOccupied(r) && r.expiry);
  const w = sum(occ.map((r) => r.annualRent));
  return w > 0 ? sum(occ.map((r) => r.annualRent * remainingYears(r, asOf))) / w : 0;
}

/** WALT weighted by leased SF, in years. Vacant suites excluded. */
export function waltBySf(rr, asOf = DEMO_DATE) {
  const occ = rr.filter((r) => isOccupied(r) && r.expiry);
  const w = sum(occ.map((r) => r.sf));
  return w > 0 ? sum(occ.map((r) => r.sf * remainingYears(r, asOf))) / w : 0;
}

/** Lease expirations by calendar year from the asOf year through the last expiry. */
export function rolloverSchedule(rr, asOf = DEMO_DATE) {
  const occ = rr.filter((r) => isOccupied(r) && r.expiry);
  const leasedSf = sum(occ.map((r) => r.sf));
  const totalRent = sum(occ.map((r) => r.annualRent));
  const rentableSf = sum(rr.map((r) => r.sf));
  const startYear = parseIso(asOf).y;
  const endYear = Math.max(...occ.map((r) => parseIso(r.expiry).y));
  const rows = [];
  let cumSf = 0;
  let cumRent = 0;
  for (let y = startYear; y <= endYear; y++) {
    const expiring = occ.filter((r) => parseIso(r.expiry).y === y);
    const sfExpiring = sum(expiring.map((r) => r.sf));
    const rentExpiring = sum(expiring.map((r) => r.annualRent));
    cumSf += sfExpiring;
    cumRent += rentExpiring;
    rows.push({
      year: y,
      leasesExpiring: expiring.length,
      tenants: expiring.map((r) => ({ suite: r.suite, tenant: r.tenant, expiry: r.expiry })),
      sfExpiring,
      pctOfLeasedSf: round(sfExpiring / leasedSf, 4),
      pctOfRentableSf: round(sfExpiring / rentableSf, 4),
      annualRentExpiring: rentExpiring,
      pctOfRent: round(rentExpiring / totalRent, 4),
      cumulativePctSf: round(cumSf / leasedSf, 4),
      cumulativePctRent: round(cumRent / totalRent, 4),
    });
  }
  const vacantSf = sum(rr.filter((r) => !isOccupied(r)).map((r) => r.sf));
  return { asOf, rows, vacant: { sf: vacantSf, pctOfRentableSf: round(vacantSf / rentableSf, 4) }, totals: { leasedSf, rentableSf, annualRent: totalRent } };
}

// ---- 1.5 Subject (profile + rent roll metrics + T12) ------------------------

function buildSubject() {
  const p = SUBJECT_PROFILE;
  const occupiedSf = sum(rentRoll.filter(isOccupied).map((r) => r.sf));
  const inPlaceAnnualBaseRent = sum(rentRoll.map((r) => r.annualRent));
  const t12 = buildT12(rentRoll, p.rentableSf);
  const largestShare = Math.max(...rentRoll.map((r) => r.annualRent)) / inPlaceAnnualBaseRent;
  const avgRent = inPlaceAnnualBaseRent / occupiedSf;
  return {
    ...p,
    ...footprintGeometry(p.rentableSf, p.stories, p.aspect, p.heightFt),
    siteCoverage: round(p.rentableSf / (p.siteAcres * 43560), 4),
    tenants: rentRoll.filter(isOccupied).length,
    occupiedSf,
    vacantSf: p.rentableSf - occupiedSf,
    occupancy: round(occupiedSf / p.rentableSf, 4),
    inPlaceAnnualBaseRent,
    avgInPlaceRentPsf: round(avgRent, 2),
    t12,
    inPlaceNoi: t12.totals.noi,
    highlights: [
      `${fmtPct(occupiedSf / p.rentableSf, 1)} leased to ${rentRoll.filter(isOccupied).length} tenants across ${p.buildings} buildings; largest tenant is ${fmtPct(largestShare, 1)} of in-place rent`,
      `In-place base rent averages ${fmtUsd2(avgRent)}/SF NNN versus 2026 Phoenix Metro lease comps signed at $12.45 to $14.20/SF`,
      `${p.clearHeightFt}-foot clear height, ${p.sprinklers} sprinklers, ${p.dockDoors} dock-high and ${p.gradeDoors} grade-level doors`,
      'Suite 700 (13,000 SF) is vacant and offers near-term lease-up upside',
      `Built ${p.yearBuilt} with concrete tilt-up construction on ${p.siteAcres} acres`,
    ],
  };
}

export const subject = buildSubject();

// ---- 1.6 Sales comp universe (exactly 21) -----------------------------------

/** Allowed provenance values. Base data-quality score per source (1 to 5). */
const SOURCE_BASE_QUALITY = {
  'Closing statement': 5,
  'Recorded deed': 4,
  'Broker confirmation': 4,
  'Buyer-side confirmation': 3,
};
export const ALLOWED_SOURCES = Object.keys(SOURCE_BASE_QUALITY);

/** Data quality score: source base score, minus 1 if the cap rate is not independently confirmed (floor 1). */
export function dataQualityScore(comp) {
  return Math.max(1, (SOURCE_BASE_QUALITY[comp.source] ?? 1) - (comp.capRateConfirmed ? 0 : 1));
}

/** The six seed comps already on the site (used to build the universe and checked in selfTest). */
export const SEED_SALE_COMPS = [
  { closeDate: '2026-10-21', name: 'Maple Courtyard', city: 'Charlotte', state: 'NC', propertyType: 'Multifamily', units: 152, salePrice: 25400000, capRate: 0.0538 },
  { closeDate: '2026-09-18', name: 'Millbrook Lofts', city: 'Raleigh', state: 'NC', propertyType: 'Multifamily', units: 116, salePrice: 19800000, capRate: 0.0561 },
  { closeDate: '2026-09-03', name: 'Pine Needle Warehouse', city: 'Mesa', state: 'AZ', propertyType: 'Industrial', sf: 126000, salePrice: 21700000, capRate: 0.0585 },
  { closeDate: '2026-08-22', name: 'Canyon Freight Center', city: 'Chandler', state: 'AZ', propertyType: 'Industrial', sf: 112000, salePrice: 17650000, capRate: 0.0615 },
  { closeDate: '2026-08-02', name: 'Laurel Gates', city: 'Tampa', state: 'FL', propertyType: 'Multifamily', units: 112, salePrice: 21800000, capRate: 0.058 },
  { closeDate: '2026-07-27', name: 'Brookstone Trade Court', city: 'Atlanta', state: 'GA', propertyType: 'Industrial', sf: 141000, salePrice: 29300000, capRate: 0.0574 },
];

const ARMS = "Arm's-length";

// Grid: x runs west to east, y runs south to north. Phoenix metro comps sit at their
// approximate position relative to the subject (58, 52); out-of-region comps are
// schematic edge markers placed in their compass direction.
const SALE_COMP_ROWS = [
  { name: 'Mesquite Hollow Commerce Center', address: '7120 E Mesquite Hollow Rd, Mesa, AZ 85212', city: 'Mesa', state: 'AZ', market: 'Phoenix Metro', submarket: 'Southeast Valley', propertyType: 'Industrial', sf: 204000, yearBuilt: 2017, clearHeightFt: 30, salePrice: 38900000, capRate: 0.059, closeDate: null, contractDate: '2026-11-30', expectedCloseDate: '2027-01-15', underContract: true, buyer: 'Corvane Industrial REIT', seller: 'Marrowstone Realty Partners', source: 'Broker confirmation', capRateConfirmed: true, saleType: ARMS, occupancyAtSale: 0.96, x: 66, y: 60, stories: 1, aspect: 2.0, heightFt: 38, notes: 'Contract price confirmed by listing broker; hard deposit posted; scheduled to close Jan 2027.' },
  { name: 'Ocotillo Bend Business Park', address: '3350 S Ocotillo Bend Dr, Mesa, AZ 85206', city: 'Mesa', state: 'AZ', market: 'Phoenix Metro', submarket: 'Southeast Valley', propertyType: 'Flex', sf: 168000, yearBuilt: 2015, clearHeightFt: 24, salePrice: 31500000, capRate: 0.0595, closeDate: '2026-11-14', underContract: false, buyer: 'Granite Owl Capital Partners', seller: 'Kettleby Investment Group', source: 'Closing statement', capRateConfirmed: true, saleType: ARMS, occupancyAtSale: 0.92, x: 70, y: 46, stories: 1, aspect: 1.6, heightFt: 32, notes: 'Multi-tenant flex, 9 tenants at sale.' },
  { name: 'Maple Courtyard', address: '1840 Maple Courtyard Ln, Charlotte, NC 28205', city: 'Charlotte', state: 'NC', market: 'Charlotte', submarket: 'Charlotte Central', propertyType: 'Multifamily', units: 152, sf: 143640, yearBuilt: 2019, clearHeightFt: null, salePrice: 25400000, capRate: 0.0538, closeDate: '2026-10-21', underContract: false, buyer: 'Hollins Creek Residential', seller: 'Pinewick Apartment Partners', source: 'Recorded deed', capRateConfirmed: true, saleType: ARMS, occupancyAtSale: 0.95, x: 97, y: 74, stories: 4, aspect: 1.4, heightFt: 52, notes: 'Seed comp. SF is estimated net rentable area (945 SF average unit).' },
  { name: 'Silver Basin Commerce Center', address: '980 Silver Basin Way, Henderson, NV 89011', city: 'Henderson', state: 'NV', market: 'Las Vegas', submarket: 'Henderson', propertyType: 'Industrial', sf: 174000, yearBuilt: 2018, clearHeightFt: 32, salePrice: 34800000, capRate: 0.056, closeDate: '2026-10-03', underContract: false, buyer: 'Bellmoor Logistics Trust', seller: 'Fennimore Industrial Holdings', source: 'Recorded deed', capRateConfirmed: true, saleType: ARMS, occupancyAtSale: 1.0, x: 5, y: 95, stories: 1, aspect: 2.0, heightFt: 40, notes: 'Two-tenant distribution building.' },
  { name: 'Millbrook Lofts', address: '615 Millbrook Commons Dr, Raleigh, NC 27604', city: 'Raleigh', state: 'NC', market: 'Raleigh', submarket: 'North Raleigh', propertyType: 'Multifamily', units: 116, sf: 117160, yearBuilt: 2018, clearHeightFt: null, salePrice: 19800000, capRate: 0.0561, closeDate: '2026-09-18', underContract: false, buyer: 'Lindqvist and Pryor Property Co.', seller: 'Starling Cove Investments', source: 'Broker confirmation', capRateConfirmed: true, saleType: ARMS, occupancyAtSale: 0.94, x: 97, y: 84, stories: 4, aspect: 1.4, heightFt: 52, notes: 'Seed comp. SF is estimated net rentable area (1,010 SF average unit).' },
  { name: 'Pine Needle Warehouse', address: '2615 S Pine Needle Rd, Mesa, AZ 85210', city: 'Mesa', state: 'AZ', market: 'Phoenix Metro', submarket: 'Southeast Valley', propertyType: 'Industrial', sf: 126000, yearBuilt: 2014, clearHeightFt: 28, salePrice: 21700000, capRate: 0.0585, closeDate: '2026-09-03', underContract: false, buyer: 'Thornbury 1031 Exchange, LLC', seller: 'Aldergrove Capital', source: 'Closing statement', capRateConfirmed: true, saleType: ARMS, occupancyAtSale: 1.0, x: 63, y: 49, stories: 1, aspect: 2.0, heightFt: 36, notes: 'Seed comp. Single-tenant warehouse, 6.5 years of term at sale.' },
  { name: 'Canyon Freight Center', address: '4400 W Canyon Freight Way, Chandler, AZ 85226', city: 'Chandler', state: 'AZ', market: 'Phoenix Metro', submarket: 'Southeast Valley', propertyType: 'Industrial', sf: 112000, yearBuilt: 2012, clearHeightFt: 26, salePrice: 17650000, capRate: 0.0615, closeDate: '2026-08-22', underContract: false, buyer: 'Wrenfield Advisors Fund IV', seller: 'Quarrystone Pension Advisors', source: 'Recorded deed', capRateConfirmed: true, saleType: ARMS, occupancyAtSale: 0.88, x: 49, y: 38, stories: 1, aspect: 2.0, heightFt: 34, notes: 'Seed comp. Older vintage, 26-foot clear.' },
  { name: 'Paloverde Tech Center', address: '1575 E Paloverde Tech Pkwy, Gilbert, AZ 85297', city: 'Gilbert', state: 'AZ', market: 'Phoenix Metro', submarket: 'Southeast Valley', propertyType: 'Flex', sf: 121000, yearBuilt: 2016, clearHeightFt: 24, salePrice: 24900000, capRate: 0.0545, closeDate: '2026-08-14', underContract: false, buyer: 'Vantmoor Real Estate Fund II', seller: 'Cobaltine Partners', source: 'Buyer-side confirmation', capRateConfirmed: true, saleType: 'Portfolio allocation', occupancyAtSale: 0.97, x: 57, y: 34, stories: 1, aspect: 1.6, heightFt: 32, notes: 'Price is an allocation within a three-property portfolio sale.' },
  { name: 'Laurel Gates', address: '3200 Laurel Gates Blvd, Tampa, FL 33614', city: 'Tampa', state: 'FL', market: 'Tampa', submarket: 'Tampa North', propertyType: 'Multifamily', units: 112, sf: 109760, yearBuilt: 2017, clearHeightFt: null, salePrice: 21800000, capRate: 0.058, closeDate: '2026-08-02', underContract: false, buyer: 'Saltmeadow Harbor Living', seller: 'Tallowmere Residential Fund I', source: 'Recorded deed', capRateConfirmed: true, saleType: ARMS, occupancyAtSale: 0.93, x: 96, y: 10, stories: 4, aspect: 1.4, heightFt: 52, notes: 'Seed comp. SF is estimated net rentable area (980 SF average unit).' },
  { name: 'Brookstone Trade Court', address: '5150 Brookstone Trade Ct, Atlanta, GA 30336', city: 'Atlanta', state: 'GA', market: 'Atlanta', submarket: 'I-20 West', propertyType: 'Industrial', sf: 141000, yearBuilt: 2015, clearHeightFt: 32, salePrice: 29300000, capRate: 0.0574, closeDate: '2026-07-27', underContract: false, buyer: 'Corvane Industrial REIT', seller: 'Briarcliff Point Owner, LLC', source: 'Closing statement', capRateConfirmed: true, saleType: ARMS, occupancyAtSale: 1.0, x: 97, y: 62, stories: 1, aspect: 2.0, heightFt: 40, notes: 'Seed comp. Out-of-region benchmark.' },
  { name: 'Sandstone Ridge Crossdock', address: '9800 W Sandstone Ridge Rd, Tolleson, AZ 85353', city: 'Tolleson', state: 'AZ', market: 'Phoenix Metro', submarket: 'Southwest Valley', propertyType: 'Industrial', sf: 268000, yearBuilt: 2019, clearHeightFt: 36, salePrice: 43400000, capRate: 0.061, closeDate: '2026-07-09', underContract: false, buyer: 'Bellmoor Logistics Trust', seller: 'Ardent Yardworks Capital', source: 'Recorded deed', capRateConfirmed: true, saleType: ARMS, occupancyAtSale: 1.0, x: 18, y: 49, stories: 1, aspect: 2.4, heightFt: 44, notes: 'Cross-dock bulk distribution.' },
  { name: 'Quail Run Logistics', address: '2280 E Quail Run Logistics Dr, Gilbert, AZ 85296', city: 'Gilbert', state: 'AZ', market: 'Phoenix Metro', submarket: 'Southeast Valley', propertyType: 'Industrial', sf: 232000, yearBuilt: 2018, clearHeightFt: 32, salePrice: 40600000, capRate: 0.0605, closeDate: '2026-06-12', underContract: false, buyer: 'Pellham Ridge Family Office', seller: 'Kettleby Investment Group', source: 'Closing statement', capRateConfirmed: true, saleType: ARMS, occupancyAtSale: 0.94, x: 60, y: 37, stories: 1, aspect: 2.2, heightFt: 40, notes: 'Three-tenant rear-load distribution.' },
  { name: 'Ironwash Industrial Center', address: '6400 S Ironwash Rd, Tucson, AZ 85756', city: 'Tucson', state: 'AZ', market: 'Tucson', submarket: 'Tucson Airport', propertyType: 'Industrial', sf: 132000, yearBuilt: 2011, clearHeightFt: 28, salePrice: 19100000, capRate: 0.0655, closeDate: '2026-05-14', underContract: false, buyer: 'Duskwater Exchange Holdings, LLC', seller: 'Marrowstone Realty Partners', source: 'Recorded deed', capRateConfirmed: true, saleType: ARMS, occupancyAtSale: 0.9, x: 60, y: 3, stories: 1, aspect: 2.0, heightFt: 36, notes: 'Secondary-market pricing benchmark.' },
  { name: 'Kestrel Yard Commerce', address: '15900 N Kestrel Yard Dr, Scottsdale, AZ 85260', city: 'Scottsdale', state: 'AZ', market: 'Phoenix Metro', submarket: 'Scottsdale Airpark', propertyType: 'Flex', sf: 76000, yearBuilt: 2017, clearHeightFt: 22, salePrice: 16800000, capRate: 0.0555, closeDate: '2026-05-22', underContract: false, buyer: 'Starling Cove Investments', seller: 'Aldergrove Capital', source: 'Broker confirmation', capRateConfirmed: true, saleType: ARMS, occupancyAtSale: 1.0, x: 46, y: 72, stories: 1, aspect: 1.5, heightFt: 30, notes: 'Small-bay flex with office build-out.' },
  { name: 'Bluff Spring Flex Center', address: '930 N Bluff Spring Ave, Chandler, AZ 85225', city: 'Chandler', state: 'AZ', market: 'Phoenix Metro', submarket: 'Southeast Valley', propertyType: 'Flex', sf: 98500, yearBuilt: 2016, clearHeightFt: 24, salePrice: 19200000, capRate: 0.058, closeDate: '2026-04-08', underContract: false, buyer: 'Tamsin Row Exchange, LLC', seller: 'Fennimore Industrial Holdings', source: 'Broker confirmation', capRateConfirmed: true, saleType: ARMS, occupancyAtSale: 0.95, x: 45, y: 33, stories: 1, aspect: 1.6, heightFt: 32, notes: 'Multi-tenant flex; size near the low end of the screen band.' },
  { name: 'Saltgrass Rio Industrial', address: '1720 W Saltgrass Rio Dr, Tempe, AZ 85281', city: 'Tempe', state: 'AZ', market: 'Phoenix Metro', submarket: 'Airport', propertyType: 'Industrial', sf: 145000, yearBuilt: 2013, clearHeightFt: 28, salePrice: 28100000, capRate: 0.057, closeDate: '2026-03-19', underContract: false, buyer: 'Wrenfield Advisors Fund IV', seller: 'Cobaltine Partners', source: 'Closing statement', capRateConfirmed: true, saleType: ARMS, occupancyAtSale: 0.98, x: 44, y: 50, stories: 1, aspect: 2.0, heightFt: 36, notes: 'Infill Tempe location with freeway frontage.' },
  { name: 'Juniper Rail Distribution', address: '4100 Juniper Rail Rd SW, Albuquerque, NM 87121', city: 'Albuquerque', state: 'NM', market: 'Albuquerque', submarket: 'Albuquerque West', propertyType: 'Industrial', sf: 118000, yearBuilt: 2010, clearHeightFt: 26, salePrice: 16000000, capRate: 0.0675, closeDate: '2026-03-05', underContract: false, buyer: 'Aldergrove Capital', seller: 'Quarrystone Pension Advisors', source: 'Recorded deed', capRateConfirmed: true, saleType: ARMS, occupancyAtSale: 0.91, x: 93, y: 95, stories: 1, aspect: 2.0, heightFt: 34, notes: 'Rail-served distribution.' },
  { name: 'Copperline Logistics Park Bldg B', address: '16800 W Copperline Pkwy, Goodyear, AZ 85338', city: 'Goodyear', state: 'AZ', market: 'Phoenix Metro', submarket: 'Southwest Valley', propertyType: 'Industrial', sf: 412000, yearBuilt: 2021, clearHeightFt: 40, salePrice: 61800000, capRate: 0.062, closeDate: '2026-02-26', underContract: false, buyer: 'Northgale Industrial Partners', seller: 'Ardent Yardworks Capital', source: 'Closing statement', capRateConfirmed: true, saleType: ARMS, occupancyAtSale: 1.0, x: 8, y: 47, stories: 1, aspect: 2.6, heightFt: 48, notes: 'Bulk single-tenant distribution.' },
  { name: 'Dry Creek Industrial Flats', address: '8850 E Dry Creek Flats Rd, Mesa, AZ 85207', city: 'Mesa', state: 'AZ', market: 'Phoenix Metro', submarket: 'Southeast Valley', propertyType: 'Industrial', sf: 109000, yearBuilt: 2009, clearHeightFt: 24, salePrice: 18300000, capRate: 0.06, closeDate: '2026-02-11', underContract: false, buyer: 'Sorrelwood Capital', seller: 'Private individual (name withheld)', source: 'Buyer-side confirmation', capRateConfirmed: false, saleType: ARMS, occupancyAtSale: 0.85, x: 72, y: 41, stories: 1, aspect: 1.8, heightFt: 32, notes: 'Cap rate reported by buyer only; not independently confirmed.' },
  { name: 'Larkhaven Loop Commerce', address: '7300 N Larkhaven Loop, Glendale, AZ 85307', city: 'Glendale', state: 'AZ', market: 'Phoenix Metro', submarket: 'Northwest Valley', propertyType: 'Industrial', sf: 156000, yearBuilt: 2014, clearHeightFt: 30, salePrice: 27000000, capRate: 0.06, closeDate: '2025-11-18', underContract: false, buyer: 'Pellham Ridge Family Office', seller: 'Sorrelwood Capital', source: 'Recorded deed', capRateConfirmed: true, saleType: ARMS, occupancyAtSale: 0.96, x: 22, y: 66, stories: 1, aspect: 2.0, heightFt: 38, notes: 'West Valley benchmark.' },
  { name: 'Tarmac View Distribution Annex', address: '4020 E Tarmac View Rd, Phoenix, AZ 85034', city: 'Phoenix', state: 'AZ', market: 'Phoenix Metro', submarket: 'Airport', propertyType: 'Industrial', sf: 188000, yearBuilt: 2012, clearHeightFt: 30, salePrice: 35200000, capRate: 0.0565, closeDate: '2025-10-02', underContract: false, buyer: 'Northgale Industrial Partners', seller: 'Briarcliff Point Owner, LLC', source: 'Closing statement', capRateConfirmed: true, saleType: ARMS, occupancyAtSale: 1.0, x: 35, y: 52, stories: 1, aspect: 2.0, heightFt: 38, notes: 'Airport submarket, closed more than 12 months before the demo date.' },
];

const SEED_NAMES = new Set(SEED_SALE_COMPS.map((s) => s.name));

export const salesComps = SALE_COMP_ROWS.map((r, i) => {
  const comp = {
    id: i + 1,
    ...r,
    status: r.underContract ? 'Under contract' : 'Closed',
    armsLength: r.saleType === ARMS,
    pricePerSf: round(r.salePrice / r.sf, 2),
    pricePerUnit: r.units ? Math.round(r.salePrice / r.units) : null,
    seed: SEED_NAMES.has(r.name),
    gridPlacement: r.market === 'Phoenix Metro' ? 'relative' : 'edge marker',
    priceBasis: r.underContract ? 'Contract price (not closed)' : 'Recorded or confirmed closed price',
  };
  comp.dataQuality = dataQualityScore(comp);
  return { ...comp, ...footprintGeometry(r.sf, r.stories, r.aspect, r.heightFt) };
});

// ---- 1.7 Comp screen: 21 to 6 -------------------------------------------------

/** Submarket adjacency used by the geography screen. */
export const SUBMARKET_ADJACENCY = {
  'Southeast Valley': ['Airport', 'Scottsdale Airpark', 'Pinal County'],
  Airport: ['Southeast Valley', 'Southwest Valley', 'Scottsdale Airpark', 'Central Phoenix'],
  'Southwest Valley': ['Airport', 'Northwest Valley', 'Central Phoenix'],
  'Northwest Valley': ['Southwest Valley', 'Central Phoenix'],
  'Scottsdale Airpark': ['Southeast Valley', 'Airport', 'North Phoenix'],
};

export const DEFAULT_SCREEN_CRITERIA = {
  asOf: DEMO_DATE,
  propertyTypes: ['Industrial', 'Flex'],
  maxMonthsSinceClose: 12,
  includeUnderContract: true,
  sizeMinRatio: 0.5,
  sizeMaxRatio: 2.0,
  geography: 'Same or adjacent submarket',
  requireArmsLength: true,
  minDataQuality: 3,
  maxSelected: 6,
  pinUnderContract: true,
  scoreWeights: { size: 40, recency: 25, location: 20, quality: 15 },
  adjacentLocationFactor: 0.6,
};

/**
 * Similarity score (0 to 100) used to rank comps that pass every hard screen.
 *   size     = 1 - |ln(compSF / subjectSF)| / ln(band limit), floored at 0
 *   recency  = 1 - monthsSinceClose / maxMonths (under contract = 1)
 *   location = 1 same submarket, adjacentLocationFactor if adjacent
 *   quality  = dataQuality / 5
 *   score    = sum(weight x component)
 */
function similarityScore(comp, subj, c, adjacent) {
  const ratio = comp.sf / subj.rentableSf;
  const band = ratio >= 1 ? Math.log(c.sizeMaxRatio) : Math.log(1 / c.sizeMinRatio);
  const size = clamp(1 - Math.abs(Math.log(ratio)) / band, 0, 1);
  const monthsAgo = comp.underContract ? 0 : daysBetween(comp.closeDate, c.asOf) / 30.4375;
  const recency = clamp(1 - monthsAgo / c.maxMonthsSinceClose, 0, 1);
  const location = comp.submarket === subj.submarket ? 1 : adjacent.includes(comp.submarket) ? c.adjacentLocationFactor : 0;
  const quality = comp.dataQuality / 5;
  const w = c.scoreWeights;
  const breakdown = {
    size: round(w.size * size, 2),
    recency: round(w.recency * recency, 2),
    location: round(w.location * location, 2),
    quality: round(w.quality * quality, 2),
  };
  return { score: round(breakdown.size + breakdown.recency + breakdown.location + breakdown.quality, 2), breakdown, monthsSinceClose: round(monthsAgo, 2) };
}

/**
 * Deterministic sequential screen. Each comp is excluded at the first criterion it
 * fails, with a reason. Survivors are ranked by similarity score; under-contract
 * survivors are pinned into the final set when pinUnderContract is true.
 * Returns { selected, excluded: [{ comp, step, criterion, reason }], funnel }.
 */
export function screenComps(comps = salesComps, subj = subject, criteria = DEFAULT_SCREEN_CRITERIA) {
  const c = { ...DEFAULT_SCREEN_CRITERIA, ...criteria, scoreWeights: { ...DEFAULT_SCREEN_CRITERIA.scoreWeights, ...(criteria.scoreWeights || {}) } };
  const cutoff = addMonths(c.asOf, -c.maxMonthsSinceClose);
  const minSf = Math.round(subj.rentableSf * c.sizeMinRatio);
  const maxSf = Math.round(subj.rentableSf * c.sizeMaxRatio);
  const adjacent = SUBMARKET_ADJACENCY[subj.submarket] || [];

  const steps = [
    {
      key: 'propertyType',
      label: 'Property type',
      rule: `Type is ${c.propertyTypes.join(' or ')}`,
      test: (x) => (c.propertyTypes.includes(x.propertyType) ? null : `Property type ${x.propertyType} is outside the ${c.propertyTypes.join(' or ')} screen`),
    },
    {
      key: 'recency',
      label: 'Recency',
      rule: `Closed on or after ${cutoff} (within ${c.maxMonthsSinceClose} months of ${c.asOf})${c.includeUnderContract ? ', or under contract' : ''}`,
      test: (x) => {
        if (x.underContract) return c.includeUnderContract ? null : 'Under-contract comps excluded by criteria';
        if (x.closeDate < cutoff) return `Closed ${x.closeDate}, more than ${c.maxMonthsSinceClose} months before ${c.asOf}`;
        if (x.closeDate > c.asOf) return `Close date ${x.closeDate} is after the as-of date`;
        return null;
      },
    },
    {
      key: 'size',
      label: 'Size band',
      rule: `${withCommas(minSf)} to ${withCommas(maxSf)} SF (${c.sizeMinRatio}x to ${c.sizeMaxRatio}x subject)`,
      test: (x) => {
        if (x.sf < minSf) return `${withCommas(x.sf)} SF is below ${c.sizeMinRatio}x subject (${withCommas(minSf)} SF)`;
        if (x.sf > maxSf) return `${withCommas(x.sf)} SF is above ${c.sizeMaxRatio}x subject (${withCommas(maxSf)} SF)`;
        return null;
      },
    },
    {
      key: 'geography',
      label: 'Geography',
      rule: `${subj.submarket} or adjacent (${adjacent.join(', ')})`,
      test: (x) => (x.submarket === subj.submarket || adjacent.includes(x.submarket) ? null : `${x.submarket} (${x.city}, ${x.state}) is not the same as or adjacent to ${subj.submarket}`),
    },
    {
      key: 'armsLength',
      label: "Arm's-length",
      rule: c.requireArmsLength ? "Arm's-length single-asset sale" : 'Not applied',
      test: (x) => (!c.requireArmsLength || x.armsLength ? null : `Not an arm's-length single-asset price (${x.saleType})`),
    },
    {
      key: 'dataQuality',
      label: 'Data quality',
      rule: `Data quality score of at least ${c.minDataQuality} of 5`,
      test: (x) => (x.dataQuality >= c.minDataQuality ? null : `Data quality ${x.dataQuality} of 5 is below the minimum of ${c.minDataQuality} (${x.source}${x.capRateConfirmed ? '' : ', cap rate unconfirmed'})`),
    },
  ];

  let pool = comps.slice();
  const excluded = [];
  const funnel = [{ step: 0, key: 'universe', label: 'Comp universe', rule: 'All comps supplied', before: pool.length, excludedCount: 0, remaining: pool.length }];
  steps.forEach((s, i) => {
    const keep = [];
    for (const comp of pool) {
      const reason = s.test(comp);
      if (reason) excluded.push({ comp, step: i + 1, criterion: s.label, reason });
      else keep.push(comp);
    }
    funnel.push({ step: i + 1, key: s.key, label: s.label, rule: s.rule, before: pool.length, excludedCount: pool.length - keep.length, remaining: keep.length });
    pool = keep;
  });

  // Final step: rank survivors and keep the top maxSelected.
  const scored = pool.map((comp) => ({ comp, ...similarityScore(comp, subj, c, adjacent) }));
  scored.sort((a, b) => {
    if (c.pinUnderContract && a.comp.underContract !== b.comp.underContract) return a.comp.underContract ? -1 : 1;
    return b.score - a.score || a.comp.id - b.comp.id;
  });
  const keepRows = scored.slice(0, c.maxSelected);
  const cutRows = scored.slice(c.maxSelected);
  const rankStep = steps.length + 1;
  cutRows.forEach((r) =>
    excluded.push({ comp: r.comp, step: rankStep, criterion: 'Similarity rank', reason: `Similarity score ${r.score.toFixed(1)} ranked below the top ${c.maxSelected}` })
  );
  funnel.push({
    step: rankStep,
    key: 'similarityRank',
    label: 'Similarity rank',
    rule: `Top ${c.maxSelected} by similarity score (weights size ${c.scoreWeights.size}, recency ${c.scoreWeights.recency}, location ${c.scoreWeights.location}, quality ${c.scoreWeights.quality})${c.pinUnderContract ? '; under-contract comps pinned' : ''}`,
    before: pool.length,
    excludedCount: cutRows.length,
    remaining: keepRows.length,
  });

  const selected = keepRows
    .slice()
    .sort((a, b) => b.score - a.score || a.comp.id - b.comp.id)
    .map((r, idx) => ({
      ...r.comp,
      rank: idx + 1,
      similarityScore: r.score,
      scoreBreakdown: r.breakdown,
      monthsSinceClose: r.monthsSinceClose,
      indicatedValue: Math.round(r.comp.pricePerSf * subj.rentableSf),
      flag: r.comp.underContract ? 'Under contract: contract price, not a closed sale' : null,
    }));

  excluded.sort((a, b) => a.step - b.step || a.comp.id - b.comp.id);
  const { asOf, ...criteriaOut } = c;
  return {
    asOf,
    criteria: { ...criteriaOut, cutoffDate: cutoff, sizeBandSf: [minSf, maxSf], adjacentSubmarkets: adjacent },
    subjectRef: { name: subj.name, rentableSf: subj.rentableSf, submarket: subj.submarket },
    funnel,
    selected,
    excluded,
    counts: { universe: comps.length, selected: selected.length, excluded: excluded.length, underContractSelected: selected.filter((s) => s.underContract).length },
  };
}

// ---- 1.8 Price per SF tint (map and aerial) ---------------------------------

/** Five-step ramp from navy (lowest $/SF) to copper (highest $/SF). */
export const TINT_RAMP = ['#1F2A44', '#3E5674', '#7D8B99', '#C2915F', '#B4622A'];

/**
 * Quintile buckets on price per SF. Breaks are the 20th, 40th, 60th, and 80th
 * percentiles (linear interpolation, rounded to cents). bucket = 1 + number of
 * breaks strictly below the value, so bucket 1 includes the minimum.
 */
export function pricePerSfTint(comps = salesComps, ramp = TINT_RAMP) {
  const values = comps.map((c) => c.pricePerSf);
  const sorted = values.slice().sort((a, b) => a - b);
  const breaks = [0.2, 0.4, 0.6, 0.8].map((p) => round(quantile(sorted, p), 2));
  const bucketOf = (v) => 1 + breaks.filter((b) => v > b).length;
  const items = comps.map((c) => {
    const bucket = bucketOf(c.pricePerSf);
    return { id: c.id, name: c.name, pricePerSf: c.pricePerSf, bucket, color: ramp[bucket - 1] };
  });
  const edges = [sorted[0], ...breaks, sorted[sorted.length - 1]];
  const legend = ramp.map((color, i) => ({
    bucket: i + 1,
    color,
    min: edges[i],
    max: edges[i + 1],
    minExclusive: i > 0,
    count: items.filter((it) => it.bucket === i + 1).length,
    label: `${i === 0 ? '' : 'Over '}${fmtUsd2(edges[i])} to ${fmtUsd2(edges[i + 1])} per SF`,
  }));
  return { method: 'Quintiles of price per SF (20/40/60/80th percentiles, linear interpolation)', breaks, items, legend };
}

// ---- 1.9 Pricing: direct cap, sales comparison, reconciliation ----------------

export const DEFAULT_PRICING_ASSUMPTIONS = {
  noiBasis: 'T12', // in-place trailing-12 NOI
  noiOverride: null,
  capRateMid: 0.06,
  capRateSpread: 0.0025, // low and high value scenarios at mid +/- 25 bps
  weights: { directCap: 0.6, salesComparison: 0.4 },
  salesRangePercentiles: [0.25, 0.75],
  roundPointTo: 100000,
  roundRangeTo: 100000,
  sensitivityCapStep: 0.0025,
  sensitivityCapSteps: 2, // +/- 50 bps in 25 bps steps
  sensitivityNoiChanges: [-0.05, -0.025, 0, 0.025, 0.05],
};

/**
 * Valuation.
 *   Direct cap:        V = NOI / cap at mid + spread (low value), mid, mid - spread (high value)
 *   Sales comparison:  V = $/SF statistic of selected comps x subject SF
 *                      (low = 25th pct, mid = median, high = 75th pct; mean reported)
 *   Reconciled:        V = wDC x V_dc + wSC x V_sc for each of low, mid, high
 *   Point value:       reconciled mid rounded to the nearest $100,000
 *   Implied cap:       NOI / point;  implied $/SF: point / subject SF
 */
export function pricing(subj = subject, selected = null, assumptions = DEFAULT_PRICING_ASSUMPTIONS) {
  const a = { ...DEFAULT_PRICING_ASSUMPTIONS, ...assumptions, weights: { ...DEFAULT_PRICING_ASSUMPTIONS.weights, ...(assumptions.weights || {}) } };
  const comps = selected == null ? screenComps(salesComps, subj).selected : Array.isArray(selected) ? selected : selected.selected;
  const noi = a.noiOverride ?? subj.t12.totals.noi;
  const sf = subj.rentableSf;
  const wSum = a.weights.directCap + a.weights.salesComparison;
  const wDc = a.weights.directCap / wSum;
  const wSc = a.weights.salesComparison / wSum;

  // Direct capitalization
  const capLowValue = round(a.capRateMid + a.capRateSpread, 6);
  const capHighValue = round(a.capRateMid - a.capRateSpread, 6);
  const dc = { low: noi / capLowValue, mid: noi / a.capRateMid, high: noi / capHighValue };

  // Sales comparison
  const ppsf = comps.map((c) => c.pricePerSf);
  const stats = {
    min: Math.min(...ppsf),
    q1: quantile(ppsf, a.salesRangePercentiles[0]),
    median: median(ppsf),
    mean: mean(ppsf),
    q3: quantile(ppsf, a.salesRangePercentiles[1]),
    max: Math.max(...ppsf),
  };
  const sc = { low: stats.q1 * sf, mid: stats.median * sf, high: stats.q3 * sf, mean: stats.mean * sf };
  const caps = comps.map((c) => c.capRate);

  // Reconciliation
  const recon = { low: wDc * dc.low + wSc * sc.low, mid: wDc * dc.mid + wSc * sc.mid, high: wDc * dc.high + wSc * sc.high };
  const point = roundTo(recon.mid, a.roundPointTo);
  const range = { low: roundTo(recon.low, a.roundRangeTo), high: roundTo(recon.high, a.roundRangeTo) };

  // Sensitivity: cap rate (rows) x NOI change (columns), each cell rounded to $100,000
  const capRates = [];
  for (let k = -a.sensitivityCapSteps; k <= a.sensitivityCapSteps; k++) capRates.push(round(a.capRateMid + k * a.sensitivityCapStep, 6));
  const noiValues = a.sensitivityNoiChanges.map((n) => Math.round(noi * (1 + n)));
  const sensitivity = {
    capRates,
    noiChanges: a.sensitivityNoiChanges,
    noiValues,
    rows: capRates.map((cap) => ({ capRate: cap, values: noiValues.map((n) => roundTo(n / cap, a.roundPointTo)) })),
    rounding: 'Each cell = NOI x (1 + change) / cap rate, rounded to the nearest $100,000',
  };

  return {
    noi,
    noiBasis: a.noiOverride != null ? 'Override' : `T12 (${subj.t12.period})`,
    rentableSf: sf,
    directCap: {
      capRates: { lowValue: capLowValue, mid: a.capRateMid, highValue: capHighValue },
      scenarios: [
        { label: 'Low value', capRate: capLowValue, value: Math.round(dc.low), pricePerSf: round(dc.low / sf, 2) },
        { label: 'Mid', capRate: a.capRateMid, value: Math.round(dc.mid), pricePerSf: round(dc.mid / sf, 2) },
        { label: 'High value', capRate: capHighValue, value: Math.round(dc.high), pricePerSf: round(dc.high / sf, 2) },
      ],
      low: Math.round(dc.low),
      mid: Math.round(dc.mid),
      high: Math.round(dc.high),
      capRateRationale: `Selected comp cap rates range ${fmtPct(Math.min(...caps))} to ${fmtPct(Math.max(...caps))} (median ${fmtPct(median(caps))}, mean ${fmtPct(mean(caps))}). Mid cap of ${fmtPct(a.capRateMid)} reflects in-place WALT of ${waltByRent(rentRoll).toFixed(1)} years and ${fmtPct(subj.occupancy, 1)} occupancy.`,
    },
    salesComparison: {
      comps: comps.map((c) => ({ id: c.id, name: c.name, pricePerSf: c.pricePerSf, capRate: c.capRate, underContract: !!c.underContract, indicatedValue: Math.round(c.pricePerSf * sf) })),
      pricePerSf: Object.fromEntries(Object.entries(stats).map(([k, v]) => [k, round(v, 2)])),
      capRate: { median: round(median(caps), 6), mean: round(mean(caps), 6) },
      low: Math.round(sc.low),
      mid: Math.round(sc.mid),
      high: Math.round(sc.high),
      medianValue: Math.round(sc.mid),
      meanValue: Math.round(sc.mean),
      method: 'No line-item adjustments; comparability is controlled by the screen. Mid uses the median $/SF; low and high use the 25th and 75th percentiles.',
    },
    reconciliation: {
      weights: { directCap: wDc, salesComparison: wSc },
      unrounded: { low: Math.round(recon.low), mid: Math.round(recon.mid), high: Math.round(recon.high) },
      range,
      low: range.low,
      mid: point,
      high: range.high,
      point,
      impliedCapRate: round(noi / point, 6),
      impliedPricePerSf: round(point / sf, 2),
      impliedCapRateRange: { atLow: round(noi / range.low, 6), atHigh: round(noi / range.high, 6) },
      impliedPricePerSfRange: { atLow: round(range.low / sf, 2), atHigh: round(range.high / sf, 2) },
      summary: `Reconciled value ${fmtMillions(range.low)} to ${fmtMillions(range.high)}; point ${fmtUsd(point)} (${fmtUsd2(point / sf)}/SF, ${fmtPct(noi / point)} implied cap). Weights: direct cap ${Math.round(wDc * 100)}%, sales comparison ${Math.round(wSc * 100)}%.`,
    },
    sensitivity,
    roundingRules: {
      pointValue: 'Nearest $100,000',
      rangeEndpoints: 'Nearest $100,000',
      sensitivityCells: 'Nearest $100,000',
      directCapAndSalesComparison: 'Nearest $1 (inputs to reconciliation are unrounded)',
      pricePerSf: 'Nearest $0.01',
      capRates: 'Fractions to 6 decimals (display to 2 decimals of a percent)',
    },
    assumptions: a,
  };
}

// ---- 1.10 Lease comps -----------------------------------------------------------

export const leaseComps = [
  { id: 'L1', name: 'Copper Park Flex', city: 'Mesa', state: 'AZ', market: 'Phoenix Metro', submarket: 'Southeast Valley', sf: 76800, rentPsf: 13.1, leaseType: 'NNN', tenant: 'Pallisade Robotics', leaseDate: '2026-09-15', termMonths: 64, escalationPct: 0.035, freeRentMonths: 4, tiPsf: 8.0, seed: true, source: 'Broker confirmation' },
  { id: 'L2', name: 'East Copper Distribution', city: 'Mesa', state: 'AZ', market: 'Phoenix Metro', submarket: 'Southeast Valley', sf: 120000, rentPsf: 12.65, leaseType: 'NNN', tenant: 'Rowan Hollis Distribution', leaseDate: '2026-07-01', termMonths: 84, escalationPct: 0.035, freeRentMonths: 3, tiPsf: 5.0, seed: true, source: 'Broker confirmation' },
  { id: 'L3', name: 'West Arch Commerce', city: 'Atlanta', state: 'GA', market: 'Atlanta', submarket: 'I-20 West', sf: 155000, rentPsf: 13.4, leaseType: 'NNN', tenant: 'Galebrook Home Goods', leaseDate: '2026-06-10', termMonths: 60, escalationPct: 0.04, freeRentMonths: 2, tiPsf: 4.5, seed: true, source: 'Broker confirmation' },
  { id: 'L4', name: 'Redtail Flex Suites', city: 'Mesa', state: 'AZ', market: 'Phoenix Metro', submarket: 'Southeast Valley', sf: 18400, rentPsf: 14.2, leaseType: 'NNN', tenant: 'Quillon Medical Devices', leaseDate: '2026-10-01', termMonths: 60, escalationPct: 0.04, freeRentMonths: 2, tiPsf: 12.0, seed: false, source: 'Closing statement' },
  { id: 'L5', name: 'Quail Run Logistics Bldg 2', city: 'Gilbert', state: 'AZ', market: 'Phoenix Metro', submarket: 'Southeast Valley', sf: 42000, rentPsf: 13.35, leaseType: 'NNN', tenant: 'Tinder Peak Outdoor Supply', leaseDate: '2026-08-01', termMonths: 62, escalationPct: 0.035, freeRentMonths: 2, tiPsf: 6.0, seed: false, source: 'Broker confirmation' },
  { id: 'L6', name: 'Cottonfield Commerce Bldg 2', city: 'Chandler', state: 'AZ', market: 'Phoenix Metro', submarket: 'Southeast Valley', sf: 65000, rentPsf: 12.9, leaseType: 'NNN', tenant: 'Brasswing HVAC Supply', leaseDate: '2026-05-15', termMonths: 60, escalationPct: 0.035, freeRentMonths: 3, tiPsf: 7.5, seed: false, source: 'Buyer-side confirmation' },
  { id: 'L7', name: 'Saltgrass Rio Flex', city: 'Tempe', state: 'AZ', market: 'Phoenix Metro', submarket: 'Airport', sf: 28500, rentPsf: 14.05, leaseType: 'NNN', tenant: 'Lumenfold Displays', leaseDate: '2026-04-01', termMonths: 48, escalationPct: 0.04, freeRentMonths: 1, tiPsf: 10.0, seed: false, source: 'Broker confirmation' },
  { id: 'L8', name: 'Sunpath Logistics', city: 'Mesa', state: 'AZ', market: 'Phoenix Metro', submarket: 'Southeast Valley', sf: 96000, rentPsf: 12.45, leaseType: 'NNN', tenant: 'Oriel Freight Systems', leaseDate: '2026-03-01', termMonths: 84, escalationPct: 0.035, freeRentMonths: 4, tiPsf: 4.0, seed: false, source: 'Recorded deed' },
  { id: 'L9', name: 'Hawes Crossing Trade Center', city: 'Mesa', state: 'AZ', market: 'Phoenix Metro', submarket: 'Southeast Valley', sf: 33000, rentPsf: 13.6, leaseType: 'NNN', tenant: 'Fernhollow Print Works', leaseDate: '2026-11-01', termMonths: 60, escalationPct: 0.04, freeRentMonths: 2, tiPsf: 9.0, seed: false, source: 'Broker confirmation' },
].map((l) => ({ ...l, annualRent: round(l.sf * l.rentPsf, 2), rentBasis: '$/SF/yr NNN, starting rate' }));

/** Summary statistics of lease comps in one market (default Phoenix Metro). */
export function leaseCompStats(comps = leaseComps, market = 'Phoenix Metro') {
  const rows = comps.filter((c) => c.market === market);
  const rents = rows.map((c) => c.rentPsf);
  return {
    market,
    count: rows.length,
    minRentPsf: Math.min(...rents),
    maxRentPsf: Math.max(...rents),
    medianRentPsf: round(median(rents), 2),
    meanRentPsf: round(mean(rents), 2),
    sfWeightedRentPsf: round(sum(rows.map((c) => c.rentPsf * c.sf)) / sum(rows.map((c) => c.sf)), 2),
    avgFreeRentMonths: round(mean(rows.map((c) => c.freeRentMonths)), 1),
    avgTiPsf: round(mean(rows.map((c) => c.tiPsf)), 2),
    inPlaceVsMedian: round(subject.avgInPlaceRentPsf / median(rents) - 1, 4),
  };
}

// ---- 1.11 Market overview (fictional statistics) --------------------------------

const MARKET_SERIES = {
  quarters: ['2024 Q4', '2025 Q1', '2025 Q2', '2025 Q3', '2025 Q4', '2026 Q1', '2026 Q2', '2026 Q3'],
  vacancyRate: [0.081, 0.089, 0.096, 0.102, 0.107, 0.109, 0.104, 0.098],
  askingRentPsfNnn: [12.05, 12.18, 12.3, 12.41, 12.52, 12.63, 12.77, 12.92],
  netAbsorptionSf: [1450000, 920000, 780000, 1060000, 640000, 910000, 1380000, 1620000],
  underConstructionSf: [6800000, 6150000, 5300000, 4450000, 3900000, 3150000, 2700000, 2350000],
  deliveriesSf: [2100000, 1850000, 1900000, 1700000, 1300000, 1150000, 980000, 760000],
};

function seriesSummary(arr, dp) {
  const last = arr[arr.length - 1];
  const prevYear = arr[arr.length - 5];
  const first = arr[0];
  const qoq = last - arr[arr.length - 2];
  return {
    current: last,
    yearOverYearChange: round(last - prevYear, dp),
    eightQuarterChange: round(last - first, dp),
    trend: qoq > 0 ? 'Rising' : qoq < 0 ? 'Falling' : 'Flat',
  };
}

export const marketOverview = {
  name: 'Southeast Valley Industrial Submarket',
  market: 'Phoenix Metro',
  asOfQuarter: '2026 Q3',
  note: 'Fictional demo statistics.',
  inventorySf: 98500000,
  ...MARKET_SERIES,
  summary: {
    vacancyRate: seriesSummary(MARKET_SERIES.vacancyRate, 4),
    askingRentPsfNnn: seriesSummary(MARKET_SERIES.askingRentPsfNnn, 2),
    netAbsorptionSf: { ...seriesSummary(MARKET_SERIES.netAbsorptionSf, 0), trailingFourQuarters: sum(MARKET_SERIES.netAbsorptionSf.slice(-4)) },
    underConstructionSf: seriesSummary(MARKET_SERIES.underConstructionSf, 0),
    deliveriesSf: { ...seriesSummary(MARKET_SERIES.deliveriesSf, 0), trailingFourQuarters: sum(MARKET_SERIES.deliveriesSf.slice(-4)) },
  },
  narrative: [
    'Vacancy peaked at 10.9% in 2026 Q1 after two years of speculative deliveries and has compressed for two consecutive quarters.',
    'The construction pipeline is down by about two thirds from its 2024 Q4 level, limiting new competitive supply through 2027.',
    'Asking rents have grown each quarter, up about 7% over eight quarters, with small-bay and flex product leading.',
  ],
};

// ---- 1.12 Buyer pool, marketing plan, advisory team -------------------------------

const BUYER_POOL_BASE = [
  { name: 'Granite Owl Capital Partners', type: 'Private equity', appetiteScore: 88, bidLowPct: 0.985, bidHighPct: 1.025, targetLeveredIrr: 0.13, recentActivityCompIds: [2], rationale: 'Active Southeast Valley flex buyer; closed Ocotillo Bend Business Park in Nov 2026 and seeks scale in the submarket.' },
  { name: 'Wrenfield Advisors Fund IV', type: 'Private equity', appetiteScore: 81, bidLowPct: 0.97, bidHighPct: 1.01, targetLeveredIrr: 0.14, recentActivityCompIds: [7, 16], rationale: 'Value-add mandate focused on mark-to-market rollover; two Phoenix acquisitions in 2026.' },
  { name: 'Corvane Industrial REIT', type: 'REIT', appetiteScore: 84, bidLowPct: 0.98, bidHighPct: 1.02, targetLeveredIrr: null, recentActivityCompIds: [1, 10], rationale: 'Under contract on Mesquite Hollow Commerce Center; prefers newer multi-tenant product with 28-foot plus clear height.' },
  { name: 'Bellmoor Logistics Trust', type: 'REIT', appetiteScore: 72, bidLowPct: 0.96, bidHighPct: 1.0, targetLeveredIrr: null, recentActivityCompIds: [4, 11], rationale: 'Core-plus Southwest buyer; underwrites conservatively on near-term rollover.' },
  { name: 'Thornbury 1031 Exchange, LLC', type: '1031 exchange', appetiteScore: 69, bidLowPct: 0.97, bidHighPct: 1.015, targetLeveredIrr: null, recentActivityCompIds: [6], rationale: 'Exchange capital with identified-property deadline; values stable NNN income.' },
  { name: 'Tamsin Row Exchange, LLC', type: '1031 exchange', appetiteScore: 63, bidLowPct: 0.95, bidHighPct: 0.99, targetLeveredIrr: null, recentActivityCompIds: [15], rationale: 'Smaller exchange buyer stretching on size; may need a financing contingency.' },
  { name: 'Sundial Fabrication Co.', type: 'User', appetiteScore: 52, bidLowPct: 0.94, bidHighPct: 0.98, targetLeveredIrr: null, recentActivityCompIds: [], rationale: 'Seeking an owner-occupied facility of 100,000 SF or more; would absorb suites as leases roll.' },
  { name: 'Halverine Precision Components', type: 'User', appetiteScore: 47, bidLowPct: 0.93, bidHighPct: 0.97, targetLeveredIrr: null, recentActivityCompIds: [], rationale: 'In-place tenant (Suite 100) exploring ownership to control expansion space.' },
];

/** Likely bid range = point value x bid percentages, rounded to the nearest $100,000. */
export function buyerBidRanges(buyers, pointValue) {
  return buyers.map((b) => ({
    ...b,
    likelyBidLow: roundTo(pointValue * b.bidLowPct, 100000),
    likelyBidHigh: roundTo(pointValue * b.bidHighPct, 100000),
    likelyBidLabel: `${fmtMillions(roundTo(pointValue * b.bidLowPct, 100000))} to ${fmtMillions(roundTo(pointValue * b.bidHighPct, 100000))}`,
  }));
}

let defaultBovCache = null;
/** Default screen and pricing, computed once (deterministic) and reused by Part 2. */
function defaultBov() {
  if (!defaultBovCache) {
    const screen = screenComps(salesComps, subject, DEFAULT_SCREEN_CRITERIA);
    const price = pricing(subject, screen.selected, DEFAULT_PRICING_ASSUMPTIONS);
    defaultBovCache = { screen, price };
  }
  return defaultBovCache;
}

export const buyerPool = buyerBidRanges(BUYER_POOL_BASE, defaultBov().price.reconciliation.point);

const MARKETING_LAUNCH_MONDAY = '2027-01-11';
const MARKETING_WEEKS = [
  { phase: 'Preparation', title: 'Finalize offering materials', tasks: ['Ownership approval of pricing guidance', 'Upload leases, T12, rent roll, survey, and Phase I to the data room', 'Finalize targeted buyer list of 420 contacts'], milestone: 'Launch approval from ownership', kpi: { confidentialityAgreements: 0, tours: 0, offers: 0 } },
  { phase: 'Launch', title: 'Market launch', tasks: ['Email teaser to targeted buyer list', 'Execute confidentiality agreements', 'Release offering memorandum and data room access'], milestone: 'Offering memorandum released', kpi: { confidentialityAgreements: 60, tours: 0, offers: 0 } },
  { phase: 'Tours', title: 'Property tours begin', tasks: ['Tours on Tuesdays and Thursdays', 'Lender introductions and financing guidance', 'Weekly activity report to ownership'], milestone: 'First tours completed', kpi: { confidentialityAgreements: 95, tours: 12, offers: 0 } },
  { phase: 'Diligence support', title: 'Buyer diligence support', tasks: ['Maintain data room Q and A log', 'Provide lease abstracts and CAM reconciliations', 'Second round of tours'], milestone: 'Q and A log current', kpi: { confidentialityAgreements: 115, tours: 22, offers: 0 } },
  { phase: 'Call for offers', title: 'Announce call for offers', tasks: ['Distribute offer guidelines and purchase agreement form', 'Collect pricing feedback from active groups', 'Confirm offer date with ownership'], milestone: 'Call-for-offers date set', kpi: { confidentialityAgreements: 125, tours: 28, offers: 0 } },
  { phase: 'Initial offers', title: 'Initial offers due', tasks: ['Initial offers due Wednesday at 5 pm local time', 'Offer matrix and buyer qualification review', 'Ownership call to select finalists'], milestone: 'Finalists selected', kpi: { confidentialityAgreements: 130, tours: 30, offers: 9 } },
  { phase: 'Best and final', title: 'Best and final round', tasks: ['Finalist interviews and site visits', 'Best and final offers due', 'Verify equity and debt sources for finalists'], milestone: 'Best and final offers received', kpi: { confidentialityAgreements: 130, tours: 32, offers: 4 } },
  { phase: 'Selection', title: 'Buyer selection', tasks: ['Select buyer and negotiate letter of intent', 'Circulate purchase agreement draft', 'Open escrow and set diligence calendar'], milestone: 'Letter of intent executed', kpi: { confidentialityAgreements: 130, tours: 32, offers: 1 } },
];

export const marketingPlan = MARKETING_WEEKS.map((w, i) => ({
  week: i + 1,
  start: addDays(MARKETING_LAUNCH_MONDAY, 7 * i),
  end: addDays(MARKETING_LAUNCH_MONDAY, 7 * i + 4),
  ...w,
}));

export const advisoryTeam = [
  { name: 'Marisol Vandeberg', title: 'Executive Managing Director, Industrial Capital Markets', role: 'Lead advisor and pricing', yearsExperience: 19, phone: '(480) 555-0142', email: 'mvandeberg@blackwaterpartners.example', office: 'Phoenix' },
  { name: 'Theo Ashgrove', title: 'Senior Director, Industrial Capital Markets', role: 'Buyer outreach and tours', yearsExperience: 11, phone: '(480) 555-0167', email: 'tashgrove@blackwaterpartners.example', office: 'Phoenix' },
  { name: 'Priya Kallendar', title: 'Senior Financial Analyst', role: 'Underwriting, comps, and data room', yearsExperience: 5, phone: '(480) 555-0189', email: 'pkallendar@blackwaterpartners.example', office: 'Phoenix' },
];

// ---- 1.13 BOV self test ----------------------------------------------------------

/** Remaining days from DEMO_DATE to each expiry, counted by hand on a calendar. */
const HAND_COUNTED_DAYS = {
  100: 810, // 2026-12-11 to 2029-02-28: 365 + 366 + 79
  200: 1662, // to 2031-06-30: 1461 + 201
  300: 385, // to 2027-12-31: 365 + 20
  400: 1206, // to 2030-03-31: 1096 + 110
  500: 659, // to 2028-09-30: 365 + 294
  600: 2243, // to 2033-01-31: 2192 + 51
};
const HAND_WALT_BY_RENT = 3.1169; // 2,407,552,200 rent-days / 2,114,800 / 365.25
const HAND_WALT_BY_SF = 3.056; // 193,105,500 SF-days / 173,000 / 365.25

export function bovSelfTest() {
  const checks = [];
  const add = (check, pass, detail = '') => checks.push({ check, pass: !!pass, detail });
  const t = subject.t12;

  for (const k of ['revenue', 'recoveries', 'opex', 'noi']) {
    const s = sum(t.months.map((m) => m[k]));
    add(`T12 ${k} annual total ties to the 12 monthly lines`, t.months.length === 12 && s === t.totals[k], `${fmtUsd(s)} vs ${fmtUsd(t.totals[k])}`);
  }
  add('T12 monthly NOI = revenue + recoveries - opex in every month', t.months.every((m) => m.noi === m.revenue + m.recoveries - m.opex));
  add('T12 monthly opex equals the sum of its detail lines', t.months.every((m) => m.opex === sum(Object.values(m.opexDetail))));

  // WALT versus a hand computation
  const occ = rentRoll.filter(isOccupied);
  add('Expiry day counts match hand-counted days and an independent civil-calendar algorithm', occ.every((r) => daysBetween(DEMO_DATE, r.expiry) === HAND_COUNTED_DAYS[r.suite] && daysFromCivil(r.expiry) - daysFromCivil(DEMO_DATE) === HAND_COUNTED_DAYS[r.suite]));
  const handRent = sum(occ.map((r) => r.annualRent * HAND_COUNTED_DAYS[r.suite])) / sum(occ.map((r) => r.annualRent)) / 365.25;
  const handSf = sum(occ.map((r) => r.sf * HAND_COUNTED_DAYS[r.suite])) / sum(occ.map((r) => r.sf)) / 365.25;
  const wr = waltByRent(rentRoll, DEMO_DATE);
  const ws = waltBySf(rentRoll, DEMO_DATE);
  add('WALT by rent matches hand computation', Math.abs(wr - handRent) < 1e-9 && Math.abs(wr - HAND_WALT_BY_RENT) < 0.0005, `${wr.toFixed(4)} years vs hand ${HAND_WALT_BY_RENT}`);
  add('WALT by SF matches hand computation', Math.abs(ws - handSf) < 1e-9 && Math.abs(ws - HAND_WALT_BY_SF) < 0.0005, `${ws.toFixed(4)} years vs hand ${HAND_WALT_BY_SF}`);

  // Rent roll and rollover integrity
  add('Rent roll SF sums to rentable SF', sum(rentRoll.map((r) => r.sf)) === subject.rentableSf);
  const ro = rolloverSchedule(rentRoll, DEMO_DATE);
  add('Rollover SF plus vacant SF equals rentable SF', sum(ro.rows.map((r) => r.sfExpiring)) + ro.vacant.sf === subject.rentableSf);

  // Comp universe
  const ids = salesComps.map((c) => c.id).sort((a, b) => a - b);
  add('Comp universe has exactly 21 comps with ids 1 to 21', salesComps.length === 21 && ids.every((id, i) => id === i + 1));
  const seedsOk = SEED_SALE_COMPS.every((s) => {
    const c = salesComps.find((x) => x.name === s.name);
    return c && c.closeDate === s.closeDate && c.city === s.city && c.salePrice === s.salePrice && Math.abs(c.capRate - s.capRate) < 1e-9 && (s.units ? c.units === s.units : c.sf === s.sf);
  });
  add('All six seed comps are present with their published values', seedsOk);
  add('Exactly one comp in the universe is under contract', salesComps.filter((c) => c.underContract).length === 1);
  add('Every sale comp has an allowed source', salesComps.every((c) => ALLOWED_SOURCES.includes(c.source)));
  add('Every lease comp has an allowed source', leaseComps.every((c) => ALLOWED_SOURCES.includes(c.source)) && leaseComps.length >= 8);
  add('Price per SF equals price / SF for every comp', salesComps.every((c) => Math.abs(c.pricePerSf - c.salePrice / c.sf) < 0.005));

  // Screen
  const scr = screenComps(salesComps, subject, DEFAULT_SCREEN_CRITERIA);
  add('Screen selects exactly 6 comps', scr.selected.length === 6);
  const uc = scr.selected.filter((c) => c.underContract);
  add('The under-contract comp survives into the selected 6 and is flagged', uc.length === 1 && !!uc[0].flag);
  add('Every exclusion has a reason; selected + excluded = universe', scr.excluded.every((e) => e.reason && e.reason.length > 0) && scr.selected.length + scr.excluded.length === salesComps.length);
  add('Funnel counts are consistent at every step', scr.funnel.every((f, i) => i === 0 || (f.before === scr.funnel[i - 1].remaining && f.remaining === f.before - f.excludedCount)));

  // Pricing
  const pr = pricing(subject, scr.selected, DEFAULT_PRICING_ASSUMPTIONS);
  const r = pr.reconciliation;
  add('Reconciled value range ordering low < mid < high', r.low < r.mid && r.mid < r.high, `${fmtUsd(r.low)} < ${fmtUsd(r.mid)} < ${fmtUsd(r.high)}`);
  add('Direct cap and sales comparison ordering low < mid < high', pr.directCap.low < pr.directCap.mid && pr.directCap.mid < pr.directCap.high && pr.salesComparison.low < pr.salesComparison.mid && pr.salesComparison.mid < pr.salesComparison.high);
  add('Point value is rounded to the nearest $100,000', r.point % 100000 === 0);
  const center = pr.sensitivity.rows[Math.floor(pr.sensitivity.rows.length / 2)].values[Math.floor(pr.sensitivity.noiChanges.length / 2)];
  add('Sensitivity center cell equals direct cap mid rounded to $100,000', center === roundTo(pr.directCap.mid, 100000));
  add('Implied cap rate = NOI / point value', Math.abs(r.impliedCapRate - pr.noi / r.point) < 1e-6);

  // Tint
  const tint = pricePerSfTint(salesComps);
  add('Tint assigns every comp to one of 5 buckets with a 5-entry legend', tint.items.length === salesComps.length && tint.items.every((i) => i.bucket >= 1 && i.bucket <= 5) && tint.legend.length === 5 && sum(tint.legend.map((l) => l.count)) === salesComps.length);

  // Text hygiene
  const hits = findForbiddenText({ subject, rentRoll, salesComps, leaseComps, marketOverview, buyerPool, marketingPlan, advisoryTeam, scr, pr, tint });
  add('No em dashes, en dashes, or emojis in any BOV text string', hits.length === 0, hits.slice(0, 3).join(', '));

  return checks;
}

// ===========================================================================
// PART 2: INSTITUTIONAL PPM BUILDER
// ===========================================================================

// ---- 2.1 Offering terms -----------------------------------------------------------

export const BASE_TERMS = {
  fundName: 'Blackwater Southwest Industrial Fund III, LP',
  generalPartner: 'Blackwater SWIF III GP, LLC',
  sponsor: 'Blackwater Partners Investment Management, LLC',
  propertyManager: 'Blackwater Property Services, LLC (sponsor affiliate)',
  investment: 'Acquisition of Copper Ridge Commerce Center, Mesa, AZ (186,000 SF multi-tenant industrial and flex)',
  structure: 'Single-asset Delaware limited partnership',
  minimumCommitment: 250000,
  preferredReturn: 0.08,
  prefCompounding: 'Cumulative, compounded annually',
  fees: {
    acquisitionFeePct: 0.01,
    acquisitionFeeBasis: 'Gross purchase price, paid at closing',
    assetManagementFeePct: 0.01,
    assetManagementFeeBasis: 'LP contributed equity, per year, paid annually from operating cash flow',
    dispositionFeePct: 0.0075,
    dispositionFeeBasis: 'Gross sale price, paid at closing of the sale',
  },
  waterfallTiers: [
    { tier: 1, label: 'Return of capital plus 8% preferred return', hurdleIrr: 0.08, investorShare: 1.0, gpPromoteShare: 0.0 },
    { tier: 2, label: '80/20 split until investors reach a 15% IRR', hurdleIrr: 0.15, investorShare: 0.8, gpPromoteShare: 0.2 },
    { tier: 3, label: '70/30 split thereafter', hurdleIrr: null, investorShare: 0.7, gpPromoteShare: 0.3 },
  ],
  waterfallNotes: 'Investors are the LPs and the GP co-investment, pari passu by capital. Hurdles are tracked as IRR hurdle balances compounded annually. No GP catch-up.',
  gpCoInvestPct: 0.05,
  holdPeriodYears: 5,
  targetClosing: '2027-04-01',
  distributionFrequency: 'Modeled annually in arrears; quarterly distributions expected in practice',
  investorEligibility: 'Accredited investors only',
  offeringType: 'Private placement under an exemption from securities registration (fictional demo)',
  reporting: 'Quarterly investor reports, annual audited financial statements, Schedule K-1 targeted by March 31',
  liquidity: 'No redemption rights; transfers require GP consent',
};

// ---- 2.2 Underwriting assumptions --------------------------------------------------

export const DEFAULT_PPM_ASSUMPTIONS = {
  closeDate: '2027-04-01',
  holdYears: 5,
  purchasePrice: null, // null = BOV reconciled point value
  closingCostPct: 0.01, // title, escrow, legal, diligence
  capexReserve: 1350000, // funded at closing; pays capex, TI, and leasing commissions until used
  initialCapexProgram: 450000, // roof coating, parking lot, LED retrofit
  initialCapexMonths: 6,
  workingCapitalMin: 250000,
  equityRoundTo: 100000, // LP equity raise rounded up; working capital absorbs the excess
  loan: {
    lender: 'Valcourt Ridge Bank, N.A.',
    ltv: 0.6,
    rate: 0.0585,
    amortYears: 30,
    ioMonths: 24,
    termYears: 7,
    originationFeePct: 0.01,
    thirdPartyCosts: 95000,
    roundTo: 10000,
    prepayment: 'Prepayable at par after month 48 (no penalty at the modeled month-60 exit)',
  },
  marketRentPsf: 13.25, // $/SF/yr NNN as of the demo date
  marketRentBaseDate: DEMO_DATE,
  marketRentGrowth: 0.035,
  newLeaseEscalation: 0.035,
  newLeaseTermYears: 5,
  renewalProbability: 0.7,
  downtimeMonths: 6,
  tiRenewalPsf: 3.0,
  tiNewPsf: 10.0,
  lcRenewalPct: 0.03,
  lcNewPct: 0.06,
  vacantLeaseUp: { suite: '700', commencementMonth: 6, termYears: 7, tiPsf: 15.0, lcPct: 0.06 },
  creditLossPct: 0.01,
  opexGrowth: 0.03,
  managementFeePct: 0.03,
  capitalReservePsf: 0.15,
  exitCap: 0.0625,
  saleCostPct: 0.015,
};

function mergePpm(a = {}) {
  return {
    ...DEFAULT_PPM_ASSUMPTIONS,
    ...a,
    loan: { ...DEFAULT_PPM_ASSUMPTIONS.loan, ...(a.loan || {}) },
    vacantLeaseUp: { ...DEFAULT_PPM_ASSUMPTIONS.vacantLeaseUp, ...(a.vacantLeaseUp || {}) },
  };
}

// ---- 2.3 Sources and uses ------------------------------------------------------------

/**
 * Sources and uses, whole dollars, sources equal uses to the dollar.
 *   loan            = round(price x LTV, $10,000)
 *   required equity = fixed uses + minimum working capital - loan
 *   LP equity       = ceil(required equity x (1 - GP%), $100,000)
 *   GP co-invest    = round(LP equity x GP% / (1 - GP%))       (5% of total equity)
 *   working capital = loan + LP + GP - fixed uses              (plug, at least the minimum)
 */
export function sourcesAndUses(assumptions = DEFAULT_PPM_ASSUMPTIONS, baseTerms = BASE_TERMS) {
  const A = mergePpm(assumptions);
  const purchasePrice = A.purchasePrice ?? defaultBov().price.reconciliation.point;
  const loanAmount = roundTo(purchasePrice * A.loan.ltv, A.loan.roundTo);
  const closingCosts = Math.round(purchasePrice * A.closingCostPct);
  const acquisitionFee = Math.round(purchasePrice * baseTerms.fees.acquisitionFeePct);
  const capexReserve = A.capexReserve;
  const financingCosts = Math.round(loanAmount * A.loan.originationFeePct) + A.loan.thirdPartyCosts;
  const fixedUses = purchasePrice + closingCosts + acquisitionFee + capexReserve + financingCosts;
  const requiredEquity = fixedUses + A.workingCapitalMin - loanAmount;
  const gpPct = baseTerms.gpCoInvestPct;
  const lpEquity = ceilTo(requiredEquity * (1 - gpPct), A.equityRoundTo);
  const gpCoInvest = Math.round((lpEquity * gpPct) / (1 - gpPct));
  const totalEquity = lpEquity + gpCoInvest;
  const workingCapital = loanAmount + totalEquity - fixedUses;

  const sourcesRaw = [
    { key: 'seniorLoan', label: `Senior loan (${A.loan.lender}, ${fmtPct(A.loan.ltv, 0)} LTV, ${fmtPct(A.loan.rate)} fixed)`, amount: loanAmount },
    { key: 'lpEquity', label: 'LP equity', amount: lpEquity },
    { key: 'gpCoInvest', label: `GP co-investment (${fmtPct(gpPct, 0)} of equity)`, amount: gpCoInvest },
  ];
  const usesRaw = [
    { key: 'purchasePrice', label: 'Purchase price', amount: purchasePrice },
    { key: 'closingCosts', label: `Closing costs (${fmtPct(A.closingCostPct, 2)} of price)`, amount: closingCosts },
    { key: 'acquisitionFee', label: `Acquisition fee (${fmtPct(baseTerms.fees.acquisitionFeePct, 2)} of price)`, amount: acquisitionFee },
    { key: 'capexReserve', label: 'Capex, TI, and leasing reserve', amount: capexReserve },
    { key: 'financingCosts', label: `Financing costs (${fmtPct(A.loan.originationFeePct, 2)} origination plus ${fmtUsd(A.loan.thirdPartyCosts)} third-party)`, amount: financingCosts },
    { key: 'workingCapital', label: 'Working capital reserve', amount: workingCapital },
  ];
  const totalSources = sum(sourcesRaw.map((s) => s.amount));
  const totalUses = sum(usesRaw.map((u) => u.amount));
  const withPct = (rows, total) => rows.map((r) => ({ ...r, pctOfTotal: round(r.amount / total, 4) }));
  return {
    sources: withPct(sourcesRaw, totalSources),
    uses: withPct(usesRaw, totalUses),
    totalSources,
    totalUses,
    balanced: totalSources === totalUses,
    purchasePrice,
    purchasePricePsf: round(purchasePrice / subject.rentableSf, 2),
    loanAmount,
    lpEquity,
    gpCoInvest,
    totalEquity,
    closingCosts,
    acquisitionFee,
    capexReserve,
    financingCosts,
    workingCapital,
    requiredEquityBeforeRounding: requiredEquity,
    goingInCapRateT12: round(subject.t12.totals.noi / purchasePrice, 6),
    notes: `Purchase price equals the BOV reconciled point value. LP equity is rounded up to the nearest ${fmtUsd(A.equityRoundTo)}; the excess funds working capital, so sources equal uses to the dollar.`,
  };
}

/** Terms with the offering size and capital accounts filled in from sources and uses. */
export function buildTerms(su = sourcesAndUses(), baseTerms = BASE_TERMS) {
  return {
    ...baseTerms,
    offeringSize: su.lpEquity,
    offeringSizeLabel: `${fmtUsd(su.lpEquity)} of limited partnership interests`,
    capital: { lp: su.lpEquity, gpCoInvest: su.gpCoInvest, total: su.totalEquity },
  };
}

// ---- 2.4 Projections -------------------------------------------------------------------

function marketRentAt(iso, A) {
  return round(A.marketRentPsf * (1 + A.marketRentGrowth) ** yearsBetween(A.marketRentBaseDate, iso), 2);
}

/**
 * Monthly schedule for one suite from the close date over H months.
 * In-place leases pay contract rent (with anniversary escalations) through expiry.
 * At each expiry the suite rolls to market rent at that date, escalating annually:
 *   expected-value downtime: for the first downtimeMonths after a roll, rent and
 *   occupied SF are multiplied by the renewal probability p
 *   leasing cost at roll = SF x (p x TI_renew + (1 - p) x TI_new)
 *                        + (p x LC_renew + (1 - p) x LC_new) x SF x market rent x term years
 * The vacant suite leases up at commencementMonth with full rent from that month.
 */
function buildSuiteSchedule(suite, A, H) {
  const out = Array.from({ length: H }, () => ({ rent: 0, occupiedSf: 0, leasingCost: 0, rate: 0, phase: 'Vacant' }));
  let cursor;
  let generation;
  if (isOccupied(suite)) {
    const lastIdx = monthsBetween(A.closeDate, suite.expiry);
    for (let m = 0; m <= Math.min(lastIdx, H - 1); m++) {
      const rate = rentRateOn(suite, addMonths(A.closeDate, m));
      out[m] = { rent: (suite.sf * rate) / 12, occupiedSf: suite.sf, leasingCost: 0, rate, phase: 'In-place lease' };
    }
    cursor = Math.max(0, lastIdx + 1);
    generation = 'rollover';
  } else {
    cursor = A.vacantLeaseUp.commencementMonth;
    generation = 'leaseUp';
  }
  while (cursor < H) {
    const isLeaseUp = generation === 'leaseUp';
    const rollIso = addMonths(A.closeDate, cursor);
    const baseRate = marketRentAt(rollIso, A);
    const termYears = isLeaseUp ? A.vacantLeaseUp.termYears : A.newLeaseTermYears;
    const termMonths = termYears * 12;
    const p = isLeaseUp ? 1 : A.renewalProbability;
    const downtime = isLeaseUp ? 0 : A.downtimeMonths;
    const tiPsf = isLeaseUp ? A.vacantLeaseUp.tiPsf : p * A.tiRenewalPsf + (1 - p) * A.tiNewPsf;
    const lcPct = isLeaseUp ? A.vacantLeaseUp.lcPct : p * A.lcRenewalPct + (1 - p) * A.lcNewPct;
    const leasingCost = suite.sf * tiPsf + lcPct * suite.sf * baseRate * termYears;
    for (let k = 0; k < termMonths && cursor + k < H; k++) {
      const rate = round(baseRate * (1 + A.newLeaseEscalation) ** Math.floor(k / 12), 2);
      const f = k < downtime ? p : 1;
      out[cursor + k] = {
        rent: ((suite.sf * rate) / 12) * f,
        occupiedSf: suite.sf * f,
        leasingCost: k === 0 ? leasingCost : 0,
        rate,
        phase: isLeaseUp ? 'Lease-up (new lease)' : k < downtime ? 'Rollover downtime (probability weighted)' : 'Rollover lease at market',
      };
    }
    cursor += termMonths;
    generation = 'rollover';
  }
  return out;
}

/** Monthly debt schedule: interest-only for ioMonths, then level amortizing payments. */
function buildDebtSchedule(loanAmount, loan, months) {
  const r = loan.rate / 12;
  const amortMonths = loan.amortYears * 12;
  const pmt = amortizingPayment(loanAmount, loan.rate, amortMonths);
  let bal = loanAmount;
  const rows = [];
  for (let k = 1; k <= months; k++) {
    const interest = bal * r;
    const io = k <= loan.ioMonths;
    const payment = io ? interest : pmt;
    const principal = payment - interest;
    const begin = bal;
    bal -= principal;
    rows.push({ month: k, interestOnly: io, beginningBalance: begin, payment, interest, principal, endingBalance: bal });
  }
  return { amortizingPayment: pmt, interestOnlyPayment: loanAmount * r, rows, endingBalance: bal };
}

/**
 * Annual 5-year pro forma plus a forward Year 6 used for the exit.
 * Monthly engine (then summed to years, each line rounded to whole dollars and
 * totals derived from the rounded lines so every row ties):
 *   base rent          = sum of suite schedules
 *   recoverable opex   = T12 taxes, insurance, CAM, utilities x (1 + g_opex)^year / 12 + mgmt fee
 *   management fee     = mgmt % x base rent
 *   recoveries         = recoverable opex x occupied SF / rentable SF
 *   credit loss        = credit loss % x (base rent + recoveries)
 *   revenue (EGR)      = base rent - credit loss + recoveries
 *   opex               = recoverable opex + T12 admin x (1 + g_opex)^year / 12
 *   NOI                = revenue - opex
 *   capex              = recurring reserve + TI/LC at rolls + initial capex program
 *   cash flow before distributions = NOI - debt service - capex + reserve draw - asset management fee
 * Exit at end of Year 5: gross price = Year 6 NOI / exit cap (nearest $1,000);
 *   net sale proceeds = gross - sale costs - disposition fee - loan payoff;
 *   unused capex reserve and working capital are released at exit.
 */
export function projections(assumptions = DEFAULT_PPM_ASSUMPTIONS, su = null, baseTerms = BASE_TERMS) {
  const A = mergePpm(assumptions);
  const S = su || sourcesAndUses(A, baseTerms);
  const H = (A.holdYears + 1) * 12;
  const rsf = subject.rentableSf;
  const suites = rentRoll.map((s) => ({ suite: s.suite, tenant: s.tenant, sf: s.sf, months: buildSuiteSchedule(s, A, H) }));
  const t12 = subject.t12.totals.opexDetail;
  const fixedRecoverableBase = t12.realEstateTaxes + t12.insurance + t12.camRepairs + t12.utilities;
  const adminBase = t12.adminNonRecoverable;

  const monthly = [];
  for (let m = 0; m < H; m++) {
    const yearIdx = Math.floor(m / 12);
    const g = (1 + A.opexGrowth) ** (yearIdx + 1);
    const baseRent = sum(suites.map((s) => s.months[m].rent));
    const occupiedSf = sum(suites.map((s) => s.months[m].occupiedSf));
    const managementFee = A.managementFeePct * baseRent;
    const recoverable = (fixedRecoverableBase * g) / 12 + managementFee;
    const recoveries = (recoverable * occupiedSf) / rsf;
    const creditLoss = A.creditLossPct * (baseRent + recoveries);
    const opex = recoverable + (adminBase * g) / 12;
    monthly.push({
      baseRent,
      occupiedSf,
      recoveries,
      creditLoss,
      opex,
      capexRecurring: (A.capitalReservePsf * rsf * g) / 12,
      capexLeasing: sum(suites.map((s) => s.months[m].leasingCost)),
      capexInitial: m < A.initialCapexMonths ? A.initialCapexProgram / A.initialCapexMonths : 0,
    });
  }

  const debt = buildDebtSchedule(S.loanAmount, A.loan, A.holdYears * 12);
  const amFee = Math.round(baseTerms.fees.assetManagementFeePct * S.lpEquity);
  let reserve = S.capexReserve;
  const years = [];
  let forwardYear = null;

  for (let y = 0; y <= A.holdYears; y++) {
    const ms = monthly.slice(y * 12, y * 12 + 12);
    const baseRent = Math.round(sum(ms.map((x) => x.baseRent)));
    const vacancyCreditLoss = Math.round(sum(ms.map((x) => x.creditLoss)));
    const recoveries = Math.round(sum(ms.map((x) => x.recoveries)));
    const revenue = baseRent - vacancyCreditLoss + recoveries;
    const opex = Math.round(sum(ms.map((x) => x.opex)));
    const noi = revenue - opex;
    const avgOccupancy = round(mean(ms.map((x) => x.occupiedSf)) / rsf, 4);
    const periodStart = addMonths(A.closeDate, y * 12);
    const periodEnd = addDays(addMonths(A.closeDate, y * 12 + 12), -1);
    const base = { year: y + 1, periodStart, periodEnd, avgOccupancy, baseRent, vacancyCreditLoss, recoveries, revenue, opex, noi };
    if (y === A.holdYears) {
      forwardYear = { ...base, label: `Year ${y + 1} (forward 12 months, used for exit)` };
      continue;
    }
    const dRows = debt.rows.slice(y * 12, y * 12 + 12);
    const debtService = Math.round(sum(dRows.map((d) => d.payment)));
    const interest = Math.round(sum(dRows.map((d) => d.interest)));
    const principal = debtService - interest;
    const capexRecurring = Math.round(sum(ms.map((x) => x.capexRecurring)));
    const capexLeasing = Math.round(sum(ms.map((x) => x.capexLeasing)));
    const capexInitial = Math.round(sum(ms.map((x) => x.capexInitial)));
    const capex = capexRecurring + capexLeasing + capexInitial;
    const reserveDraw = Math.min(capex, reserve);
    reserve -= reserveDraw;
    const cashFlowBeforeDistributions = noi - debtService - capex + reserveDraw - amFee;
    years.push({
      ...base,
      label: `Year ${y + 1}`,
      debtService,
      interest,
      principal,
      endingLoanBalance: round(dRows[dRows.length - 1].endingBalance, 2),
      capex,
      capexDetail: { recurringReserve: capexRecurring, tenantImprovementsAndCommissions: capexLeasing, initialCapexProgram: capexInitial },
      reserveDraw,
      reserveBalanceEnd: reserve,
      assetManagementFee: amFee,
      cashFlowBeforeDistributions,
      dscr: round(noi / debtService, 2),
      debtYield: round(noi / S.loanAmount, 4),
      cashOnCash: round(cashFlowBeforeDistributions / S.totalEquity, 4),
    });
  }

  // Exit
  const grossSalePrice = roundTo(forwardYear.noi / A.exitCap, 1000);
  const saleCosts = Math.round(grossSalePrice * A.saleCostPct);
  const dispositionFee = Math.round(grossSalePrice * baseTerms.fees.dispositionFeePct);
  const loanPayoff = round(debt.endingBalance, 2);
  const loanPayoffRounded = Math.round(debt.endingBalance);
  const netSaleProceeds = grossSalePrice - saleCosts - dispositionFee - loanPayoffRounded;
  const reserveRelease = reserve;
  const workingCapitalRelease = S.workingCapital;
  const exitDistributable = netSaleProceeds + reserveRelease + workingCapitalRelease;
  const exit = {
    exitDate: addMonths(A.closeDate, A.holdYears * 12),
    exitCap: A.exitCap,
    forwardNoi: forwardYear.noi,
    grossSalePrice,
    grossSalePricePsf: round(grossSalePrice / rsf, 2),
    saleCosts,
    dispositionFee,
    loanPayoff: loanPayoffRounded,
    loanPayoffExact: loanPayoff,
    netSaleProceeds,
    reserveRelease,
    workingCapitalRelease,
    exitDistributable,
    rounding: 'Gross sale price to the nearest $1,000; costs and payoff to the nearest $1',
  };

  const total = [-S.totalEquity, ...years.map((yr, i) => yr.cashFlowBeforeDistributions + (i === years.length - 1 ? exitDistributable : 0))];
  const unlevered = [
    -(S.purchasePrice + S.closingCosts),
    ...years.map((yr, i) => yr.noi - yr.capex + (i === years.length - 1 ? grossSalePrice - saleCosts : 0)),
  ];

  const suiteSummary = suites.map((s) => ({
    suite: s.suite,
    tenant: s.tenant,
    sf: s.sf,
    annualRent: Array.from({ length: A.holdYears + 1 }, (_, y) => Math.round(sum(s.months.slice(y * 12, y * 12 + 12).map((x) => x.rent)))),
    events: s.months
      .map((x, m) => ({ m, x }))
      .filter(({ m, x }) => x.leasingCost > 0 || (m > 0 && s.months[m - 1].phase !== x.phase))
      .map(({ m, x }) => ({ month: m + 1, date: addMonths(A.closeDate, m), phase: x.phase, ratePsf: x.rate, leasingCost: Math.round(x.leasingCost) })),
  }));

  const leveredIrr = irrBisection(total);
  return {
    assumptions: A,
    sourcesAndUsesRef: { totalEquity: S.totalEquity, lpEquity: S.lpEquity, gpCoInvest: S.gpCoInvest, loanAmount: S.loanAmount, purchasePrice: S.purchasePrice },
    years,
    forwardYear,
    exit,
    cashFlows: {
      labels: ['Close', ...years.map((y) => y.label)],
      total,
      unlevered,
      note: 'total = equity cash flows before the promote (t = 0 is the equity contribution)',
    },
    debt: {
      lender: A.loan.lender,
      loanAmount: S.loanAmount,
      rate: A.loan.rate,
      ioMonths: A.loan.ioMonths,
      amortYears: A.loan.amortYears,
      interestOnlyPayment: round(debt.interestOnlyPayment, 2),
      amortizingPayment: round(debt.amortizingPayment, 2),
      formula: 'Payment = L x r / (1 - (1 + r)^-n), r = rate / 12, n = amortization months; interest-only months pay L x r',
      monthly: debt.rows.map((d) => ({
        month: d.month,
        date: addMonths(A.closeDate, d.month - 1),
        interestOnly: d.interestOnly,
        beginningBalance: round(d.beginningBalance, 2),
        payment: round(d.payment, 2),
        interest: round(d.interest, 2),
        principal: round(d.principal, 2),
        endingBalance: round(d.endingBalance, 2),
      })),
      endingBalance: loanPayoff,
    },
    suiteSummary,
    metrics: {
      goingInCapRate: round(years[0].noi / S.purchasePrice, 6),
      unleveredIrr: round(irrBisection(unlevered), 6),
      leveredIrrBeforePromote: round(leveredIrr, 6),
      equityMultipleBeforePromote: round(sum(total.slice(1)) / S.totalEquity, 4),
      averageCashOnCash: round(mean(years.map((y) => y.cashOnCash)), 4),
      minDscr: Math.min(...years.map((y) => y.dscr)),
      yearOneDebtYield: years[0].debtYield,
    },
    feeSummary: {
      acquisitionFee: S.acquisitionFee,
      assetManagementFees: sum(years.map((y) => y.assetManagementFee)),
      dispositionFee,
      totalFeesExcludingPromote: S.acquisitionFee + sum(years.map((y) => y.assetManagementFee)) + dispositionFee,
    },
  };
}

// ---- 2.5 Waterfall --------------------------------------------------------------------

function normalizeFlows(cf) {
  if (Array.isArray(cf)) return cf.map(Number);
  if (cf && cf.cashFlows && Array.isArray(cf.cashFlows.total)) return cf.cashFlows.total.slice();
  if (cf && Array.isArray(cf.total)) return cf.total.slice();
  throw new Error('waterfall: cashFlows must be an array of periodic equity cash flows with t = 0 first');
}

/**
 * Tiered distribution waterfall with IRR hurdle tracking.
 * For each tier with hurdle h, a hurdle balance B_h tracks what investors still need
 * to reach an IRR of h (compounded annually):
 *   B_h(t) = B_h(t-1) x (1 + h) + contributions(t) - investor distributions(t)
 * Each period, cash flows down the tiers in order:
 *   tier cash = min(remaining, max(0, B_h) / investorShare); investors get investorShare,
 *   the GP promote gets the rest; every investor dollar reduces every hurdle balance.
 * The final tier (no hurdle) splits whatever remains.
 * Investor cash is split between LPs and the GP co-invest pro rata to capital.
 * Allocations are rounded to cents with the LP share as the residual, so each period
 * sums exactly to the distributable cash.
 */
export function waterfall(cashFlows, termsIn = terms) {
  const flows = normalizeFlows(cashFlows);
  const tiers = termsIn.waterfallTiers;
  const cap = termsIn.capital;
  const gpShare = cap ? cap.gpCoInvest / (cap.lp + cap.gpCoInvest) : termsIn.gpCoInvestPct;
  const balances = tiers.map(() => 0);
  const periods = [];
  const lpFlows = [];
  const gpFlows = [];
  const investorFlows = [];
  let firstPromotePeriod = null;
  let hurdle1BalanceAtFirstPromote = null;

  flows.forEach((cf, t) => {
    const contribution = cf < 0 ? -cf : 0;
    const distributable = cf > 0 ? cf : 0;
    tiers.forEach((tier, i) => {
      if (tier.hurdleIrr != null) balances[i] = (t === 0 ? 0 : balances[i] * (1 + tier.hurdleIrr)) + contribution;
    });
    const balancesStart = balances.map((b) => round(b, 2));
    let remaining = distributable;
    let investors = 0;
    let promote = 0;
    const tierRows = tiers.map((tier, i) => {
      const tierCash = tier.hurdleIrr == null ? remaining : Math.min(remaining, Math.max(0, balances[i]) / tier.investorShare);
      const toInvestors = tierCash * tier.investorShare;
      const toPromote = tierCash - toInvestors;
      if (toPromote > 0.005 && firstPromotePeriod == null) {
        firstPromotePeriod = t;
        hurdle1BalanceAtFirstPromote = balances[0];
      }
      remaining -= tierCash;
      tiers.forEach((tt, j) => {
        if (tt.hurdleIrr != null) balances[j] -= toInvestors;
      });
      investors += toInvestors;
      promote += toPromote;
      return { tier: tier.tier, label: tier.label, cash: round(tierCash, 2), toInvestors: round(toInvestors, 2), toGpPromote: round(toPromote, 2) };
    });
    const gpPromote = round(promote, 2);
    const gpCoInvestDist = round(investors * gpShare, 2);
    const lpDist = round(distributable - gpPromote - gpCoInvestDist, 2);
    const lpContribution = round(contribution * (1 - gpShare), 2);
    const gpContribution = round(contribution - lpContribution, 2);
    lpFlows.push(lpDist - lpContribution);
    gpFlows.push(gpCoInvestDist + gpPromote - gpContribution);
    investorFlows.push(lpDist + gpCoInvestDist - contribution);
    periods.push({
      t,
      label: t === 0 ? 'Close' : `Year ${t}`,
      contribution,
      lpContribution,
      gpContribution,
      distributable,
      tiers: tierRows,
      lp: lpDist,
      gpCoInvest: gpCoInvestDist,
      gpPromote,
      gpTotal: round(gpCoInvestDist + gpPromote, 2),
      allocatedTotal: round(lpDist + gpCoInvestDist + gpPromote, 2),
      hurdleBalancesStart: balancesStart,
      hurdleBalancesEnd: balances.map((b) => round(b, 2)),
    });
  });

  const lpContributed = sum(periods.map((p) => p.lpContribution));
  const lpDistributed = round(sum(periods.map((p) => p.lp)), 2);
  const gpContributed = sum(periods.map((p) => p.gpContribution));
  const gpCoDist = round(sum(periods.map((p) => p.gpCoInvest)), 2);
  const promoteTotal = round(sum(periods.map((p) => p.gpPromote)), 2);
  const lpIrr = irrBisection(lpFlows);
  const totalDistributable = sum(periods.map((p) => p.distributable));
  const totalProfit = totalDistributable - sum(periods.map((p) => p.contribution));
  const highestTier = tiers.reduce((acc, tier, i) => (periods.some((p) => p.tiers[i].cash > 0.005) ? tier.tier : acc), 0);

  return {
    tiers,
    gpShareOfInvestorCapital: gpShare,
    periods,
    lp: {
      cashFlows: lpFlows.map((v) => round(v, 2)),
      contributed: lpContributed,
      distributed: lpDistributed,
      profit: round(lpDistributed - lpContributed, 2),
      irr: lpIrr,
      multiple: lpDistributed / lpContributed,
      npvAtIrr: npv(lpIrr, lpFlows),
    },
    gp: {
      coInvestContributed: gpContributed,
      coInvestDistributions: gpCoDist,
      promote: promoteTotal,
      totalDistributions: round(gpCoDist + promoteTotal, 2),
      irr: irrBisection(gpFlows),
      multiple: (gpCoDist + promoteTotal) / gpContributed,
      promoteShareOfProfit: totalProfit > 0 ? round(promoteTotal / totalProfit, 4) : 0,
    },
    investors: { irr: irrBisection(investorFlows), cashFlows: investorFlows.map((v) => round(v, 2)) },
    totals: { distributable: totalDistributable, profit: totalProfit, highestTierReached: highestTier },
    diagnostics: { firstPromotePeriod, hurdle1BalanceAtFirstPromote },
  };
}

const SENS_EXIT_CAPS = [0.0575, 0.06, 0.0625, 0.065, 0.0675];
const SENS_RENT_GROWTH = [0.025, 0.03, 0.035, 0.04, 0.045];

/** LP net IRR (and multiple) for each exit cap (columns) and market rent growth (rows). */
export function lpIrrSensitivity(assumptions = DEFAULT_PPM_ASSUMPTIONS, exitCaps = SENS_EXIT_CAPS, rentGrowths = SENS_RENT_GROWTH) {
  const A = mergePpm(assumptions);
  const su = sourcesAndUses(A);
  const t = buildTerms(su);
  return {
    exitCaps,
    rentGrowths,
    base: { exitCap: A.exitCap, rentGrowth: A.marketRentGrowth },
    rows: rentGrowths.map((g) => ({
      rentGrowth: g,
      cells: exitCaps.map((c) => {
        const w = waterfall(projections({ ...A, exitCap: c, marketRentGrowth: g }, su).cashFlows.total, t);
        return { exitCap: c, lpIrr: round(w.lp.irr, 4), lpMultiple: round(w.lp.multiple, 2), gpPromote: Math.round(w.gp.promote) };
      }),
    })),
  };
}

// ---- 2.6 Sponsor track record ----------------------------------------------------------

const TRACK_RECORD_BASE = [
  { name: 'Saltbush Logistics Center', market: 'Tempe, AZ', propertyType: 'Industrial', sf: 142000, acquiredYear: 2015, soldYear: 2019, equityInvested: 9200000, distributions: [520000, 560000, 610000, 14180000], note: 'Leased to 100% and sold to a core buyer.' },
  { name: 'Cholla Park Flex', market: 'Chandler, AZ', propertyType: 'Flex', sf: 96000, acquiredYear: 2016, soldYear: 2021, equityInvested: 7400000, distributions: [380000, 410000, 450000, 470000, 11950000], note: 'Small-bay repositioning; rents marked to market on rollover.' },
  { name: 'Rimrock Trade Center', market: 'Phoenix, AZ', propertyType: 'Industrial', sf: 214000, acquiredYear: 2017, soldYear: 2022, equityInvested: 12600000, distributions: [690000, 720000, 760000, 810000, 22400000], note: 'Sold during peak industrial pricing.' },
  { name: 'Sagebrush Crossdock', market: 'North Las Vegas, NV', propertyType: 'Industrial', sf: 176000, acquiredYear: 2018, soldYear: 2022, equityInvested: 10100000, distributions: [600000, 640000, 700000, 16900000], note: 'Cross-dock conversion for a regional carrier.' },
  { name: 'Coyote Wash Business Park', market: 'Tucson, AZ', propertyType: 'Flex', sf: 88000, acquiredYear: 2019, soldYear: 2024, equityInvested: 6800000, distributions: [310000, 150000, 280000, 330000, 6900000], note: 'Underperformed: two tenant defaults in 2020 and 2021 and slower lease-up.' },
  { name: 'Desert Willow Distribution', market: 'Albuquerque, NM', propertyType: 'Industrial', sf: 124000, acquiredYear: 2020, soldYear: 2025, equityInvested: 8900000, distributions: [470000, 520000, 560000, 600000, 12700000], note: 'Renewed anchor tenant for 7 years prior to sale.' },
];

export const sponsorTrackRecord = TRACK_RECORD_BASE.map((d) => {
  const cfs = [-d.equityInvested, ...d.distributions];
  const total = sum(d.distributions);
  return {
    ...d,
    status: 'Realized',
    holdYears: d.distributions.length,
    totalDistributions: total,
    realizedIrr: round(irrBisection(cfs), 4),
    equityMultiple: round(total / d.equityInvested, 2),
    returnBasis: 'Net to LPs after fees and promote, annual cash flows',
  };
});

/** Pooled track record: cash flows aligned by calendar year. */
export function trackRecordSummary(deals = sponsorTrackRecord) {
  const start = Math.min(...deals.map((d) => d.acquiredYear));
  const end = Math.max(...deals.map((d) => d.soldYear));
  const pooled = Array.from({ length: end - start + 1 }, () => 0);
  deals.forEach((d) => {
    pooled[d.acquiredYear - start] -= d.equityInvested;
    d.distributions.forEach((v, i) => {
      pooled[d.acquiredYear - start + 1 + i] += v;
    });
  });
  const equity = sum(deals.map((d) => d.equityInvested));
  const dist = sum(deals.map((d) => d.totalDistributions));
  return {
    deals: deals.length,
    totalEquity: equity,
    totalDistributions: dist,
    pooledIrr: round(irrBisection(pooled), 4),
    pooledMultiple: round(dist / equity, 2),
    years: `${start} to ${end}`,
    disclaimer: 'Past performance is not indicative of future results. Fictional track record for demo purposes.',
  };
}

// ---- 2.7 Disclosure content -------------------------------------------------------------

function buildRiskFactors() {
  const su = sourcesAndUses();
  const p = projections(DEFAULT_PPM_ASSUMPTIONS, su);
  const t = buildTerms(su);
  const base = waterfall(p.cashFlows.total, t).lp.irr;
  const plus50 = waterfall(projections({ exitCap: DEFAULT_PPM_ASSUMPTIONS.exitCap + 0.005 }, su).cashFlows.total, t).lp.irr;
  const close = DEFAULT_PPM_ASSUMPTIONS.closeDate;
  const exitDate = addMonths(close, DEFAULT_PPM_ASSUMPTIONS.holdYears * 12);
  const rolling = rentRoll.filter((r) => isOccupied(r) && r.expiry >= close && r.expiry < exitDate);
  const rollShare = sum(rolling.map((r) => r.annualRent)) / subject.inPlaceAnnualBaseRent;
  return [
    { title: 'Lease rollover concentration', text: `Leases representing ${fmtPct(rollShare, 1)} of in-place base rent expire during the projected hold. Renewal rates, downtime, market rents, and leasing costs may be worse than assumed.` },
    { title: 'Industrial supply and vacancy', text: 'The Southeast Valley absorbed a large wave of speculative deliveries. New construction or slower absorption could pressure rents and occupancy.' },
    { title: 'Tenant credit', text: 'All tenants are private companies without public credit ratings. A default could reduce cash flow and require unplanned leasing costs.' },
    { title: 'Leverage and interest rates', text: `The senior loan is ${fmtPct(DEFAULT_PPM_ASSUMPTIONS.loan.ltv, 0)} of the purchase price at a ${fmtPct(DEFAULT_PPM_ASSUMPTIONS.loan.rate)} fixed rate, with amortization beginning in month ${DEFAULT_PPM_ASSUMPTIONS.loan.ioMonths + 1}. Leverage magnifies losses, and the loan rate is close to the going-in cap rate.` },
    { title: 'Exit valuation', text: `Returns depend heavily on the exit cap rate. In the base case a 50 bps higher exit cap reduces the projected LP IRR from ${fmtPct(base, 1)} to ${fmtPct(plus50, 1)}. Projections are estimates and are not guaranteed.` },
    { title: 'Illiquidity', text: 'There is no public market for the interests, transfers require GP consent, and the hold period may be extended beyond five years.' },
    { title: 'Affiliated acquisition', text: 'The property is being acquired from an affiliated Blackwater fund at a price supported by a valuation prepared by a Blackwater affiliate. The price may differ from what an unaffiliated buyer would pay.' },
    { title: 'Reliance on the sponsor', text: 'Investors rely on the GP and key persons for all decisions. Limited partners have no right to participate in management.' },
    { title: 'Operating costs', text: 'Property taxes, insurance, and utility costs may rise faster than projected. Costs attributable to vacant space are not recoverable from tenants.' },
    { title: 'Environmental and physical conditions', text: 'Industrial tenants may handle regulated materials. A Phase I assessment has been obtained, but unknown conditions, extreme heat, and roof or HVAC failures could create unplanned costs.' },
  ];
}

export const riskFactors = buildRiskFactors();

export const conflictsOfInterest = [
  { title: 'Affiliated seller', text: 'The seller, Blackwater Southwest Industrial Fund II, LP, is managed by the sponsor. The transfer is conditioned on advisory committee approval and an independent appraisal at or above the purchase price.' },
  { title: 'Affiliated valuation and brokerage', text: 'The Blackwater Partners capital markets team prepared the opinion of value. No brokerage commission will be charged on the affiliated transfer.' },
  { title: 'Fees to sponsor affiliates', text: 'The sponsor and its affiliates receive acquisition, asset management, and disposition fees, plus property management fees recovered from tenants, regardless of investment performance.' },
  { title: 'Allocation of opportunities', text: 'Blackwater manages other vehicles that invest in Southwest industrial property. Opportunities are allocated under a written policy that may not favor this fund.' },
  { title: 'Time and attention', text: 'The sponsor principals devote time to other funds and properties and are not required to devote full time to this partnership.' },
  { title: 'Promote incentives', text: 'The GP promote may create an incentive to pursue riskier strategies or to time a sale for the GP benefit. The 5% GP co-investment partially aligns interests.' },
];

export const taxConsiderations = {
  note: 'General information about topics investors commonly review with their advisors. This is not tax advice. Each investor should consult its own tax advisor.',
  topics: [
    { title: 'Partnership taxation and Schedule K-1', text: 'The fund is expected to be treated as a partnership; income, gain, loss, and deductions flow through to investors on Schedule K-1.' },
    { title: 'Depreciation and cost segregation', text: 'Building and land improvement depreciation may offset operating income. Availability of accelerated or bonus depreciation depends on law in effect.' },
    { title: 'Passive activity and at-risk rules', text: 'Losses allocated to individual investors may be limited by passive activity, at-risk, and basis rules.' },
    { title: 'Tax-exempt investors', text: 'Because the property is financed with debt, tax-exempt investors may realize unrelated business taxable income.' },
    { title: 'State and local filings', text: 'Investors may be required to file nonresident state income tax returns where the property is located, or participate in composite returns.' },
    { title: 'Sale of the property', text: 'Gain on sale may include long-term capital gain and depreciation recapture taxed at different rates. Investors generally cannot use a like-kind exchange for their partnership interests.' },
  ],
};

const FUNDING_DEADLINE = addDays(DEFAULT_PPM_ASSUMPTIONS.closeDate, -7);

export const subscriptionSteps = [
  { step: 1, title: 'Review offering documents', text: 'Read the PPM, limited partnership agreement, and subscription agreement; send questions to investor relations.' },
  { step: 2, title: 'Confirm accredited status', text: 'Provide accredited investor verification, such as a letter from a CPA, attorney, or registered adviser.' },
  { step: 3, title: 'Complete investor questionnaire', text: 'Submit the investor questionnaire, Form W-9 or W-8, and identity verification for KYC and AML review.' },
  { step: 4, title: 'Sign subscription documents', text: 'Execute the subscription agreement and the limited partnership agreement signature page electronically.' },
  { step: 5, title: 'GP review and acceptance', text: 'The GP reviews each subscription and may accept or reject it in whole or in part; countersigned documents are returned.' },
  { step: 6, title: 'Fund the commitment', text: `Wire the full commitment to the escrow agent, Sunfield Title and Escrow, by ${longDate(FUNDING_DEADLINE)}.` },
  { step: 7, title: 'Closing confirmation', text: 'Receive the closing notice, opening capital account statement, and investor portal access.' },
];

// ---- 2.8 PPM self test -----------------------------------------------------------------

export function ppmSelfTest() {
  const checks = [];
  const add = (check, pass, detail = '') => checks.push({ check, pass: !!pass, detail });
  const A = mergePpm(DEFAULT_PPM_ASSUMPTIONS);
  const su = sourcesAndUses(A);
  const t = buildTerms(su);
  const p = projections(A, su);
  const w = waterfall(p.cashFlows.total, t);

  // Sources and uses
  add('Sources equal uses to the dollar', su.totalSources === su.totalUses, `${fmtUsd(su.totalSources)} vs ${fmtUsd(su.totalUses)}`);
  add('Every sources and uses line is a whole dollar amount', [...su.sources, ...su.uses].every((r) => Number.isInteger(r.amount)));
  add('GP co-invest is 5% of total equity (within $1)', Math.abs(su.gpCoInvest - 0.05 * su.totalEquity) <= 1, `${fmtUsd(su.gpCoInvest)} of ${fmtUsd(su.totalEquity)}`);
  add('Working capital reserve is at least the minimum', su.workingCapital >= A.workingCapitalMin, fmtUsd(su.workingCapital));
  add('Loan equals LTV x purchase price, rounded to $10,000', su.loanAmount === roundTo(su.purchasePrice * A.loan.ltv, 10000));

  // Debt
  const m = p.debt.monthly;
  add('Every month: interest + principal = payment (to the cent)', m.every((r) => Math.abs(r.interest + r.principal - r.payment) <= 0.011));
  const closedForm = remainingBalance(su.loanAmount, A.loan.rate, A.loan.amortYears * 12, A.holdYears * 12 - A.loan.ioMonths);
  add('Loan payoff matches the closed-form amortization balance', Math.abs(closedForm - p.debt.endingBalance) < 0.01, `${fmtUsd(closedForm)} closed form`);

  // Pro forma integrity
  add('Each year: revenue = base rent - credit loss + recoveries; NOI = revenue - opex', [...p.years, p.forwardYear].every((y) => y.revenue === y.baseRent - y.vacancyCreditLoss + y.recoveries && y.noi === y.revenue - y.opex));
  add('Each year: cash flow = NOI - debt service - capex + reserve draw - asset management fee', p.years.every((y) => y.cashFlowBeforeDistributions === y.noi - y.debtService - y.capex + y.reserveDraw - y.assetManagementFee));
  const e = p.exit;
  add('Exit: gross - sale costs - disposition fee - payoff = net sale proceeds', e.netSaleProceeds === e.grossSalePrice - e.saleCosts - e.dispositionFee - e.loanPayoff);
  add('Exit price = forward NOI / exit cap (nearest $1,000)', e.grossSalePrice === roundTo(e.forwardNoi / e.exitCap, 1000));

  // Waterfall
  add('Waterfall: LP + GP co-invest + GP promote = distributable in every period (to the cent)', w.periods.every((q) => Math.abs(q.lp + q.gpCoInvest + q.gpPromote - q.distributable) < 0.005));
  add('Waterfall contributions equal total equity from sources and uses', Math.abs(sum(w.periods.map((q) => q.contribution)) - su.totalEquity) < 0.005);
  add('LP IRR check: NPV of LP cash flows at the solved IRR is about 0 (under $1)', Math.abs(npv(w.lp.irr, w.lp.cashFlows)) < 1, `NPV ${npv(w.lp.irr, w.lp.cashFlows).toFixed(6)}`);
  add('LP equity multiple = LP distributions / LP contributions', Math.abs(w.lp.multiple - sum(w.periods.map((q) => q.lp)) / sum(w.periods.map((q) => q.lpContribution))) < 1e-9);
  add('Promote is paid only after the 8% hurdle is cleared', w.gp.promote === 0 || (w.lp.irr >= 0.08 - 1e-9 && w.diagnostics.hurdle1BalanceAtFirstPromote <= 0.01));
  const tier3Promote = sum(w.periods.map((q) => q.tiers[2].toGpPromote));
  add('No 70/30 promote unless investors exceed a 15% IRR', tier3Promote === 0 || w.investors.irr >= 0.15 - 1e-9);
  add('Investor class IRR equals LP IRR (pari passu)', Math.abs(w.investors.irr - w.lp.irr) < 1e-4);

  // Sensitivity monotonicity
  const s = lpIrrSensitivity(A);
  const decreasingInCap = s.rows.every((r) => r.cells.every((c, i) => i === 0 || c.lpIrr <= r.cells[i - 1].lpIrr));
  const increasingInGrowth = s.exitCaps.every((_, j) => s.rows.every((r, i) => i === 0 || r.cells[j].lpIrr >= s.rows[i - 1].cells[j].lpIrr));
  add('Sensitivity: LP IRR falls as exit cap rises and rises with rent growth', decreasingInCap && increasingInGrowth);
  const baseCell = s.rows.find((r) => r.rentGrowth === A.marketRentGrowth).cells.find((c) => c.exitCap === A.exitCap);
  add('Sensitivity base cell equals the base-case LP IRR', Math.abs(baseCell.lpIrr - round(w.lp.irr, 4)) < 1e-9);

  // Track record and disclosure counts
  add('Track record IRRs recompute to NPV of about 0', sponsorTrackRecord.every((d) => Math.abs(npv(irrBisection([-d.equityInvested, ...d.distributions]), [-d.equityInvested, ...d.distributions])) < 1));
  add('Disclosure counts: 6 deals, 10 risks, 6 conflicts, 6 tax topics, 7 subscription steps', sponsorTrackRecord.length === 6 && riskFactors.length === 10 && conflictsOfInterest.length === 6 && taxConsiderations.topics.length === 6 && subscriptionSteps.length === 7);
  add('Tax section carries a not-tax-advice note', /not tax advice/i.test(taxConsiderations.note));

  const hits = findForbiddenText({ t, su, p, w, sponsorTrackRecord, riskFactors, conflictsOfInterest, taxConsiderations, subscriptionSteps });
  add('No em dashes, en dashes, or emojis in any PPM text string', hits.length === 0, hits.slice(0, 3).join(', '));
  return checks;
}

// ---- 2.9 Default terms export ------------------------------------------------------------

export const terms = buildTerms(sourcesAndUses());

// ===========================================================================
// 3. OUTPUTS AND HEADLINES
// ===========================================================================

/** Headline numbers for both apps with default inputs. */
export function headlineNumbers() {
  const { screen, price } = defaultBov();
  const su = sourcesAndUses();
  const p = projections(DEFAULT_PPM_ASSUMPTIONS, su);
  const w = waterfall(p.cashFlows.total, buildTerms(su));
  return {
    waltByRentYears: round(waltByRent(rentRoll, DEMO_DATE), 2),
    waltBySfYears: round(waltBySf(rentRoll, DEMO_DATE), 2),
    t12Noi: subject.t12.totals.noi,
    selectedComps: screen.selected.map((c) => ({ id: c.id, name: c.name, pricePerSf: c.pricePerSf, capRate: c.capRate, underContract: c.underContract })),
    valueRange: price.reconciliation.range,
    pointValue: price.reconciliation.point,
    impliedCapRate: price.reconciliation.impliedCapRate,
    impliedPricePerSf: price.reconciliation.impliedPricePerSf,
    totalSources: su.totalSources,
    totalUses: su.totalUses,
    lpEquity: su.lpEquity,
    gpCoInvest: su.gpCoInvest,
    loanAmount: su.loanAmount,
    exitGrossPrice: p.exit.grossSalePrice,
    lpNetIrr: round(w.lp.irr, 4),
    lpEquityMultiple: round(w.lp.multiple, 2),
    gpPromote: Math.round(w.gp.promote),
    unleveredIrr: p.metrics.unleveredIrr,
  };
}

/** Both self tests combined, each row tagged with its app ('BOV' or 'PPM'). */
export function selfTest() {
  return [...bovSelfTest().map((c) => ({ app: 'BOV', ...c })), ...ppmSelfTest().map((c) => ({ app: 'PPM', ...c }))];
}

/** Plain-text summary for a console. */
export function printSummary() {
  const h = headlineNumbers();
  const lines = [];
  const all = selfTest();
  lines.push(`Self tests: ${all.filter((c) => c.pass).length} of ${all.length} pass`);
  all.forEach((c) => lines.push(`  [${c.pass ? 'PASS' : 'FAIL'}] ${c.app}: ${c.check}${c.detail ? ` (${c.detail})` : ''}`));
  lines.push('');
  lines.push(`WALT by rent: ${h.waltByRentYears.toFixed(2)} years; WALT by SF: ${h.waltBySfYears.toFixed(2)} years`);
  lines.push('Selected comps:');
  h.selectedComps.forEach((c) => lines.push(`  #${c.id} ${c.name}: ${fmtUsd2(c.pricePerSf)}/SF, ${fmtPct(c.capRate)} cap${c.underContract ? ' (UNDER CONTRACT)' : ''}`));
  lines.push(`Reconciled value range: ${fmtUsd(h.valueRange.low)} to ${fmtUsd(h.valueRange.high)}; point ${fmtUsd(h.pointValue)}`);
  lines.push(`Implied cap rate: ${fmtPct(h.impliedCapRate)}; implied $/SF: ${fmtUsd2(h.impliedPricePerSf)}`);
  lines.push(`Total sources: ${fmtUsd(h.totalSources)}; total uses: ${fmtUsd(h.totalUses)}`);
  lines.push(`LP net IRR: ${fmtPct(h.lpNetIrr)}; LP equity multiple: ${h.lpEquityMultiple.toFixed(2)}x; GP promote: ${fmtUsd(h.gpPromote)}`);
  return lines.join('\n');
}

/** Every export called with default inputs, as one JSON-serializable object. */
export function computeAllOutputs() {
  const screen = screenComps(salesComps, subject, DEFAULT_SCREEN_CRITERIA);
  const price = pricing(subject, screen.selected, DEFAULT_PRICING_ASSUMPTIONS);
  const su = sourcesAndUses();
  const t = buildTerms(su);
  const proj = projections(DEFAULT_PPM_ASSUMPTIONS, su);
  const wf = waterfall(proj.cashFlows.total, t);
  const bovTests = bovSelfTest();
  const ppmTests = ppmSelfTest();
  return {
    meta: {
      file: 'bov-ppm-outputs.json',
      generatedFrom: 'bov-ppm-logic.js computeAllOutputs()',
      demoDate: DEMO_DATE,
      firm: 'Blackwater Partners (fictional)',
      disclaimer: DISCLAIMER,
      units: 'Currency in USD; rates and percentages as decimal fractions (0.06 = 6%); areas in square feet',
    },
    bov: {
      subject,
      rentRoll,
      walt: { asOf: DEMO_DATE, byRentYears: waltByRent(rentRoll, DEMO_DATE), bySfYears: waltBySf(rentRoll, DEMO_DATE) },
      rolloverSchedule: rolloverSchedule(rentRoll, DEMO_DATE),
      salesComps,
      screenComps: screen,
      pricePerSfTint: { universe: pricePerSfTint(salesComps), selected: pricePerSfTint(screen.selected) },
      pricing: price,
      leaseComps,
      leaseCompStats: leaseCompStats(leaseComps),
      marketOverview,
      buyerPool,
      marketingPlan,
      advisoryTeam,
      selfTest: bovTests,
    },
    ppm: {
      terms: t,
      assumptions: mergePpm(DEFAULT_PPM_ASSUMPTIONS),
      sourcesAndUses: su,
      projections: proj,
      waterfall: wf,
      lpIrrSensitivity: lpIrrSensitivity(),
      sponsorTrackRecord,
      trackRecordSummary: trackRecordSummary(),
      riskFactors,
      conflictsOfInterest,
      taxConsiderations,
      subscriptionSteps,
      selfTest: ppmTests,
    },
    headline: headlineNumbers(),
    selfTestSummary: {
      bov: { passed: bovTests.filter((c) => c.pass).length, total: bovTests.length },
      ppm: { passed: ppmTests.filter((c) => c.pass).length, total: ppmTests.length },
    },
  };
}

// ---- Namespaced exports ----------------------------------------------------------------

export const bov = {
  subject,
  rentRoll,
  rentRateOn,
  waltByRent,
  waltBySf,
  rolloverSchedule,
  salesComps,
  SEED_SALE_COMPS,
  ALLOWED_SOURCES,
  dataQualityScore,
  SUBMARKET_ADJACENCY,
  DEFAULT_SCREEN_CRITERIA,
  screenComps,
  TINT_RAMP,
  pricePerSfTint,
  DEFAULT_PRICING_ASSUMPTIONS,
  pricing,
  leaseComps,
  leaseCompStats,
  marketOverview,
  buyerPool,
  buyerBidRanges,
  marketingPlan,
  advisoryTeam,
  selfTest: bovSelfTest,
};

export const ppm = {
  BASE_TERMS,
  terms,
  buildTerms,
  DEFAULT_PPM_ASSUMPTIONS,
  sourcesAndUses,
  projections,
  waterfall,
  lpIrrSensitivity,
  sponsorTrackRecord,
  trackRecordSummary,
  riskFactors,
  conflictsOfInterest,
  taxConsiderations,
  subscriptionSteps,
  selfTest: ppmSelfTest,
};

export default { bov, ppm, selfTest, computeAllOutputs, headlineNumbers, printSummary, npv, irrBisection, amortizingPayment, remainingBalance, DEMO_DATE, DISCLAIMER };
