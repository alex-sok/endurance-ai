import type { ReactNode } from "react";
import { GuideLink } from "@/app/guides/guide-link";
import type { publicPages } from "@/lib/seo";
import { Plus } from "lucide-react";
import { Citation } from "@/app/evidence/citation";
import { PRICE } from "@/components/margins/pricing-content";
import { CALENDLY_URL } from "@/lib/conversation-flows";

export function PriceGuide({ children }: { children: ReactNode }) {
  // Keep the product typography inside the guide, below the existing intro.
  return <div className="price-guide">{children}</div>;
}

// Each plan extends the previous workflow, from a single path to a branching network.
export function PlanFlow({ tier }: { tier: 1 | 2 | 3 }) {
  const id = "workflow-" + tier;
  const ink = ["#9ccaff", "#ffa578", "#bfacff"][tier - 1];
  const offsets = [[0], [-20, 0, 20], [-34, -17, 0, 17, 34]][tier - 1];
  return (
    <svg className="plan-flow" viewBox="0 0 360 112" fill="none" aria-hidden="true" preserveAspectRatio="none">
      <defs>
        <linearGradient id={id} x1="0%" x2="100%">
          <stop stopColor={ink} stopOpacity=".05" />
          <stop offset=".32" stopColor={ink} stopOpacity=".82" />
          <stop offset=".5" stopColor="#fff" />
          <stop offset=".68" stopColor={ink} stopOpacity=".82" />
          <stop offset="1" stopColor={ink} stopOpacity=".05" />
        </linearGradient>
        <radialGradient id={id + "-aura"}>
          <stop stopColor={ink} stopOpacity=".58" />
          <stop offset=".38" stopColor={ink} stopOpacity=".12" />
          <stop offset="1" stopColor={ink} stopOpacity="0" />
        </radialGradient>
      </defs>
      {offsets.map((offset, i) => {
        const y = 56 + offset;
        return (
          <g key={offset}>
            {Array.from({ length: 11 }, (_, j) => {
              const delta = (j - 5) * (tier === 1 ? 3.1 : 1.5);
              const edge = 56 + (i - (offsets.length - 1) / 2) * 6;
              return (
                <path
                  key={j}
                  d={`M0 ${edge + delta} C88 ${edge + delta} 102 ${y - delta * 0.35} 180 ${y} S276 ${edge - delta} 360 ${edge - delta}`}
                  stroke={"url(#" + id + ")"}
                  strokeWidth={j === 5 ? 1.25 : 0.72}
                  strokeOpacity={j === 5 ? 0.95 : 0.48}
                />
              );
            })}
            <ellipse cx="180" cy={y} rx="62" ry={tier === 1 ? 32 : 17} fill={"url(#" + id + "-aura)"} />
            <circle cx="180" cy={y} r="3" fill="white" stroke={ink} strokeWidth="1.5" />
          </g>
        );
      })}
    </svg>
  );
}

type Band = { range: string; monthly: string; annual: string };

function RateChart({ bands, selected }: { bands: Band[]; selected: number }) {
  // Plot only published numerical rates. The custom range has no implied amount.
  const prices = bands.filter((b) => b.monthly.startsWith("$")).map((b) => Number(b.monthly.replace(/[$,]/g, "")));
  const high = Math.max(...prices);
  const width = 440 / prices.length;
  const id = "rate-" + selected;
  return (
    <svg className="rate-plot" viewBox="0 0 440 156" preserveAspectRatio="none" aria-hidden="true">
      <defs>
        <pattern id={id + "-stripes"} patternUnits="userSpaceOnUse" width="5" height="4">
          <rect width="2.1" height="4" fill="white" />
        </pattern>
        <mask id={id + "-mask"} maskUnits="userSpaceOnUse" x="0" y="0" width="440" height="156">
          <rect width="440" height="156" fill={"url(#" + id + "-stripes)"} />
        </mask>
      </defs>
      {[28, 69, 110].map((y) => (
        <line key={y} x1="0" y1={y} x2="440" y2={y} stroke="#ffffff15" strokeDasharray="3 5" />
      ))}
      {prices.map((price, i) => {
        const top = 146 - (126 * price) / high;
        const left = i * width + 4;
        return (
          <g key={price} className={i === selected ? "active-rate" : undefined}>
            <rect
              x={left}
              y={top}
              width={width - 10}
              height={156 - top}
              fill="currentColor"
              mask={"url(#" + id + "-mask)"}
            />
            <path d={`M${left} ${top} h${width - 10}`} stroke="currentColor" strokeWidth="2" />
          </g>
        );
      })}
    </svg>
  );
}

export function RateTable({
  product,
  bands,
  title,
}: {
  product: "Brain" | "Margins";
  bands: Band[];
  title: string;
}) {
  const unit = product === "Brain" ? "People" : "Payees";
  const rateId = (range: string) => product.toLowerCase() + "-" + range.toLowerCase().replaceAll(" ", "-");
  const basis = product === "Brain" ? "people with access" : "weekly payees";
  const note = product === "Brain" ? "The band is set at signature for twelve months." :
    "List price effective " + PRICE.effective + ". Implementation and credits are separate. Check the written quote.";
  return (
    <section
      className={"rate-table price-panel rates-" + product.toLowerCase()}
      id="price"
      data-switcher=""
      aria-label={product + " subscription rates"}
    >
      <div className="rate-display" aria-live="polite" aria-atomic="true">
        {bands.map(({ range, monthly, annual }, i) => (
          <div key={range} data-panel={i} id={"rate-band-" + i} hidden={i !== 0}>
            <p className="story-eyebrow">
              {range.replace("and up", "or more")} {unit.toLowerCase()}
            </p>
            {monthly === "Quoted" ? (
              <>
                <p className="rate-figure">Custom quote</p>
                <a className="story-link" href={CALENDLY_URL} target="_blank" rel="noreferrer">
                  Book a meeting with sales
                </a>
              </>
            ) : (
              <>
                <p className="rate-figure">
                  {monthly} <span>/ month</span>
                </p>
                <p className="annual-rate">{annual} per year</p>
              </>
            )}
            <RateChart bands={bands} selected={i} />
            <Citation anchor={rateId(range)} label={product + " rates for " + range + " " + basis}
              text={product + " pricing · " + range + " " + basis + " · " +
                (monthly === "Quoted" ? "Custom quote." : monthly + " per month, " + annual + " per year.") + " " + note}/>
          </div>
        ))}
      </div>
      <div className="rate-list">
        <table>
          <caption className="sr-only">{title} Select a row to review the subscription.</caption>
          <thead>
            <tr>
              <th scope="col">{unit}</th>
              <th scope="col">Monthly</th>
              <th scope="col">Annually</th>
            </tr>
          </thead>
          <tbody>
            {bands.map(({ range, monthly, annual }, i) => (
              <tr key={range} id={rateId(range)}>
                <th scope="row">
                  <button
                    type="button"
                    data-switch={i}
                    aria-controls={"rate-band-" + i}
                    aria-pressed={i === 0}
                    aria-label={unit + ", " + range}
                  >
                    {range}
                  </button>
                </th>
                <td>{monthly}</td>
                <td>{annual}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}

export function PricingFAQ({
  name,
  fit,
  items,
}: {
  name: string;
  fit: { title: string; body: string };
  items: { q: string; a: string; related?: { href: keyof typeof publicPages; label: string } }[];
}) {
  return (
    <section id="faq" className="story-wrap story-specs">
      <div id="line">
        <h2>{fit.title}</h2>
        <p>{fit.body}</p>
      </div>
      <div>
        {items.map((item) => (
          <details name={name} key={item.q}>
            <summary>
              {item.q}
              <Plus size={16} aria-hidden="true" />
            </summary>
            <p>{item.a}{item.related && <> <GuideLink className="inline" href={item.related.href}>{item.related.label}</GuideLink></>}</p>
          </details>
        ))}
      </div>
    </section>
  );
}
