import { GuideLink } from "@/app/guides/guide-link";
import { Relay } from "@lucasmarkes/hairline/react";
import type { CSSProperties } from "react";
import {
  ArrowRight, ArrowUpRight, Building2, Calculator, Check, Database, FileSearch, KeyRound,
  MessagesSquare, ShieldCheck, UserRoundCheck,
} from "lucide-react";

// Each machining lot holds 20 castings. The last position is empty.
function IncomingParts() {
  return (
    <svg viewBox="0 0 360 284" className="pm-parts" aria-hidden="true">
      <defs>
        <linearGradient id="machined" x1="0" y1="0" x2="1" y2=".8">
          <stop stopColor="#71747a"/><stop offset=".43" stopColor="#41444a"/><stop offset=".76" stopColor="#656970"/><stop offset="1" stopColor="#313439"/>
        </linearGradient>
        <linearGradient id="front-edge">
          <stop stopColor="#62646b"/><stop offset=".11" stopColor="#303236"/><stop offset=".91" stopColor="#17181b"/><stop offset="1" stopColor="#62666d"/>
        </linearGradient>
        <linearGradient id="cast-metal">
          <stop stopColor="#191a1c"/><stop offset=".22" stopColor="#67696e"/><stop offset=".55" stopColor="#313337"/><stop offset="1" stopColor="#181a1b"/>
        </linearGradient>
        <g id="casting">
          <path d="M-30 5L0 20L30 5V11L0 27L-30 11Z" fill="#050607"/>
          <path d="M-30 2L0 17L30 2V9L0 24L-30 9Z" fill="url(#front-edge)"/>
          <path d="M0 17L30 2V9L0 24Z" fill="#17191b"/>
          <path d="M-30 2L0-13L30 2L0 17Z" fill="url(#machined)" stroke="#84878b" strokeWidth=".6"/>
          {[-22, 22].map(x=><ellipse key={x} cx={x} cy="2" rx="2.3" ry="1.15" fill="#0e0f11" stroke="#a7a9ac" strokeWidth=".4"/>)}
          <path d="M-15 2V-6H15V2A15 7.5 0 0 1-15 2" fill="url(#cast-metal)"/>
          <ellipse cy="-6" rx="15" ry="7.5" fill="url(#machined)" stroke="#a5a7ac" strokeWidth=".65"/>
          <ellipse cy="-6" rx="9" ry="4.5" fill="#16181a" stroke="#a0a1a4" strokeWidth=".55"/>
          <path d="M-8-5Q0-9 8-5" stroke="#08090a" fill="none" strokeWidth="1.5"/>
        </g>
      </defs>
      {Array.from({length: 24}, (_, n) => {
        const i = Math.floor(n / 5), j = n % 5;
        return <use href="#casting" key={n} x={180 + 33 * (i - j)} y={43 + 17 * (i + j)}
          style={{ "--row": i + j } as CSSProperties}/>;
      })}
      <g className="pm-shortage">
        <path fill="#eca86709" stroke="#c39970" strokeDasharray="3 3" d="M150 187L180 172L210 187L180 202Z"/>
        <path d="M180 188V221H207" fill="none" stroke="#b5a18d" strokeWidth=".8"/>
        <circle cx="180" cy="188" r="2" fill="#f2b17f"/>
        <text x="214" y="225" fill="#e9bb95" fontSize="12">20 missing</text>
      </g>
    </svg>
  );
}

function JobCost() {
  return (
    <div className="pm-window pm-job">
      <div className="pm-bar"><Building2/>Job cost report<small>WIP</small></div>
      <div className="pm-meter">
        <p>Work completed <span>68%</span></p>
        <div><i style={{ width: "68%" }}/></div>
        <p>Billed to date <span>60%</span></p>
        <div><i style={{ width: "60%" }}/></div>
        <p>Underbilled <strong>$12,000</strong></p>
      </div>
    </div>
  );
}

function Payout() {
  return (
    <div className="pm-window pm-payout">
      <div className="pm-bar"><Calculator/>Weekly commissions</div>
      <dl>
        <div><dt>Eligible margin</dt><dd>$8,000</dd></div>
        <div><dt>Broker split (15%)</dt><dd>$1,200</dd></div>
        <div><dt>Adjustment</dt><dd>−$50</dd></div>
        <div><dt><Check/>Payout</dt><dd>$1,150</dd></div>
      </dl>
    </div>
  );
}

const apps = [
  { id: "cn-wip-close", art: <JobCost/>, title: "Spot unbilled work", copy: "The job is 68% complete and 60% billed. That leaves $12,000 to review." },
  { id: "supplier-match", art: <IncomingParts/>, title: "Flag a short shipment", copy: "The supplier billed for 500 castings. The warehouse received 480. Check the difference before paying." },
  { id: "commissions", art: <Payout/>, title: "Check a commission", copy: "A $50 adjustment brings the broker’s payout from $1,200 to $1,150." },
];
const examples = [
  { label: "Manufacturing", "data-app": "shortages" },
  { label: "Logistics", "data-demo": "freight", "data-page": "loads" },
  { label: "Architecture", "data-app": "drawing-review" },
  { label: "Construction", "data-demo": "construction", "data-page": "wip" },
];

export function IndustryDemos() {
  return (
    <section className="pm-demos" id="demos" aria-labelledby="demos-title">
      <div className="pm-width">
        <h2 id="demos-title">Try a brainOS example</h2>
        {examples.map(({label, ...target}) =>
          <button type="button" {...target} key={label} aria-haspopup="dialog">
            {label}<ArrowUpRight aria-hidden="true"/>
          </button>)}
        <GuideLink href="/use-cases" aria-label="Explore all industries">Explore all<ArrowRight aria-hidden="true"/></GuideLink>
      </div>
    </section>
  );
}

export function LastMile() {
  return (
    <section className="pm-section" id="work" aria-labelledby="work-title">
      <div className="pm-width">
        <h2 id="work-title">Numbers worth a second look</h2>
        <p className="pm-intro">Try a billing, receiving or payroll check with sample records.</p>
        <div className="pm-grid pm-apps" id="apps">
          {apps.map(({id, art, title, copy}) => <article key={id}>
            <div className="pm-art" aria-hidden="true">{art}</div>
            <div className="pm-caption">
              <h3><button data-app={id}>{title} <ArrowUpRight aria-hidden="true"/></button></h3>
              <p>{copy}</p>
            </div>
          </article>)}
        </div>
        <div className="pm-explore">
          <button data-catalog="" className="inline">Browse all 192 apps</button>
          <GuideLink className="inline" href="/use-cases">Explore all industries</GuideLink>
          <GuideLink className="inline" href="/use-cases/freight-brokerage">AI for freight brokers</GuideLink>
        </div>
      </div>
    </section>
  );
}

// Each highlight sits on the lit edge of its icon in Lucide's 24 × 24 viewBox.
const capabilities = [
  [MessagesSquare, [14, 2], "Connected systems", "Dispatchers worked in Microsoft Teams while brainOS looked up live orders in McLeod."],
  [UserRoundCheck, [14, 5], "Order approvals", "Dispatchers reviewed drafts in Teams. Saving an order in McLeod required a separate confirmation call."],
  [FileSearch, [17.5, 4.5], "Cited sources", "Reviewers could check answers against delivery records, invoices and customer instructions."],
  [Database, [19, 3], "Audit logs", "The log linked each action to the person who requested it."],
  [KeyRound, [19, 3], "Role-based access", "Dispatch saw shipment details. Billing and leadership could also see financial records."],
  [ShieldCheck, [18, 5], "Pause controls", "The team could pause order changes, driver texts and load board posts while keeping email active."],
] as const;

export function Enterprise() {
  return (
    <section className="pm-section pm-enterprise" id="trust" aria-labelledby="trust-title">
      <div className="pm-width">
        <h2 id="trust-title">Who approves the order?</h2>
        <p className="pm-intro">At one freight brokerage, brainOS drafted the order and a dispatcher reviewed it before saving.</p>
        <div className="pm-specs">
          <div className="pm-spec-nav">
            <h3>From a load sheet to a saved order</h3>
            <p>brainOS by Endurance AI Labs used the customer’s load sheet to prepare the draft. Dispatchers could verify the saved appointment in McLeod.</p>
            <Relay className="pm-relay" theme="dark" intensity={0.35} label="A shared system routes an order through connected records and approvals."/>
            <GuideLink className="inline" href="/guides/mcleod-order-entry">Follow an order</GuideLink>
            <a className="inline" href="/trust">AI agent controls</a>
            <a className="inline" href="/brain-os/technical">Technical guide</a>
            <a className="inline" href="/products">Compare products</a>
          </div>
          <ul>
            {capabilities.map(([Icon, [x, y], title, description]) =>
              <li key={title}>
                <h3><Icon aria-hidden="true" data-highlight={[x, y].join(" ")}/>{title}</h3>
                <p>{description}</p>
              </li>)}
          </ul>
        </div>
      </div>
    </section>
  );
}
