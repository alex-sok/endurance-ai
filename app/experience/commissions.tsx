import { BANDS, PRICE } from "@/components/margins/pricing-content";
import { Link } from "@astryxdesign/core/Link";
import { Text } from "@astryxdesign/core/Text";
import { commercialMeeting } from "@/app/book/commercial-meetings";
import { GuideLink } from "@/app/guides/guide-link";
import { CalendarDays, Check, CircleAlert, Layers3, Plus, ReceiptText, ShieldCheck } from "lucide-react";
import { BAND, BEATS, CHAMPION, HERO, PILOT, REFUSALS, type MarginsBeat } from "@/components/margins/content";
import { GraceChat } from "../artfield/grace-chat";
import { ProductStory, StoryClose, StoryIntro } from "./product-story";

const review = [
  [
    "Load",
    "L284171",
    [
      ["Customer", "Tidewater Auto"],
      ["Revenue", "$2,905"],
      ["Carrier cost", "$2,297"],
    ],
  ],
  [
    "Split",
    "$608 margin",
    [
      ["Revenue", "$2,905"],
      ["Less carrier cost", "−$2,297"],
      ["Agent share", "50%"],
    ],
  ],
  [
    "Statement",
    "$304 commission",
    [
      ["Agent", "WRENDAZ"],
      ["Load", "L284171"],
      ["Calculation", "$608 × 50%"],
    ],
  ],
] as const;

// Each path on the diagram corresponds to one side of the 50/50 agreement.
function SplitDiagram() {
  return (
    <svg viewBox="0 0 560 304" className="split-chart" fill="none" aria-hidden="true">
      <defs>
        <linearGradient id="agent-ink">
          <stop stopColor="#ff9664" />
          <stop offset="1" stopColor="#ffcf87" />
        </linearGradient>
        <linearGradient id="house-ink">
          <stop stopColor="#ff9664" />
          <stop offset="1" stopColor="#bc9bff" />
        </linearGradient>
      </defs>
      {[0, 1].map((i) => (
        <g key={i} className={i ? "house-stream" : "agent-stream"}>
          {Array.from({ length: 14 }, (_, j) => {
            const a = 108 + i * 44 + j * 3.1,
              b = 64 + i * 140 + j * 2.8;
            return (
              <path
                key={j}
                d={"M58 " + a + " H181 C278 " + a + " 285 " + b + " 416 " + b}
                stroke={i ? "url(#house-ink)" : "url(#agent-ink)"}
                strokeOpacity={j % 4 === 0 ? 0.92 : 0.45}
                strokeWidth="1.25"
              />
            );
          })}
          <rect x="414" y={60 + i * 140} width="4" height="46" rx="1.5" fill={i ? "#c6aff8" : "#ffd692"} />
          <text x="438" y={78 + i * 140}>
            {i ? "Brokerage" : "Agent"}
          </text>
          <text className="diagram-val" x="438" y={105 + i * 140}>
            $304
          </text>
        </g>
      ))}
      <rect x="54" y="103" width="5" height="96" rx="2" fill="#f8b188" />
      <text x="52" y="53">
        Gross margin
      </text>
      <text className="diagram-val" x="52" y="82">
        $608
      </text>
    </svg>
  );
}

function PayReview() {
  return (
    <div className="story-panel pay-trace" data-switcher="">
      <div className="story-toolbar">
        <Layers3 size={16} /> Margins <span>/</span> L284171 <small>Sample pay run</small>
      </div>
      <div className="story-window">
        <div className="split-visual">
          <SplitDiagram />
        </div>
        <div className="pay-book">
          <div className="story-tabs" role="group" aria-label="Trace a commission">
            {review.map(([label], i) => (
              <button key={label} data-switch={i} aria-controls={"review-" + i} aria-pressed={i === 0}>
                {label}
              </button>
            ))}
          </div>
          <div aria-live="polite">
            {review.map(([, title, rows], i) => (
              <div id={"review-" + i} key={title} data-panel={i} hidden={i !== 0}>
                <h3>{title}</h3>
                <dl>
                  {rows.map(([label, value]) => (
                    <div key={label}>
                      <dt>{label}</dt>
                      <dd>{value}</dd>
                    </div>
                  ))}
                </dl>
                <button data-advance="" className="story-link">
                  {["Check the split", "View statement", "Back to load"][i]}
                </button>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

export function LedgerArt({ kind }: { kind: string }) {
  if (kind === "run")
    return (
      <div className="story-art run-art" aria-hidden="true">
        <div>
          <CircleAlert /> Duplicate loads <b>20</b>
        </div>
        <div className="run-marks">
          {Array.from({ length: 20 }, (_, i) => (
            <i key={i} />
          ))}
        </div>
        <div>
          Potential duplicate pay <strong>≈ $5,491</strong>
        </div>
      </div>
    );
  if (kind === "statement")
    return (
      <div className="story-art statement-art" aria-hidden="true">
        <div>
          <div>
            <ReceiptText />
            WRENDAZ <small>Sample statement</small>
          </div>
          <strong>$304.00</strong>
          <div>
            Load L284171 <span>$608 × 50%</span>
          </div>
        </div>
      </div>
    );
  if (kind === "later")
    return (
      <div className="story-art history-art" aria-hidden="true">
        <div>
          <CalendarDays />
          April<span>Original terms</span>
        </div>
        <div>
          <ShieldCheck />
          June<span>New terms</span>
        </div>
        <div>
          <Check />
          October<span>April reviewed</span>
        </div>
      </div>
    );
  return (
    <div className="story-art rule-art" aria-hidden="true">
      <div>
        <span>Rule</span>
        <span>Review</span>
        <span>Terms</span>
      </div>
      <div>
        <span>Agent split</span>
        <span>
          <Check />
          Approved
        </span>
        <span>50%</span>
      </div>
      <div>
        <span>Dispatcher pay</span>
        <span>In review</span>
        <span>Per load</span>
      </div>
      <div>
        <span>Team split</span>
        <span>Draft</span>
        <span>Shared</span>
      </div>
    </div>
  );
}

function Beat({ beat }: { beat: MarginsBeat }) {
  return (
    <article id={beat.slug}>
      <LedgerArt kind={beat.slug} />
      <h3>{beat.title}</h3>
      <p>{beat.body[0]}</p>
      <details className="beat-details">
        <summary>
          {
            (
              {
                sheet: "Rule changes",
                run: "Exception review",
                statement: "Statement details",
                later: "Audit history",
              } as Record<string, string>
            )[beat.slug]
          }
          <Plus />
        </summary>
        {beat.body.slice(1).map((p) => (
          <p key={p}>{p}</p>
        ))}
        {beat.receipts?.map((r) => (
          <p key={r.value}>
            <strong>{r.value}</strong> {r.label}
          </p>
        ))}
        {beat.slug === "sheet" && (
          <p>
            <strong>{CHAMPION.title}</strong> {CHAMPION.body}
          </p>
        )}
      </details>
      {beat.demo && (
        <a className="story-link" href={beat.demo.href}>
          {beat.demo.label}
        </a>
      )}
    </article>
  );
}

export function Commissions() {
  const [sheet, run, audit, statement, history] = BEATS;
  return (
    <ProductStory
      product="margins"
      title={["Freight broker", "commission software."]}
      description={<>
        Test Margins free for two to three days with a TMS export, your split rules and a closed pay run.
        {" "}<Link className="inline" type="inherit" hasUnderline href="/margins/proof#counting">One brokerage stopped 20 duplicate loads</Link> before payment.
        {" "}{BANDS[0].monthly} a month for {BANDS[0].range} weekly payees, plus {PRICE.implementation} for setup.
      </>}
      actions={
        <>
          <Link className="btn" href={commercialMeeting("/margins").href}>Start a free pilot</Link>
          <Link className="story-link" href={HERO.fillHref}>Open the live demo</Link>
          <a className="story-link" href="/margins/pricing">
            See commission software pricing
          </a>
        </>
      }
    >
      <section className="story-wrap story-section" id="commission">
        <StoryIntro title="Trace a commission">
          <p>
            <strong>Start with a $2,905 load.</strong> Subtract the carrier cost, apply the agent’s split, and see
            how $304 lands on the statement.{" "}
            <GuideLink className="inline" href="/workflows/commission-reconciliation#commission-calculator">Calculate a different commission split</GuideLink>
          </p>
          <Text as="p">What if a late carrier invoice cuts the margin after payroll closes? <Link className="inline" hasUnderline href="/workflows/commission-reconciliation#late-carrier-invoice">Follow the cost change through payroll and shipper billing</Link>.</Text>
        </StoryIntro>
        <PayReview />
        <Text as="p">
          Margins calculates each split and checks for repeat payments across weekly runs. Compare the results alongside your existing payroll process.{" "}
          <Link className="inline" hasUnderline href="/compare/margins-vs-tms">Compare commission software with your TMS report</Link>.
        </Text>
        <nav className="pay-index" aria-label="On this page">
          {BEATS.map(({ slug }, i) => (
            <a key={slug} href={"#" + slug}>
              {["Rules", "Pay run", "Exceptions", "Statements", "History"][i]}
            </a>
          ))}
          <a href="#band">Results</a>
          <a href="#refusals">Limits</a>
          <a href="#pilot">Pilot</a>
        </nav>
        <div className="story-pair">
          <Beat beat={sheet} />
          <Beat beat={run} />
        </div>
      </section>
      <section className="story-wrap story-section" id={audit.slug}>
        <StoryIntro title={audit.title}>
          {audit.body.map((p) => (
            <p key={p}>{p}</p>
          ))}
          {audit.demo && (
            <a className="story-link" href={audit.demo.href}>
              {audit.demo.label}
            </a>
          )}
        </StoryIntro>
        <div className="story-pair">
          <Beat beat={statement} />
          <Beat beat={history} />
        </div>
      </section>
      <section className="story-wrap story-section pay-results" id="band">
        <p className="story-eyebrow">At one brokerage</p>
        <dl>
          {BAND.figures.map((row) => (
            <div key={row.label}>
              <dt>{row.label}</dt>
              <dd>{row.value}</dd>
            </div>
          ))}
        </dl>
        <div className="story-callout">
          <div>
            <p>{BAND.note}</p>
            <p>One brokerage flagged 20 duplicate loads before payment across 24,299 priced loads in 20 closed weekly runs. The figure estimates potential duplicate payments. <a className="inline" href="/research/freight-operations#payroll">Check the rate and method</a>.</p>
            <nav className="actions" aria-label="Commission checks">
              <GuideLink className="story-link" href="/guides/freight-commission-audit">Audit a freight commission</GuideLink>
              <GuideLink className="story-link" href="/workflows/commission-reconciliation#pay-run-test">Compare a repeat, a correction and a split</GuideLink>
            </nav>
          </div>
          <a className="btn ghost" href={BAND.cta.href}>
            {BAND.cta.label}
          </a>
        </div>
      </section>
      <section className="story-wrap story-specs" id="refusals">
        <div>
          <h2>{REFUSALS.title}</h2>
        </div>
        <div>
          {REFUSALS.items.map((item, i) => (
            <details key={item} name="limits">
              <summary>
                {["Moving money", "Replacing your TMS", "Small pay runs", "Multiple brokerages"][i]}
                <Plus />
              </summary>
              <p>{item}{i === 2 && <> <GuideLink className="inline" href="/compare/margins-vs-spreadsheets">Compare a commission spreadsheet with Margins</GuideLink></>}</p>
            </details>
          ))}
        </div>
      </section>
      <section className="story-wrap story-section pay-pilot" id="pilot">
        <StoryIntro title={PILOT.title}>
          <p>{PILOT.lede}</p>
          <Text as="p">The pilot takes two to three days on your loads. A deployment covers one brokerage. Another brokerage requires separate integration work.{" "}
            <Link className="inline" hasUnderline href="/margins/pricing#controller-plan">Prepare the payroll review with your controller</Link>.
          </Text>
        </StoryIntro>
        <div className="story-trio">
          {PILOT.outcomes.map((item) => (
            <article key={item.title}>
              <h3>{item.title}</h3>
              <p>{item.body}</p>
            </article>
          ))}
        </div>
        <div className="story-callout">
          <p>{PILOT.note}</p>
          <div className="actions">
            <a className="btn" href={commercialMeeting("/margins").href}>
              {PILOT.primary.label}
            </a>
            <a className="story-link" href={PILOT.secondary.href}>
              {PILOT.secondary.label}
            </a>
          </div>
        </div>
      </section>
      <StoryClose booking={commercialMeeting("/margins").href} title="Start with one workflow.">
        <GraceChat />
      </StoryClose>
    </ProductStory>
  );
}
