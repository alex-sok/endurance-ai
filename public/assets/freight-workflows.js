// RJS Platform Load Board views and Carrier Invoice Audit, adapted to fictional in-memory records.
// Load Board upstream: app/ops/board/LoadBoard.tsx and parts.tsx, revision 6f3051e.
import { adaptBoard,snapshotLabel } from './freight-board-data.js';
import { FreightMap } from './freight-map.js';

// combined.tsx
import { useState, useEffect, useMemo, useRef } from "./freight-runtime.js";
import { createRoot } from "./freight-runtime.js";

// Layout.tsx
import { jsx } from "./freight-runtime.js";
function Row({ gap = 2, align = "center", justify = "start", className = "", ...props }) {
  return /* @__PURE__ */ jsx("div", { ...props, className: `ds-row ds-gap-${gap} ${className}`, "data-align": align, "data-justify": justify });
}
function AutoGrid({ minItemWidth = 240, gap = 4, className = "", style, ...props }) {
  return /* @__PURE__ */ jsx(
    "div",
    {
      ...props,
      className: `ds-auto-grid ds-gap-${gap} ${className}`,
      style: { ...style, "--ds-grid-item-min": `${minItemWidth}px` }
    }
  );
}

// Workspace.tsx
import { jsx as jsx2, jsxs } from "./freight-runtime.js";
function PageTitle({ variant = "standard", className = "", ...props }) {
  return /* @__PURE__ */ jsx2("h1", { className: `ds-page-title ds-page-title-${variant} ${className}`, ...props });
}
function ProductHeading({ eyebrow, title, description, action, children, titleAccessory, variant = "standard", className = "" }) {
  return /* @__PURE__ */ jsxs("header", { className: `ds-product-heading ds-product-heading-${variant} ${className}`, children: [
    /* @__PURE__ */ jsxs(Row, { gap: 4, align: "start", justify: "between", className: "ds-product-heading-main", children: [
      /* @__PURE__ */ jsxs("div", { className: "ds-product-heading-copy", children: [
        eyebrow && /* @__PURE__ */ jsx2("p", { className: "ds-eyebrow", children: eyebrow }),
        /* @__PURE__ */ jsxs(Row, { className: "ds-product-title-row", children: [
          /* @__PURE__ */ jsx2(PageTitle, { variant, children: title }),
          titleAccessory
        ] }),
        description && /* @__PURE__ */ jsx2("p", { className: "ds-heading-description", children: description })
      ] }),
      action && /* @__PURE__ */ jsx2(Row, { className: "ds-product-actions", children: action })
    ] }),
    children && /* @__PURE__ */ jsx2("div", { className: "ds-product-heading-context", children })
  ] });
}
function WorkspaceMetric({ label, value, detail, tone = "neutral", icon, children }) {
  return /* @__PURE__ */ jsxs("div", { className: "ds-metric", "data-tone": tone, children: [
    /* @__PURE__ */ jsxs("dl", { children: [
      /* @__PURE__ */ jsxs("dt", { children: [
        icon,
        label
      ] }),
      /* @__PURE__ */ jsx2("dd", { children: value })
    ] }),
    detail && /* @__PURE__ */ jsx2("div", { className: "ds-metric-detail", children: detail }),
    children
  ] });
}

// combined.tsx
import { RefreshCw, X, MousePointerClick, TriangleAlert, Phone, Search } from "./freight-runtime.js";
import { Fragment, jsx as jsx3, jsxs as jsxs2 } from "./freight-runtime.js";
function DialogOverlay({ children, onClose, className, ...props }) {
  const ref = useRef(null);
  useEffect(() => {
    const el = ref.current;
    el.showModal();
    return () => el.close();
  }, []);
  return /* @__PURE__ */ jsx3("dialog", { ref, className, "aria-label": props["aria-label"], onCancel: onClose, onClick: (e) => {
    if (e.target === e.currentTarget) onClose();
  }, children: /* @__PURE__ */ jsx3("div", { children }) });
}
function TableScroll({ label, children }) {
  return /* @__PURE__ */ jsx3("div", { role: "region", "aria-label": label, style: { overflow: "auto" }, children });
}
function DataTable({ rows, columns, searchText, searchPlaceholder, emptyMatch, emptyAll, download }) {
  const [query, setQuery] = useState("");
  const [sort, setSort] = useState({ key: "bucket", dir: 1 });
  const current = columns.find((c) => c.key === sort.key);
  const filtered = rows.filter((r) => searchText(r).toLowerCase().includes(query.trim().toLowerCase())).sort((a, b) => {
    const x = current.sortValue(a), y = current.sortValue(b);
    return (typeof x === "number" ? x - y : String(x).localeCompare(String(y))) * sort.dir;
  });
  const exportRows = () => download("carrier-invoice-audit.csv", ["Load,Invoice,Carrier,Billed,Agreed,Difference,Status", ...filtered.map((r) => [r.order_id, r.id, r.carrier_name, r.billed, r.expected, r.delta, bucketOf(r).label].join(","))].join("\n"));
  return /* @__PURE__ */ jsxs2(Fragment, { children: [
    /* @__PURE__ */ jsxs2("div", { className: "portal-tools", children: [
      /* @__PURE__ */ jsx3("input", { "aria-label": "Search invoices", className: "input", type: "search", placeholder: searchPlaceholder, value: query, onChange: (e) => setQuery(e.target.value) }),
      /* @__PURE__ */ jsx3("button", { className: "btn secondary", disabled: !filtered.length, onClick: exportRows, children: "Export CSV" })
    ] }),
    /* @__PURE__ */ jsx3("div", { className: "portal-table", children: /* @__PURE__ */ jsxs2("table", { className: "tbl", children: [
      /* @__PURE__ */ jsx3("thead", { children: /* @__PURE__ */ jsx3("tr", { children: columns.map((c) => /* @__PURE__ */ jsx3("th", { "aria-sort": sort.key === c.key ? sort.dir === 1 ? "ascending" : "descending" : void 0, children: c.sortValue ? /* @__PURE__ */ jsxs2("button", { onClick: () => setSort({ key: c.key, dir: sort.key === c.key ? -sort.dir : 1 }), children: [
        c.header,
        sort.key === c.key ? sort.dir === 1 ? " \u2191" : " \u2193" : ""
      ] }) : c.header }, c.key)) }) }),
      /* @__PURE__ */ jsxs2("tbody", { children: [
        filtered.map((r) => /* @__PURE__ */ jsx3("tr", { children: columns.map((c) => /* @__PURE__ */ jsx3("td", { style: c.key === "why" ? { whiteSpace: "normal", minWidth: 220 } : void 0, children: c.render(r) }, c.key)) }, r.id)),
        !filtered.length && /* @__PURE__ */ jsx3("tr", { children: /* @__PURE__ */ jsx3("td", { colSpan: columns.length, children: rows.length ? emptyMatch : emptyAll }) })
      ] })
    ] }) })
  ] });
}
function mountFreightPage(host, page, state, download) {
  const root = createRoot(host);
  function Workspace() {
    const [, redraw] = useState(0);
    const update = (ids, reviewed) => {
      for (const i of state.invoices.filter((i2) => ids.includes(i2.id))) {
        if (reviewed) {
          i.previous = i.status;
          i.status = "Reviewed";
        } else i.status = i.previous || (i.id === "CF-8114" ? "Matched" : "Review");
      }
      redraw((v) => v + 1);
    };
    return page === "loads" ? /* @__PURE__ */ jsx3(LoadBoard, { state }) : /* @__PURE__ */ jsx3(Audit, { state, update, download });
  }
  root.render(/* @__PURE__ */ jsx3(Workspace, {}));
  return () => root.unmount();
}
var FLAGS = [
  { key: "cover_now", label: "Cover now", tone: "bad" },
  { key: "running_late", label: "Running late", tone: "bad" },
  { key: "flying_blind", label: "Flying blind", tone: "warn" },
  { key: "unconfirmed", label: "Unconfirmed", tone: "warn" },
  { key: "delivering_today", label: "Delivering today", tone: "info" }
];
var FLAG_LABEL = {...Object.fromEntries(FLAGS.map((f) => [f.key, f.label])),on_track:"On track",completed:"Completed"};
var SEVERITY = { cover_now: 0, running_late: 1, flying_blind: 2, unconfirmed: 3, delivering_today: 4, on_track: 5, completed: 6 };
var brokerName = (code) => code || "Unassigned";
var usdC = (v) => {
  const a = Math.abs(Number(v ?? 0));
  if (a >= 1e6) return `$${(a / 1e6).toFixed(1)}M`;
  if (a >= 1e3) return `$${Math.round(a / 1e3)}K`;
  return `$${Math.round(a)}`;
};
var ms = (iso) => iso ? new Date(iso).getTime() : null;
function rel(iso, nowMs) {
  const t = ms(iso);
  if (t == null) return null;
  const diffMin = Math.round((t - nowMs) / 6e4);
  const overdue = diffMin < 0, a = Math.abs(diffMin);
  const unit = a < 60 ? `${a}m` : a < 1440 ? `${Math.round(a / 60)}h` : `${Math.round(a / 1440)}d`;
  return { txt: overdue ? `${unit} overdue` : `in ${unit}`, overdue };
}
var etTime = (iso) => iso ? new Date(iso).toLocaleTimeString("en-US", { timeZone: "America/New_York", hour: "numeric", minute: "2-digit" }) : "";
var fmtDT = (iso) => iso ? new Date(iso).toLocaleString("en-US", { timeZone: "America/New_York", month: "short", day: "numeric", hour: "numeric", minute: "2-digit" }) : "\u2014";
function reason(l, nowMs) {
  switch (l.flag) {
    case "cover_now": {
      const t = rel(l.pickupAt, nowMs);
      return { txt: t ? `Pickup ${t.txt}` : "Needs coverage", tone: "bad" };
    }
    case "running_late": {
      const t = rel(l.deliveryAt, nowMs);
      return { txt: t?.overdue ? `Delivery ${t.txt}` : "Running late", tone: "bad" };
    }
    case "flying_blind":
      return { txt: l.trackStatus ? `Tracking: ${l.trackStatus.toLowerCase()}` : "No tracking", tone: "warn" };
    case "unconfirmed": {
      const m = { S: "sent", R: "resent", X: "expiring" };
      return { txt: `Rate con ${m[l.rcStatus ?? ""] ?? "not accepted"}`, tone: "warn" };
    }
    case "delivering_today":
      return { txt: `Delivers ${etTime(l.deliveryAt)} ET`, tone: "info" };
    case "completed":
      return { txt: l.pod ? "Delivered · POD on file" : "Delivered · POD pending", tone: "info" };
    default:
      return { txt: "On track", tone: "info" };
  }
}
var urgency = (l) => ms(l.flag === "cover_now" || l.flag === "unconfirmed" ? l.pickupAt : l.deliveryAt) ?? Number.MAX_SAFE_INTEGER;
var sortUrgent = (a, b) => (SEVERITY[a.flag] ?? 9) - (SEVERITY[b.flag] ?? 9) || urgency(a) - urgency(b);
var lane = (l) => `${l.origin.city ?? "?"}, ${l.origin.state ?? "?"} \u2192 ${l.dest.city ?? "?"}, ${l.dest.state ?? "?"}`;
function matches(l, q) {
  if (!q) return true;
  const hay = `${l.blnum ?? ""} ${l.reference ?? ""} ${l.equipment ?? ""} ${l.customerId ?? ""} ${brokerName(l.agentCode)} ${l.carrierContact ?? ""} ${l.origin.city ?? ""} ${l.origin.state ?? ""} ${l.dest.city ?? ""} ${l.dest.state ?? ""}`.toLowerCase();
  return q.toLowerCase().split(/\s+/).every((w) => hay.includes(w));
}
var activate = (fn) => (e) => {
  if (e.key === "Enter" || e.key === " ") {
    e.preventDefault();
    fn();
  }
};
function FlagPill({ flag }) {
  return /* @__PURE__ */ jsx3("span", { className: "flagpill " + flag, children: FLAG_LABEL[flag] ?? flag });
}
function JourneyBar({ load }) {
  const pre = load.progress <= 0;
  const late = load.flag === "running_late";
  const pct = Math.round(load.progress * 100);
  return /* @__PURE__ */ jsxs2("div", { className: "jbar" + (pre ? " pre" : "") + (late ? " late" : ""), title: pre ? "Not picked up" : `${pct}% of route`, children: [
    /* @__PURE__ */ jsx3("span", { className: "jtick o" }),
    /* @__PURE__ */ jsx3("div", { className: "jtrack", children: !pre && /* @__PURE__ */ jsx3("div", { className: "jfill", style: { width: pct + "%" }, children: /* @__PURE__ */ jsx3("span", { className: "jmark" }) }) }),
    /* @__PURE__ */ jsx3("span", { className: "jtick d" })
  ] });
}
function Route({ load, size }) {
  return /* @__PURE__ */ jsxs2("span", { className: "route" + (size === "lg" ? " lg" : ""), children: [
    /* @__PURE__ */ jsxs2("b", { children: [
      load.origin.city ?? "?",
      ", ",
      load.origin.state ?? "?"
    ] }),
    /* @__PURE__ */ jsx3("span", { className: "arr", children: "\u2192" }),
    /* @__PURE__ */ jsxs2("b", { children: [
      load.dest.city ?? "?",
      ", ",
      load.dest.state ?? "?"
    ] })
  ] });
}
function LoadCard({
  load,
  nowMs,
  onOpen,
  showBroker = true
}) {
  const rsn = reason(load, nowMs);
  return /* @__PURE__ */ jsxs2(
    "div",
    {
      className: "lcard",
      tabIndex: 0,
      role: "button",
      "aria-label": `Open load ${load.blnum ?? load.key}`,
      onClick: () => onOpen(load),
      onKeyDown: activate(() => onOpen(load)),
      children: [
        /* @__PURE__ */ jsxs2("div", { className: "lc-head", children: [
          /* @__PURE__ */ jsx3(Route, { load }),
          /* @__PURE__ */ jsx3(FlagPill, { flag: load.flag })
        ] }),
        /* @__PURE__ */ jsx3(JourneyBar, { load }),
        /* @__PURE__ */ jsx3("div", { className: "lc-reason " + rsn.tone, children: rsn.txt }),
        /* @__PURE__ */ jsxs2("div", { className: "lc-meta", children: [
          load.blnum && /* @__PURE__ */ jsx3("b", { className: "mono", children: load.blnum }),
          load.customerId && /* @__PURE__ */ jsx3("span", { className: "code", children: load.customerId }),
          load.carrierContact && /* @__PURE__ */ jsx3("span", { className: "lc-carrier", children: load.carrierContact })
        ] }),
        /* @__PURE__ */ jsx3("div", { className: "lc-foot", children: /* @__PURE__ */ jsxs2("span", { className: "lc-who", children: [
          showBroker ? `${brokerName(load.agentCode)} \xB7 ` : "",
          load.statusDescr ?? "",
          load.asset ? " \xB7 Asset" : ""
        ] }) })
      ]
    }
  );
}
function LoadRow({
  load,
  nowMs,
  selected,
  onOpen
}) {
  const rsn = reason(load, nowMs);
  return /* @__PURE__ */ jsxs2(
    "div",
    {
      className: "lrow" + (selected ? " sel" : ""),
      onClick: () => onOpen(load),
      tabIndex: 0,
      role: "button",
      "aria-label": `Open load ${load.blnum ?? load.key}`,
      onKeyDown: activate(() => onOpen(load)),
      children: [
        /* @__PURE__ */ jsx3("span", { className: "sevdot " + rsn.tone }),
        /* @__PURE__ */ jsxs2("div", { className: "lrow-main", children: [
          /* @__PURE__ */ jsx3(Route, { load }),
          /* @__PURE__ */ jsx3("span", { className: "lrow-reason " + rsn.tone, children: rsn.txt })
        ] }),
        /* @__PURE__ */ jsx3("div", { className: "lrow-bar", children: /* @__PURE__ */ jsx3(JourneyBar, { load }) }),
        /* @__PURE__ */ jsx3("span", { className: "mono lrow-bl", children: load.blnum ?? "\u2014" }),
        /* @__PURE__ */ jsx3("span", { className: "lrow-broker", children: brokerName(load.agentCode) }),
        /* @__PURE__ */ jsx3("span", { className: "lrow-gross mono", children: usdC(load.gross) })
      ]
    }
  );
}
function KpiStrip({
  counts,
  inFlight,
  filter,
  onFilter
}) {
  const tone = {
    cover_now: "var(--bad)",
    running_late: "var(--bad)",
    flying_blind: "var(--warn)",
    unconfirmed: "var(--warn)",
    delivering_today: "var(--accent-2)"
  };
  return /* @__PURE__ */ jsxs2("div", { className: "kpistrip panel", children: [
    FLAGS_FOR_KPI.map((f) => {
      const n = counts[f.key] || 0;
      return /* @__PURE__ */ jsxs2(
        "button",
        {
          className: "kpitile" + (filter === f.key ? " on" : ""),
          "aria-pressed": filter === f.key,
          onClick: () => onFilter(filter === f.key ? null : f.key),
          children: [
            /* @__PURE__ */ jsx3("span", { className: "kpi-n", style: { color: n ? tone[f.key] : "var(--muted-2)" }, children: n }, n),
            /* @__PURE__ */ jsx3("span", { className: "kpi-l", children: f.label })
          ]
        },
        f.key
      );
    }),
    /* @__PURE__ */ jsxs2("div", { className: "kpitile static", children: [
      /* @__PURE__ */ jsx3("span", { className: "kpi-n", style: { color: "var(--ink)" }, children: usdC(inFlight) }),
      /* @__PURE__ */ jsx3("span", { className: "kpi-l", children: "In flight" })
    ] })
  ] });
}
var FLAGS_FOR_KPI = [
  { key: "cover_now", label: "Cover now" },
  { key: "running_late", label: "Running late" },
  { key: "flying_blind", label: "Flying blind" },
  { key: "unconfirmed", label: "Unconfirmed" },
  { key: "delivering_today", label: "Delivering today" }
];
function ZeroState({ msg, celebrate }) {
  return /* @__PURE__ */ jsxs2("div", { className: "zerostate" + (celebrate ? " party" : ""), children: [
    celebrate && /* @__PURE__ */ jsx3("span", { className: "burst", children: [0, 1, 2, 3, 4, 5].map((i) => /* @__PURE__ */ jsx3("i", { style: { "--i": i } }, i)) }),
    /* @__PURE__ */ jsx3("span", { children: msg || "Nothing needs attention right now. \u{1F389}" })
  ] });
}
var RefreshIcon = RefreshCw;
var CloseIcon = X;
var EmptyIcon = MousePointerClick;
var AlertIcon = TriangleAlert;
function DetailPanel({
  load,
  nowMs,
  onClose,
  pinned
}) {
  if (!load) {
    return pinned ? /* @__PURE__ */ jsx3("aside", { className: "detail pinned empty", children: /* @__PURE__ */ jsxs2("div", { className: "detail-empty", children: [
      /* @__PURE__ */ jsx3(EmptyIcon, { size: 20, strokeWidth: 1.75 }),
      /* @__PURE__ */ jsx3("span", { children: "Select a load to work it" })
    ] }) }) : null;
  }
  const rsn = reason(load, nowMs);
  const pre = load.progress <= 0;
  const pk = !load.actualPickupAt && rel(load.pickupAt, nowMs), dv = !load.actualDeliveryAt && rel(load.deliveryAt, nowMs);
  const content = /* @__PURE__ */ jsxs2(Fragment, { children: [
    /* @__PURE__ */ jsxs2(Row, { align: "start", justify: "between", className: "detail-head", children: [
      /* @__PURE__ */ jsxs2("div", { children: [
        /* @__PURE__ */ jsx3("div", { className: "eyebrow", children: FLAG_LABEL[load.flag] ?? load.flag }),
        /* @__PURE__ */ jsx3("div", { className: "detail-bl mono", children: load.blnum ?? "\u2014" })
      ] }),
      /* @__PURE__ */ jsxs2(Row, { children: [
        /* @__PURE__ */ jsx3(FlagPill, { flag: load.flag }),
        !pinned && onClose && /* @__PURE__ */ jsx3("button", { "data-autofocus": true, className: "iconbtn", title: "Close", "aria-label": "Close detail", onClick: onClose, children: /* @__PURE__ */ jsx3(CloseIcon, { size: 15, strokeWidth: 1.75 }) })
      ] })
    ] }),
    /* @__PURE__ */ jsx3("div", { className: "lc-reason " + rsn.tone, style: { fontSize: "var(--fs-body)" }, children: rsn.txt }),
    /* @__PURE__ */ jsxs2("div", { className: "timeline", children: [
      /* @__PURE__ */ jsxs2("div", { className: "tl-stop", children: [
        /* @__PURE__ */ jsx3("span", { className: "tl-dot" + (pre ? " hot" : " done") }),
        /* @__PURE__ */ jsxs2("div", { children: [
          /* @__PURE__ */ jsxs2("div", { className: "tl-city", children: [
            load.origin.city ?? "?",
            ", ",
            load.origin.state ?? "?"
          ] }),
          /* @__PURE__ */ jsxs2("div", { className: "tl-when mono", children: [
            "Pickup \xB7 ",
            fmtDT(load.pickupAt),
            " ET",
            pk && /* @__PURE__ */ jsxs2("span", { className: pk.overdue && pre ? "bad" : "", children: [
              " \xB7 ",
              pk.txt
            ] })
          ] })
        ] })
      ] }),
      /* @__PURE__ */ jsx3("div", { className: "tl-line", children: /* @__PURE__ */ jsx3("i", { style: { height: Math.round(load.progress * 100) + "%" } }) }),
      /* @__PURE__ */ jsxs2("div", { className: "tl-stop", children: [
        /* @__PURE__ */ jsx3("span", { className: "tl-dot" + (load.progress >= 1 ? " done" : "") }),
        /* @__PURE__ */ jsxs2("div", { children: [
          /* @__PURE__ */ jsxs2("div", { className: "tl-city", children: [
            load.dest.city ?? "?",
            ", ",
            load.dest.state ?? "?"
          ] }),
          /* @__PURE__ */ jsxs2("div", { className: "tl-when mono", children: [
            "Delivery \xB7 ",
            fmtDT(load.deliveryAt),
            " ET",
            dv && /* @__PURE__ */ jsxs2("span", { className: dv.overdue ? "bad" : "", children: [
              " \xB7 ",
              dv.txt
            ] })
          ] })
        ] })
      ] })
    ] }),
    /* @__PURE__ */ jsxs2(AutoGrid, { minItemWidth: 140, gap: 3, className: "detail-grid", children: [
      /* @__PURE__ */ jsxs2("div", { children: [
        /* @__PURE__ */ jsx3("div", { className: "dg-l", children: "Customer" }),
        /* @__PURE__ */ jsx3("span", { className: "code", children: load.customerId ?? "\u2014" })
      ] }),
      /* @__PURE__ */ jsxs2("div", { children: [
        /* @__PURE__ */ jsx3("div", { className: "dg-l", children: "Broker" }),
        /* @__PURE__ */ jsx3("div", { className: "dg-v", children: brokerName(load.agentCode) })
      ] }),
      /* @__PURE__ */ jsxs2("div", { children: [
        /* @__PURE__ */ jsx3("div", { className: "dg-l", children: "Gross" }),
        /* @__PURE__ */ jsx3("div", { className: "dg-v mono", children: usdC(load.gross) })
      ] }),
      /* @__PURE__ */ jsxs2("div", { children: [
        /* @__PURE__ */ jsx3("div", { className: "dg-l", children: "Miles" }),
        /* @__PURE__ */ jsx3("div", { className: "dg-v mono", children: load.miles != null ? load.miles.toLocaleString() : "\u2014" })
      ] }),
      /* @__PURE__ */ jsxs2("div", { children: [
        /* @__PURE__ */ jsx3("div", { className: "dg-l", children: "Carrier" }),
        /* @__PURE__ */ jsx3("div", { className: "dg-v", children: load.carrierContact || /* @__PURE__ */ jsx3("span", { className: "bad", style: { fontWeight: 600 }, children: "Not assigned" }) })
      ] }),
      /* @__PURE__ */ jsxs2("div", { children: [
        /* @__PURE__ */ jsx3("div", { className: "dg-l", children: "Dispatch" }),
        /* @__PURE__ */ jsx3("div", { className: "dg-v mono", children: load.carrierPhone || "\u2014" })
      ] })
    ] }),
    jsx3("dl",{className:"freight-detail-records",children:[
      ["Order reference",load.reference],["Equipment",load.equipment],
      ["Pickup actual",load.actualPickupAt?fmtDT(load.actualPickupAt)+" ET":null],
      ["Delivery actual",load.actualDeliveryAt?fmtDT(load.actualDeliveryAt)+" ET":null],
      ["Delivery ETA",load.etaAt?fmtDT(load.etaAt)+" ET":null],
      ["Last tracking ping",load.lastPingAt?fmtDT(load.lastPingAt)+" ET":null],
      ["Proof of delivery",load.pod?"On file":load.actualDeliveryAt?"Pending":"Not due"],
      ["Rate confirmation",load.confirmed?"Accepted":load.carrierContact?"Pending":"Unassigned"],
      ["Billing hold",load.billingHold||"None on record"]
    ].map(([label,value])=>jsxs2("div",{children:[jsx3("dt",{children:label}),jsx3("dd",{children:value||"—"})]},label))}),
    jsx3(Row,{className:"detail-acts",children: [
      jsx3("button",{className:"btn secondary","data-detail":"rate","data-id":load.key,children:load.carrierContact?"Rate Confirmation":"Assign carrier"}),
      load.actualDeliveryAt?jsx3("button",{className:"btn secondary","data-detail":"load","data-id":load.key,children:"Review billing"}):null
    ]}),
    /* @__PURE__ */ jsx3(Row, { className: "detail-acts", children: load.followup ? /* @__PURE__ */ jsx3("span", { className: "tag ok", children: "Dispatch follow-up recorded" }) : /* @__PURE__ */ jsx3("button", { className: "btn primary", "data-change": "load", "data-id": load.key, children: "Record dispatch follow-up" }) })
  ] });
  return pinned ? /* @__PURE__ */ jsx3("aside", { className: "detail pinned", children: content }) : /* @__PURE__ */ jsx3(
    DialogOverlay,
    {
      as: "aside",
      scrimClassName: "detail-scrim",
      className: "detail over",
      onClose: () => onClose?.(),
      "aria-label": `Load ${load.blnum ?? load.key} detail`,
      children: content
    }
  );
}
var VIEWS = [
  { key: "lanes", label: "Lanes" },
  { key: "queue", label: "Queue" },
  { key: "floor", label: "Floor" }
];
function LoadBoard({ state }) {
  const nowMs=state.snapshot;
  const board=useMemo(()=>adaptBoard(state),[state]);
  const initialParams=new URLSearchParams(location.hash.split("?")[1]);
  const initialView=initialParams.get("view");
  const [view,setView]=useState(["lanes","queue","floor","map"].includes(initialView)?initialView:"lanes");
  const [scope,setScope]=useState(initialParams.get("scope")==="mine"?"mine":"all");
  const [broker,setBroker]=useState(initialParams.get("broker"));
  const [history,setHistory]=useState(initialParams.get("history")==="yes");
  const [refreshed,setRefreshed]=useState(false);
  const clearedFlags=[];
  useEffect(()=>{
    const params=new URLSearchParams();
    if(view!=="lanes") params.set("view",view);
    if(scope==="mine") params.set("scope",scope);
    if(broker&&view==="floor") params.set("broker",broker);
    if(history) params.set("history","yes");
    window.history.replaceState(null,"","#loads"+(params.size?"?"+params.toString():""));
  },[view,scope,broker,history]);
  const [search, setSearch] = useState(initialParams.get("load")||"");
  const [flagFilter, setFlagFilter] = useState(null);
  const [selected, setSelected] = useState(board.find(l=>l.key===initialParams.get("load"))||null);
  useEffect(() => {
    const h = (e) => {
      const tag = e.target?.tagName;
      if (e.key === "/" && tag !== "INPUT" && tag !== "TEXTAREA") {
        e.preventDefault();
        document.querySelector(".searchbar .input")?.focus();
      }
    };
    document.addEventListener("keydown", h);
    return () => document.removeEventListener("keydown", h);
  }, []);
  const switchView = (v) => {
    setView(v);
    setSelected(null);
  };
  const scoped=useMemo(()=>board.filter(l=>scope==="all"||l.agentCode==="Avery Chen"),[board,scope]);
  const visible=useMemo(()=>scoped.filter(l=>l.flag!=="completed"&&matches(l,search)),[scoped,search]);
  const attention=useMemo(()=>visible.filter(l=>l.flag!=="on_track"),[visible]);
  const historyLoads=useMemo(()=>scoped.filter(l=>l.flag==="completed"&&matches(l,search)),[scoped,search]);
  const queueLoads=history ? [...visible,...historyLoads] : search.trim() ? visible : attention;
  const counts = useMemo(() => {
    const c = {};
    attention.forEach((l) => {
      c[l.flag] = (c[l.flag] || 0) + 1;
    });
    return c;
  }, [attention]);
  const inFlight = useMemo(() => visible.reduce((s, l) => s + (l.gross || 0), 0), [visible]);
  const needAttention = attention.length;
  const activeTotal = visible.length;
  const searching = search.trim().length > 0;
  const selectedLive = selected ? (view==='queue'?queueLoads:visible).find(l=>l.key===selected.key)??null : null;
  const title = broker && view === "floor" ? brokerName(broker) : "Load Board";
  const counted = `${activeTotal.toLocaleString()} active \xB7 ${needAttention} need attention`;
  const description=(scope==="mine"?"Avery Chen’s loads":"Sample floor triage")+" · "+counted;
  return /* @__PURE__ */ jsxs2(Fragment, { children: [
    /* @__PURE__ */ jsxs2("div", { className: "board", children: [
      /* @__PURE__ */ jsxs2("div", { className: "headrow", children: [
        /* @__PURE__ */ jsx3(ProductHeading, { eyebrow: "Operations", title, description }),
        /* @__PURE__ */ jsxs2(Row, { className: "head-acts", children: [
          jsx3("div",{className:"seg",role:"group","aria-label":"Load scope",children:[
            ["mine","Your loads"],["all","All loads"]
          ].map(([key,label])=>jsx3("button",{type:"button",className:scope===key?"on":"","aria-pressed":scope===key,
            onClick:()=>{setScope(key);setBroker(null);setSelected(null);},children:label},key))}),
          /* @__PURE__ */ jsx3("div", { className: "seg", role: "group", "aria-label": "Board layout", children: VIEWS.map((v) => /* @__PURE__ */ jsx3(
            "button",
            {
              "aria-pressed": view === v.key,
              className: view === v.key ? "on" : "",
              onClick: () => switchView(v.key),
              children: v.label
            },
            v.key
          )) }),
          /* @__PURE__ */ jsxs2("div", { className: "searchbar", children: [
            /* @__PURE__ */ jsx3("span", { className: "ico", children: /* @__PURE__ */ jsx3(Search, { size: 15, strokeWidth: 1.75 }) }),
            /* @__PURE__ */ jsx3(
              "input",
              {
                className: "input",
                placeholder: "Search loads, brokers, equipment…",
                type: "search",
                value: search,
                onChange: (e) => setSearch(e.target.value),
                "aria-label": "Search loads"
              }
            ),
            !search && /* @__PURE__ */ jsx3("span", { className: "kbd", children: "/" })
          ] }),
          jsx3("button",{type:"button",className:"btn ghost","aria-pressed":view==="map",
            onClick:()=>switchView(view==="map"?"lanes":"map"),children:view==="map"?"Back to board":"Map view"}),
          jsxs2("button",{className:"btn secondary",onClick:()=>setRefreshed(true),children:[
            jsx3(RefreshIcon,{size:14})," Refresh sample"
          ]})
        ] })
      ] }),
      jsxs2("div",{className:"freight-board-asof",children:[
        jsx3("span",{children:"Fictional dispatch snapshot · "+snapshotLabel}),
        jsx3("span",{role:"status",children:refreshed?"Sample refreshed · timestamps preserved":""})
      ]}),
      view==="queue"&&jsx3("label",{className:"freight-history-toggle",children:jsxs2(Fragment,{children:[
        jsx3("input",{type:"checkbox",checked:history,onChange:e=>{setHistory(e.target.checked);setFlagFilter(null);setSelected(null);}}),
        " Include completed and on-track loads"
      ]})}),
      /* @__PURE__ */ jsx3("div", { className: "controlrow", children: /* @__PURE__ */ jsx3(KpiStrip, { counts, inFlight, filter: flagFilter, onFilter: (f) => setFlagFilter(f) }) }),
      view === "lanes" ? /* @__PURE__ */ jsx3(LanesView, { loads: attention, nowMs, flagFilter, onOpen: setSelected, clearedFlags }) : view === "queue" ? /* @__PURE__ */ jsx3(
        QueueView,
        {
          loads: queueLoads,
          nowMs,
          flagFilter,
          setFlagFilter,
          selected: selectedLive,
          setSelected,
          clearedFlags,
          searching
        }
      ) : view==="map" ? jsx3(FreightMap,{loads:visible.filter(l=>!flagFilter||l.flag===flagFilter),onOpen:setSelected}) : /* @__PURE__ */ jsx3(
        FloorView,
        {
          visible,
          attention,
          nowMs,
          broker,
          setBroker,
          onOpen: setSelected,
          clearedFlags,
          searching
        }
      )
    ] }),
    view !== "queue" && selectedLive && /* @__PURE__ */ jsx3(DetailPanel, { load: selectedLive, nowMs, onClose: () => setSelected(null) })
  ] });
}
function Lane({ flag, loads, nowMs, onOpen, justCleared }) {
  const [shown, setShown] = useState(8);
  const meta = FLAGS.find((f) => f.key === flag);
  const gross = loads.reduce((s, l) => s + (l.gross || 0), 0);
  return /* @__PURE__ */ jsxs2("section", { className: "lane tone-" + meta.tone, children: [
    /* @__PURE__ */ jsxs2("header", { className: "lane-head", children: [
      /* @__PURE__ */ jsx3("span", { className: "lane-title", children: meta.label }),
      /* @__PURE__ */ jsx3("span", { className: "lane-ct mono", children: loads.length }),
      /* @__PURE__ */ jsx3("span", { className: "lane-gross mono", children: loads.length ? usdC(gross) : "" })
    ] }),
    /* @__PURE__ */ jsx3("div", { className: "lane-body", children: loads.length === 0 ? /* @__PURE__ */ jsx3(ZeroState, { celebrate: justCleared, msg: justCleared ? "Lane cleared. \u{1F389}" : "Nothing here right now." }) : /* @__PURE__ */ jsxs2(Fragment, { children: [
      loads.slice(0, shown).map((l) => /* @__PURE__ */ jsx3(LoadCard, { load: l, nowMs, onOpen }, l.key)),
      loads.length > shown && /* @__PURE__ */ jsxs2("button", { className: "lane-more", onClick: () => setShown(shown + 12), children: [
        "Show 12 more ",
        /* @__PURE__ */ jsxs2("span", { className: "mono", children: [
          "\xB7 ",
          loads.length - shown,
          " remaining"
        ] })
      ] })
    ] }) })
  ] });
}
function LanesView({ loads, nowMs, flagFilter, onOpen, clearedFlags }) {
  const lanes = FLAGS.filter((f) => !flagFilter || f.key === flagFilter);
  return /* @__PURE__ */ jsx3("div", { className: "lanes" + (flagFilter ? " solo" : ""), children: lanes.map((f) => /* @__PURE__ */ jsx3(
    Lane,
    {
      flag: f.key,
      nowMs,
      loads: loads.filter((l) => l.flag === f.key).sort((a, b) => urgency(a) - urgency(b)),
      onOpen,
      justCleared: clearedFlags.includes(f.key)
    },
    f.key
  )) });
}
function QueueView({ loads, nowMs, flagFilter, setFlagFilter, selected, setSelected, clearedFlags, searching }) {
  const [shown, setShown] = useState(40);
  const list = useMemo(
    () => loads.filter((l) => !flagFilter || l.flag === flagFilter).sort(sortUrgent),
    [loads, flagFilter]
  );
  const counts = useMemo(() => {
    const c = {};
    loads.forEach((l) => {
      c[l.flag] = (c[l.flag] || 0) + 1;
    });
    return c;
  }, [loads]);
  useEffect(() => {
    const h = (e) => {
      const tag = e.target?.tagName;
      if (document.querySelector("dialog[open]") || tag === "INPUT" || tag === "TEXTAREA") return;
      if (!["j", "k", "ArrowDown", "ArrowUp"].includes(e.key)) return;
      e.preventDefault();
      const idx = list.findIndex((l) => selected && l.key === selected.key);
      const next = e.key === "j" || e.key === "ArrowDown" ? Math.min(idx + 1, list.length - 1) : Math.max(idx - 1, 0);
      if (list[next]) setSelected(list[next]);
    };
    document.addEventListener("keydown", h);
    return () => document.removeEventListener("keydown", h);
  }, [list, selected, setSelected]);
  return /* @__PURE__ */ jsxs2(Row, { gap: 4, align: "start", className: "queue", children: [
    /* @__PURE__ */ jsxs2("div", { className: "queue-list", children: [
      /* @__PURE__ */ jsxs2(Row, { className: "chips", children: [
        /* @__PURE__ */ jsxs2("button", { className: "fchip" + (!flagFilter ? " on" : ""), onClick: () => setFlagFilter(null), children: [
          "All ",
          /* @__PURE__ */ jsx3("span", { className: "mono", children: loads.length })
        ] }),
        FLAGS.map((f) => /* @__PURE__ */ jsxs2(
          "button",
          {
            className: "fchip" + (flagFilter === f.key ? " on" : ""),
            onClick: () => setFlagFilter(flagFilter === f.key ? null : f.key),
            children: [
              f.label,
              " ",
              /* @__PURE__ */ jsx3("span", { className: "mono", children: counts[f.key] || 0 })
            ]
          },
          f.key
        )),
        /* @__PURE__ */ jsx3("span", { className: "chips-hint mono", children: "j / k to move" })
      ] }),
      list.length === 0 ? searching ? /* @__PURE__ */ jsx3(ZeroState, { msg: "No loads match your search." }) : /* @__PURE__ */ jsx3(ZeroState, { celebrate: clearedFlags.length > 0 }) : /* @__PURE__ */ jsxs2(Fragment, { children: [
        /* @__PURE__ */ jsx3("div", { className: "lrows", children: list.slice(0, shown).map((l) => /* @__PURE__ */ jsx3(LoadRow, { load: l, nowMs, selected: !!selected && selected.key === l.key, onOpen: setSelected }, l.key)) }),
        list.length > shown && /* @__PURE__ */ jsxs2("button", { className: "lane-more", onClick: () => setShown(shown + 40), children: [
          "Show 40 more ",
          /* @__PURE__ */ jsxs2("span", { className: "mono", children: [
            "\xB7 ",
            list.length - shown,
            " remaining"
          ] })
        ] })
      ] })
    ] }),
    /* @__PURE__ */ jsx3(DetailPanel, { pinned: true, load: selected, nowMs })
  ] });
}
function HeatCell({ v, tone }) {
  const max = tone === "bad" ? 10 : 30;
  const pct = Math.min(1, v / max);
  const style = v ? { background: `color-mix(in oklab, var(--${tone}-bg) ${Math.round(30 + pct * 70)}%, transparent)`, color: `var(--${tone})`, fontWeight: 700 } : { color: "var(--muted-2)" };
  return /* @__PURE__ */ jsx3("td", { className: "num heat", style, children: v });
}
function MixBar({ b }) {
  const total = Math.max(1, b.attention);
  const seg = (n, color) => n > 0 ? /* @__PURE__ */ jsx3("i", { style: { width: Math.max(3, n / total * 100) + "%", background: color } }, color) : null;
  return /* @__PURE__ */ jsxs2("div", { className: "mixbar", title: `${b.cover} cover \xB7 ${b.late} late \xB7 ${b.blind} blind \xB7 ${b.unconf} unconfirmed`, children: [
    seg(b.cover + b.late, "var(--bad)"),
    seg(b.blind + b.unconf, "var(--warn)")
  ] });
}
function FloorView({ visible, attention, nowMs, broker, setBroker, onOpen, clearedFlags, searching }) {
  const rows = useMemo(() => {
    const by = {};
    for (const l of visible) {
      const code = l.agentCode;
      const k = code ?? "\u2014";
      const b = by[k] ||= { code, name: brokerName(code), cover: 0, late: 0, blind: 0, unconf: 0, attention: 0, active: 0, grossK: 0 };
      b.active++;
      b.grossK += (l.gross || 0) / 1e3;
      if (l.flag === "cover_now") b.cover++;
      else if (l.flag === "running_late") b.late++;
      else if (l.flag === "flying_blind") b.blind++;
      else if (l.flag === "unconfirmed") b.unconf++;
    }
    return Object.values(by).map((b) => ({ ...b, attention: b.cover + b.late + b.blind + b.unconf })).sort((a, b) => b.cover - a.cover || b.attention - a.attention || b.active - a.active);
  }, [visible]);
  const hot = rows.filter((r) => r.attention > 0);
  const clear = rows.filter((r) => r.attention === 0);
  const coverLoads = useMemo(() => attention.filter((l) => l.flag === "cover_now").sort((a, b) => urgency(a) - urgency(b)), [attention]);
  if (broker) {
    const mine = attention.filter((l) => l.agentCode === broker).sort(sortUrgent);
    return /* @__PURE__ */ jsxs2("div", { className: "brokerview", children: [
      /* @__PURE__ */ jsxs2("div", { className: "broker-head", children: [
        /* @__PURE__ */ jsx3("a", { className: "backlink", href: "#", onClick: (e) => {
          e.preventDefault();
          setBroker(null);
        }, children: "\u2190 Floor" }),
        /* @__PURE__ */ jsx3("h2", { className: "broker-name", children: brokerName(broker) }),
        /* @__PURE__ */ jsxs2("span", { className: "broker-sub", children: [
          mine.length,
          " loads needing attention"
        ] })
      ] }),
      mine.length === 0 ? /* @__PURE__ */ jsx3(ZeroState, { celebrate: !searching && clearedFlags.length > 0, msg: searching ? "No loads match your search." : "Nothing on this broker's plate. \u{1F389}" }) : FLAGS.map((f) => {
        const fl = mine.filter((l) => l.flag === f.key);
        if (!fl.length) return null;
        return /* @__PURE__ */ jsxs2("div", { children: [
          /* @__PURE__ */ jsxs2(Row, { align: "baseline", className: "lanehdr", style: { marginTop: "var(--sp-5)" }, children: [
            /* @__PURE__ */ jsx3("h2", { className: "eyebrow", children: f.label }),
            /* @__PURE__ */ jsx3("span", { className: "lanehdr-ct", children: fl.length })
          ] }),
          /* @__PURE__ */ jsx3("div", { className: "cardgrid", children: fl.map((l) => /* @__PURE__ */ jsx3(LoadCard, { load: l, nowMs, onOpen, showBroker: false }, l.key)) })
        ] }, f.key);
      })
    ] });
  }
  return /* @__PURE__ */ jsxs2(Row, { gap: 5, align: "start", className: "floor", children: [
    /* @__PURE__ */ jsxs2("div", { className: "floor-main", children: [
      /* @__PURE__ */ jsxs2(Row, { align: "baseline", className: "lanehdr", children: [
        /* @__PURE__ */ jsx3("h2", { className: "eyebrow", children: "Floor \u2014 who's on fire" }),
        /* @__PURE__ */ jsxs2("span", { className: "lanehdr-ct", children: [
          hot.length,
          " ",
          hot.length === 1 ? "broker" : "brokers"
        ] })
      ] }),
      hot.length === 0 ? /* @__PURE__ */ jsx3(ZeroState, { celebrate: !searching && clearedFlags.length > 0, msg: searching ? "No loads match your search." : "The floor is clear. \u{1F389}" }) : /* @__PURE__ */ jsx3(TableScroll, { label: "Broker floor activity", children: /* @__PURE__ */ jsxs2("table", { className: "tbl floor-tbl", children: [
        /* @__PURE__ */ jsx3("thead", { children: /* @__PURE__ */ jsxs2("tr", { children: [
          /* @__PURE__ */ jsx3("th", { children: "Broker" }),
          /* @__PURE__ */ jsx3("th", { className: "num", children: "Cover now" }),
          /* @__PURE__ */ jsx3("th", { className: "num", children: "Late" }),
          /* @__PURE__ */ jsx3("th", { className: "num", children: "Blind" }),
          /* @__PURE__ */ jsx3("th", { className: "num", children: "Unconf." }),
          /* @__PURE__ */ jsx3("th", { style: { width: 90 }, children: "Mix" }),
          /* @__PURE__ */ jsx3("th", { className: "num", children: "Active" }),
          /* @__PURE__ */ jsx3("th", { className: "num", children: "In flight" })
        ] }) }),
        /* @__PURE__ */ jsx3("tbody", { children: hot.map((b) => /* @__PURE__ */ jsxs2(
          "tr",
          {
            className: "floor-row",
            onClick: () => b.code && setBroker(b.code),
            tabIndex: 0,
            onKeyDown: activate(() => setBroker(b.code)),
            style: b.code ? void 0 : { cursor: "default" },
            children: [
              /* @__PURE__ */ jsx3("td", { children: /* @__PURE__ */ jsx3("span", { className: b.code ? "rowlink" : "muted", children: b.name }) }),
              /* @__PURE__ */ jsx3(HeatCell, { v: b.cover, tone: "bad" }),
              /* @__PURE__ */ jsx3(HeatCell, { v: b.late, tone: "bad" }),
              /* @__PURE__ */ jsx3(HeatCell, { v: b.blind, tone: "warn" }),
              /* @__PURE__ */ jsx3(HeatCell, { v: b.unconf, tone: "warn" }),
              /* @__PURE__ */ jsx3("td", { children: /* @__PURE__ */ jsx3(MixBar, { b }) }),
              /* @__PURE__ */ jsx3("td", { className: "num", style: { color: "var(--muted)" }, children: b.active }),
              /* @__PURE__ */ jsxs2("td", { className: "num mono", children: [
                "$",
                Math.round(b.grossK),
                "K"
              ] })
            ]
          },
          b.code ?? "unassigned"
        )) })
      ] }) }),
      clear.length > 0 && /* @__PURE__ */ jsxs2("p", { className: "floor-tail", children: [
        "+ ",
        clear.length,
        " ",
        clear.length === 1 ? "broker" : "brokers",
        " with nothing on fire"
      ] })
    ] }),
    /* @__PURE__ */ jsxs2("aside", { className: "floor-rail", children: [
      /* @__PURE__ */ jsxs2(Row, { align: "baseline", className: "lanehdr", children: [
        /* @__PURE__ */ jsx3("h2", { className: "eyebrow", children: "Needs coverage now" }),
        /* @__PURE__ */ jsxs2("span", { className: "lanehdr-ct", children: [
          coverLoads.length,
          " loads \xB7 floor-wide"
        ] })
      ] }),
      /* @__PURE__ */ jsx3("div", { className: "rail-body", children: coverLoads.length === 0 ? /* @__PURE__ */ jsx3(ZeroState, { celebrate: !searching && clearedFlags.includes("cover_now"), msg: searching ? "No loads match your search." : "Every load is covered. \u{1F389}" }) : coverLoads.map((l) => /* @__PURE__ */ jsx3(LoadCard, { load: l, nowMs, onOpen }, l.key)) })
    ] })
  ] });
}
var BUCKET_ORDER = [
  "Billed more",
  "No pay on file",
  "Unverified",
  "No load",
  "Billed less",
  "Agrees"
];
function bucketOf(r) {
  if (r.verdict === "over") return { label: "Billed more", cls: "sev-block" };
  if (r.verdict === "no-pay") return { label: "No pay on file", cls: "sev-warn" };
  if (r.verdict === "unmatched") return { label: "No load", cls: "sev-warn" };
  if (r.confidence === "low") return { label: "Unverified", cls: "sev-warn" };
  if (r.verdict === "under") return { label: "Billed less", cls: "sev-info" };
  return { label: "Agrees", cls: "sev-info" };
}
function workOf(r) {
  if (r.reviewed) return "done";
  if (bucketOf(r).label === "Agrees") return "agrees";
  return "attention";
}
var usd = (v) => v == null ? "\u2014" : v.toLocaleString("en-US", { style: "currency", currency: "USD" });
var signedUsd = (v) => (v != null && v > 0 ? "+" : "") + usd(v);
function Audit({ state, update, download }) {
  const rows = state.invoices.map((i) => ({ id: i.id, invoice_number: i.id, order_id: i.load, carrier_name: i.carrier, billed: i.amount, expected: i.supported, delta: i.amount - i.supported, verdict: i.amount > i.supported ? "over" : "match", confidence: i.confidence || (i.id === "CF-8127" ? "low" : "high"), total_evidence: i.document, flags: i.status === "Review" || i.status === "Matched" ? [] : [i.status], reviewed: !["Review", "Matched"].includes(i.status), audited_at: i.auditedAt || "2026-12-11" }));
  const open = rows.filter((r) => !r.reviewed);
  const over = open.filter((r) => r.verdict === "over");
  const noPay = open.filter((r) => r.verdict === "no-pay");
  const unverified = open.filter((r) => r.verdict === "match" && r.confidence === "low");
  const unmatched = open.filter((r) => r.verdict === "unmatched");
  const under = open.filter((r) => r.verdict === "under");
  const agree = open.filter((r) => r.verdict === "match" && r.confidence === "high");
  const exposure = over.reduce((s, r) => s + (r.delta ?? 0), 0);
  return /* @__PURE__ */ jsxs2("div", { children: [
    /* @__PURE__ */ jsx3(ProductHeading, { eyebrow: "Payables", title: "Carrier invoice audit", description: "Review carrier invoices and resolve differences before payment." }),
    /* @__PURE__ */ jsxs2("div", { className: "ds-metrics", children: [
      /* @__PURE__ */ jsx3(WorkspaceMetric, { tone: "blue", label: "Unreviewed", value: open.length, detail: "In the current queue" }),
      /* @__PURE__ */ jsx3(WorkspaceMetric, { tone: "peach", label: "Billed above agreed", value: exposure.toLocaleString("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 }), detail: `${over.length} invoice${over.length === 1 ? "" : "s"} to check` }),
      /* @__PURE__ */ jsx3(WorkspaceMetric, { tone: "yellow", label: "Need verification", value: noPay.length + unverified.length + unmatched.length, detail: "Missing pay, low confidence, or unmatched" }),
      /* @__PURE__ */ jsx3(WorkspaceMetric, { tone: "pink", label: "High-confidence matches", value: agree.length, detail: "Among unreviewed invoices" })
    ] }),
    /* @__PURE__ */ jsxs2("div", { className: "pagehead", children: [
      over.length > 0 && /* @__PURE__ */ jsxs2("span", { className: "pill bad", children: [
        over.length,
        " billed more"
      ] }),
      noPay.length > 0 && /* @__PURE__ */ jsxs2("span", { className: "pill", children: [
        noPay.length,
        " no pay on file"
      ] }),
      unverified.length > 0 && /* @__PURE__ */ jsxs2("span", { className: "pill", children: [
        unverified.length,
        " unverified"
      ] }),
      unmatched.length > 0 && /* @__PURE__ */ jsxs2("span", { className: "pill", children: [
        unmatched.length,
        " unmatched"
      ] }),
      under.length > 0 && /* @__PURE__ */ jsxs2("span", { className: "pill", children: [
        under.length,
        " billed less"
      ] }),
      agree.length > 0 && /* @__PURE__ */ jsxs2("span", { className: "pill", children: [
        agree.length,
        " agree"
      ] })
    ] }),
    /* @__PURE__ */ jsx3(AuditTable, { rows, update, download })
  ] });
}
var SCOPE_LABEL = {
  attention: "Needs attention",
  agrees: "Agrees",
  done: "Done",
  all: "All"
};
function AuditTable({ rows, update, download }) {
  const pending = false, busy = null, bulkBusy = false, error = null;
  const toggleReviewed = (r) => update([r.id], !r.reviewed);
  const markAgreesDone = () => update(rows.filter((r) => workOf(r) === "agrees").map((r) => r.id), true);
  const [scope, setScope] = useState("attention");
  const counts = useMemo(() => {
    const c = { attention: 0, agrees: 0, done: 0, all: rows.length };
    for (const r of rows) c[workOf(r)]++;
    return c;
  }, [rows]);
  const visible = useMemo(
    () => scope === "all" ? rows : rows.filter((r) => workOf(r) === scope),
    [rows, scope]
  );
  const columns = [
    {
      key: "bucket",
      header: "Status",
      sortValue: (r) => BUCKET_ORDER.indexOf(bucketOf(r).label),
      filter: { label: "status", value: (r) => bucketOf(r).label },
      render: (r) => /* @__PURE__ */ jsxs2("span", { className: bucketOf(r).cls, children: [
        bucketOf(r).label,
        r.corroborated && bucketOf(r).label === "Agrees" ? /* @__PURE__ */ jsxs2("span", { className: "ca-corr", title: "Second reader agreed on the total", children: [
          " ",
          "\xB7 dual"
        ] }) : null
      ] })
    },
    {
      key: "order",
      header: "Load",
      sortValue: (r) => r.order_id ?? "",
      render: (r) => r.order_id ? /* @__PURE__ */ jsx3("button", { "data-detail": "invoice", "data-id": r.id, className: "code", style: { textDecoration: "none" }, children: r.order_id }) : /* @__PURE__ */ jsx3("button", { "data-detail": "invoice", "data-id": r.id, className: "muted", children: "Open" })
    },
    {
      key: "carrier",
      header: "Carrier",
      sortValue: (r) => r.carrier_id ?? r.carrier_name,
      filter: { label: "carrier", value: (r) => r.carrier_id ?? "\u2014" },
      render: (r) => /* @__PURE__ */ jsxs2(Fragment, { children: [
        r.carrier_id ? /* @__PURE__ */ jsx3("span", { className: "code", children: r.carrier_id }) : null,
        /* @__PURE__ */ jsx3("div", { className: "muted", style: { fontSize: "var(--fs-small)" }, children: r.carrier_name || "unknown" })
      ] })
    },
    {
      key: "invoice",
      header: "Invoice",
      sortValue: (r) => r.invoice_number,
      render: (r) => /* @__PURE__ */ jsxs2("button", { "data-detail": "invoice", "data-id": r.id, className: "code", style: { textDecoration: "none" }, children: [
        r.invoice_number || "\u2014",
        r.has_doc ? /* @__PURE__ */ jsx3("span", { className: "ca-scan-dot", title: "Original scan available", "aria-label": "Has scan" }) : null
      ] })
    },
    {
      key: "billed",
      header: "Billed",
      align: "right",
      sortValue: (r) => r.billed,
      exportFormat: "usd",
      exportValue: (r) => r.billed,
      total: (rs) => /* @__PURE__ */ jsx3("span", { className: "num", children: usd(rs.reduce((s, r) => s + r.billed, 0)) }),
      render: (r) => /* @__PURE__ */ jsx3("span", { className: "num", style: { fontFamily: "var(--font-mono)" }, children: usd(r.billed) })
    },
    {
      key: "expected",
      header: "Agreed",
      align: "right",
      sortValue: (r) => r.expected,
      exportFormat: "usd",
      exportValue: (r) => r.expected,
      render: (r) => /* @__PURE__ */ jsx3("span", { className: "num muted", style: { fontFamily: "var(--font-mono)" }, children: usd(r.expected) })
    },
    {
      key: "delta",
      header: "Difference",
      align: "right",
      sortValue: (r) => r.delta == null ? null : Math.abs(r.delta),
      exportFormat: "usd",
      exportValue: (r) => r.delta,
      render: (r) => r.delta == null || r.delta === 0 || r.verdict === "no-pay" ? /* @__PURE__ */ jsx3("span", { className: "num muted", children: "\u2014" }) : /* @__PURE__ */ jsx3(
        "span",
        {
          className: r.delta > 0 ? "num variance" : "num muted",
          style: { fontFamily: "var(--font-mono)", fontWeight: r.delta > 0 ? 700 : 400 },
          children: signedUsd(r.delta)
        }
      )
    },
    {
      key: "why",
      header: "Evidence / why",
      render: (r) => /* @__PURE__ */ jsxs2("div", { style: { maxWidth: "20rem" }, children: [
        r.total_evidence ? /* @__PURE__ */ jsxs2("div", { className: "muted", style: { fontSize: "var(--fs-small)", fontFamily: "var(--font-mono)" }, children: [
          "\u201C",
          r.total_evidence,
          "\u201D"
        ] }) : null,
        r.flags?.length ? /* @__PURE__ */ jsx3("div", { className: "variance", style: { fontSize: "var(--fs-small)" }, children: r.flags.join("; ") }) : null,
        !r.total_evidence && !r.flags?.length ? /* @__PURE__ */ jsx3("span", { className: "muted", children: "\u2014" }) : null
      ] })
    },
    {
      key: "when",
      header: "Seen",
      sortValue: (r) => r.audited_at,
      exportValue: (r) => r.audited_at,
      render: (r) => /* @__PURE__ */ jsx3("span", { className: "muted", style: { whiteSpace: "nowrap" }, title: r.audited_at, children: r.audited_at.slice(0, 10) })
    },
    {
      key: "review",
      header: "Reviewed",
      render: (r) => /* @__PURE__ */ jsx3(
        "button",
        {
          type: "button",
          className: r.reviewed ? "btn ghost" : "btn secondary",
          disabled: busy === r.id || pending || bulkBusy,
          onClick: (e) => {
            e.preventDefault();
            e.stopPropagation();
            void toggleReviewed(r);
          },
          title: r.reviewed && r.reviewed_by ? false ? "Auto-stamped (dual-reader agreed)" : `Reviewed by ${r.reviewed_by}` : void 0,
          children: busy === r.id ? "\u2026" : r.reviewed ? false ? "auto" : "\u2713 done" : "Mark reviewed"
        }
      )
    }
  ];
  const scopes = ["attention", "agrees", "done", "all"];
  return /* @__PURE__ */ jsxs2(Fragment, { children: [
    /* @__PURE__ */ jsxs2("div", { className: "ca-scope-bar", children: [
      /* @__PURE__ */ jsx3("div", { className: "ca-scope-chips", role: "tablist", "aria-label": "Queue filter", children: scopes.map((s) => /* @__PURE__ */ jsxs2(
        "button",
        {
          type: "button",
          role: "tab",
          "aria-selected": scope === s,
          className: `chip ${scope === s ? "on" : ""}`,
          onClick: () => setScope(s),
          children: [
            SCOPE_LABEL[s],
            /* @__PURE__ */ jsx3("span", { className: "ca-scope-n", children: counts[s] })
          ]
        },
        s
      )) }),
      counts.agrees > 0 ? /* @__PURE__ */ jsx3(
        "button",
        {
          type: "button",
          className: "btn secondary sm",
          disabled: bulkBusy || pending,
          onClick: () => void markAgreesDone(),
          title: "Mark every open high-confidence match as reviewed",
          children: bulkBusy ? "\u2026" : `Clear ${counts.agrees} match${counts.agrees === 1 ? "" : "es"}`
        }
      ) : null
    ] }),
    error && /* @__PURE__ */ jsx3("div", { className: "panel", style: { marginBottom: "var(--sp-2)", borderColor: "var(--bad)" }, children: /* @__PURE__ */ jsx3("p", { style: { margin: "var(--sp-0)", color: "var(--bad)", fontSize: "var(--fs-base)" }, children: error }) }),
    /* @__PURE__ */ jsx3(
      DataTable,
      {
        rows: visible,
        columns,
        getRowKey: (r) => r.id,
        searchText: (r) => `${r.order_id ?? ""} ${r.carrier_id ?? ""} ${r.carrier_name} ${r.invoice_number} ${r.email_subject}`,
        searchPlaceholder: "Search load, carrier, or invoice #\u2026",
        initialSort: { key: "bucket", dir: "asc" },
        rowStyle: (r) => r.reviewed ? { opacity: 0.5 } : void 0,
        emptyAll: scope === "attention" ? "Nothing needs attention \u2014 all open invoices agree with the agreed rates." : "No invoices in this view.",
        emptyMatch: "No invoices match.",
        exportFilename: "carrier-invoice-audit",
        download
      }
    )
  ] });
}
export {
  AlertIcon,
  BUCKET_ORDER,
  DetailPanel,
  FLAGS,
  FLAG_LABEL,
  FlagPill,
  JourneyBar,
  KpiStrip,
  LoadCard,
  LoadRow,
  RefreshIcon,
  Route,
  SEVERITY,
  ZeroState,
  brokerName,
  bucketOf,
  etTime,
  fmtDT,
  lane,
  matches,
  mountFreightPage,
  reason,
  rel,
  signedUsd,
  sortUrgent,
  urgency,
  usd,
  usdC,
  workOf
};
