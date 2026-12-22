import { Finding } from "@/app/research/freight-operations/finding";
import { commercialMeeting } from "@/app/book/commercial-meetings";
import { EvaluationCase } from "@/app/enterprise/evaluation";
import { evaluationMeeting } from "@/app/enterprise/evaluations";
import { Text } from "@astryxdesign/core/Text";
import { GuideLink } from "@/app/guides/guide-link";
import { productPage, StructuredData } from "@/app/structured-data";
import { pageMetadata } from "@/lib/seo";
import Script from "next/script";
import { financeIndex, financeGuides, financePath } from "@/lib/finance-guides";
import guideStyles from "./guides.module.css";
import { ArrowUpRight, Landmark, Mail, Pause, Play, Plus, ReceiptText, X } from "lucide-react";
import { Frame } from "@/app/experience/frame";
import { ProductFilm } from "@/app/experience/product-film";
import { asset } from "@/lib/asset";
import { DepositGuide } from "./guide";
import { Dashboard, InvoiceTable, Overview, PaymentHistory, Permissions } from "./report";

export const metadata = pageMetadata("/financial-ops");

export const viewport = { themeColor: "#08090a" };

const examples = [
  {
    name: "Accounts payable",
    icon: ReceiptText,
    app: "ap-bills",
    action: "Open AP Bill Intake",
    question: "Did we already enter this bill?",
    summary:
      "A vendor emails a $420 invoice. Before entering it, check whether someone on the team has already recorded it.",
    steps: [
      "Read the vendor name, invoice number, and amount on the bill attached to the email.",
      "Look up bill 1098 in the ledger. The vendor and the $420 amount match.",
      "Hold the second copy for review so the original bill stays in the payment queue only once.",
    ],
    result: "Possible duplicate",
    amount: "$420",
    rows: [
      ["Invoice number", "1098"],
      ["Emailed invoice", "$420"],
      ["Existing bill", "$420"],
      ["New amount to enter", "$0"],
    ],
  },
  {
    name: "Collections",
    icon: Mail,
    app: "collections",
    action: "Open Collections Desk",
    question: "Who missed a promised payment?",
    summary: "Atlas promised to pay $4,600 on Friday. It’s Monday and the invoice still appears in receivables.",
    steps: [
      "Find the promise in the customer’s email and match it to the open invoice.",
      "Check the latest deposits and payments for a $4,600 credit from Atlas.",
      "If the payment is still missing, review a draft reminder with the original invoice attached.",
    ],
    result: "Payment outstanding",
    amount: "$4,600",
    rows: [
      ["Customer", "Atlas"],
      ["Promised payment", "Friday"],
      ["Checked through", "Monday"],
      ["Payment received", "$0"],
    ],
  },
  {
    name: "Bank reconciliation",
    icon: Landmark,
    app: "bank-reconciliation",
    action: "Open Bank Reconciliation",
    question: "Why is this deposit $30 short?",
    summary:
      "The ledger shows a $1,000 sale. The bank shows a $970 deposit. Check the settlement before marking the invoice as underpaid.",
    steps: [
      "Match the sale to the processor’s settlement report using the transaction reference.",
      "Find the $30 processing fee. Subtract it from the $1,000 sale to get the expected deposit of $970.",
      "Compare that amount with the bank feed. The deposit matches, and the fee is ready for review.",
    ],
    result: "Unexplained difference",
    amount: "$0.00",
    rows: [
      ["Gross sale", "$1,000"],
      ["Processing fee", "−$30"],
      ["Expected deposit", "$970"],
      ["Bank deposit", "$970"],
    ],
  },
];

const details = [
  [
    "Connected systems",
    "brainOS connects to your ERP or accounting system through a connector. Your team chooses which ledgers, payment feeds, and inboxes to include.",
  ],
  [
    "Invoice matching",
    "Compare vendor names, invoice numbers, quantities, and prices against purchase orders, receiving logs, and bills already in the ledger.",
  ],
  [
    "Collections",
    "Check overdue invoices against customer emails and posted payments. Review a draft reminder with the relevant invoice attached.",
  ],
  [
    "Bank reconciliation",
    "Compare bank activity with ledger entries and processor settlements. Separate fees from unexplained differences before sign-off.",
  ],
  [
    "Revenue and billing",
    "For jobs billed in stages, compare earned revenue with cumulative invoices. A controller checks the progress estimates and any proposed entries.",
  ],
  [
    "Source records",
    "Follow a figure back to the invoice, receipt, agreement, or ledger entry behind it. When a workflow uses a synced copy, check when the data was last refreshed.",
  ],
  [
    "Access controls",
    "Choose who can see the records behind an answer and who can prepare or approve a change. A reviewer can check a bill without having permission to pay it.",
  ],
  [
    "Approvals",
    "brainOS can prepare a draft bill, invoice, or customer message. Your team sets the review rules and decides when to post or send it.",
  ],
];

function Examples() {
  return (
    <section className="fo-cases fo-wrap" aria-labelledby="fo-cases-title">
      <div className="fo-inset">
        <p className="fo-label">Use cases</p>
        <h2 id="fo-cases-title">How finance teams use brainOS</h2>
      </div>
      <div className="fo-questions">
        {examples.map(({ name, icon: Icon, app, question }) => (
          <button key={app} data-example={app} aria-haspopup="dialog" aria-controls={`example-${app}`}>
            <span>
              <Icon size={16} />
              {name}
            </span>
            <span>
              <span>“{question}”</span>
              <i>
                <Plus size={17} />
              </i>
            </span>
          </button>
        ))}
      </div>
      {examples.map(({ app, name, question, summary, steps, action, amount, result, rows }) => (
        <dialog className="fo-dialog" id={`example-${app}`} key={app} aria-labelledby={`title-${app}`}>
          <form method="dialog">
            <button aria-label="Close example">
              <X size={19} />
            </button>
          </form>
          <div className="fo-example">
            <div>
              <p className="fo-label">{name}</p>
              <h3 id={`title-${app}`}>“{question}”</h3>
              <p>{summary}</p>
              <ol>
                {steps.map((step) => (
                  <li key={step}>{step}</li>
                ))}
              </ol>
            </div>
            <div className="fo-evidence">
              <div>
                {result}
                <span>Sample data</span>
              </div>
              <strong>{amount}</strong>
              <dl>
                {rows.map(([label, value]) => (
                  <div key={label}>
                    <dt>{label}</dt>
                    <dd>{value}</dd>
                  </div>
                ))}
              </dl>
              <button className="btn ghost" data-app={app}>
                {action}
              </button>
            </div>
          </div>
        </dialog>
      ))}
      <div className="fo-systems" id="fo-connections">
        <p>Illustrative connections · <a className="inline" href="/compatibility#scope">Check software compatibility</a></p>
        <ul>
          {["QuickBooks", "Stripe", "Mercury", "Gusto", "Outlook", "Slack"].map((system) => (
            <li key={system}>{system}</li>
          ))}
        </ul>
      </div>
    </section>
  );
}

export default function FinancialOps() {
  return (
    <Frame current="/financial-ops" focus={commercialMeeting("/financial-ops")} choices={[evaluationMeeting("location-close")]}>
      <StructuredData graph={[productPage("/financial-ops", "/financial-ops")]} />
      <main id="main" className="financial-ops">
        <section className="fo-hero" aria-labelledby="fo-title">
          <div className="fo-motion">
            <ProductFilm file="financial-ops"/>
            <button aria-label="Play chart animation" hidden>
              <Play size={15} />
              <Pause size={15} />
            </button>
          </div>
          <p className="fo-label">Endurance Financial Ops</p>
          <h1 id="fo-title">
            AI-native ERP.
            <br />
            Faster reconciliation.
          </h1>
          <p>
            brainOS matches invoices, receipts, and deposits to your ledger and flags the differences for review.
          </p>
          <nav className="actions" aria-label="Financial Ops">
            <a className="btn" href="#fo-trace">Check an invoice</a>
            <a className="inline" href="#fo-connections">Connected systems</a>
          </nav>
        </section>

        <section className="fo-wrap" aria-labelledby="fo-trace">
          <div className="fo-intro">
            <h2 id="fo-trace">Trace any amount to its source</h2>
            <p>
              <strong>Start with a number in your ERP.</strong> brainOS finds the records behind it. Check a
              carrier’s invoice against the agreed rate or see when a customer promised to pay an outstanding
              balance.
            </p>
          </div>
          <div className="fo-pair">
            <div>
              <InvoiceTable />
              <h3>Catch a billing error</h3>
              <p>
                Compare a $2,350 invoice with the $2,200 rate agreement. Check the extra $150 before you approve
                the bill.
              </p>
              <GuideLink className="inline" href="/tools/supplier-invoice">Check a supplier invoice against partial receipts</GuideLink>
            </div>
            <div>
              <PaymentHistory />
              <h3>Spot a late payment</h3>
              <p>
                See which invoices are taking longer to collect. Check the customer’s last email for a promised
                date before you send another reminder.
              </p>
            </div>
          </div>
        </section>

        <aside className="fo-question">
          <button data-app="carrier-audit">
            <span>“Where did the extra $150 on this carrier invoice come from?”</span>
            <span>Try Carrier Invoice Audit</span>
          </button>
        </aside>

        <section className="fo-wrap" aria-labelledby="fo-close">
          <div className="fo-intro">
            <h2 id="fo-close">See what’s holding up the close</h2>
            <p>
              <strong>Review the month in one place.</strong> Check bills, open receivables, and unmatched deposits
              together. Trace a difference back to the transaction that explains it before you close the books.
            </p>
          </div>
          <Dashboard />
          <div className="fo-walkthrough">
            <button data-example="" aria-controls="deposit-guide" aria-haspopup="dialog">
              <Play size={15} fill="currentColor" /> See how the deposit matches
            </button>
          </div>
          <DepositGuide />
          <div className="fo-pair fo-pair-bottom">
            <div>
              <Overview />
              <h3>Review by account</h3>
              <p>
                Start with the total, then check the invoices and payments that make up each customer’s balance.
              </p>
            </div>
            <div>
              <Permissions />
              <h3>Keep approvals in the right hands</h3>
              <p>Decide who can see the records, prepare an entry, and approve a change to your books.</p>
            </div>
          </div>
        </section>

        <Examples />

        <EvaluationCase name="location-close"/>
        <Finding topic="ledger"/>
        <section className="fo-specs fo-wrap" aria-labelledby="fo-specs-title">
          <div>
            <h2 id="fo-specs-title">Tech specs</h2>
            <p>What brainOS checks and who can act.</p>
          </div>
          <div>
            {details.map(([label, text]) => (
              <details key={label} name="finance-spec">
                <summary>
                  {label}
                  <Plus size={16} />
                </summary>
                <p>{text}</p>
              </details>
            ))}
          </div>
        </section>
        <section className={`fo-wrap ${guideStyles.index}`} aria-labelledby="fo-guides">
          <h2 id="fo-guides">Financial Ops review guides</h2>
          <p><a className="inline" href="/enterprise#wholesale-match">Match a wholesale invoice to the receiving ticket and agreed price</a></p>
          <nav aria-label="Finance workflows">
            {financeGuides.map(slug => <GuideLink key={slug} href={financePath(slug)}>
              <span>{financeIndex[slug].label}</span>{financeIndex[slug].title}<ArrowUpRight size={20}/>
            </GuideLink>)}
          </nav>
          <h2>Try a reconciliation with sample records</h2>
          <nav aria-label="Industry reconciliation tests">
            <GuideLink href="/pilots/facilities"><Text type="supporting">Facilities</Text>Match a vendor charge to a completed visit<ArrowUpRight size={20}/></GuideLink>
            <GuideLink href="/pilots/wealth-management"><Text type="supporting">Wealth management</Text>Check a capital call against the right entity’s cash<ArrowUpRight size={20}/></GuideLink>
            <GuideLink href="/pilots/hospitality"><Text type="supporting">Hospitality</Text>Reconcile a delivery payout with a deposit<ArrowUpRight size={20}/></GuideLink>
            <GuideLink href="/pilots/legal-services"><Text type="supporting">Legal services</Text>Trace time on a matter to the issued invoice<ArrowUpRight size={20}/></GuideLink>
          </nav>
        </section>
        <section className="fo-contact fo-wrap">
          <div>
            <h2>Bring brainOS to finance</h2>
            <p>Start with one workflow in the ERP you already use.</p>
          </div>
          <div className="actions">
            <button className="btn" data-signup="">
              Get started
            </button>
            <a className="btn ghost" href={commercialMeeting("/financial-ops").href} target="_blank" rel="noreferrer">
              Book a meeting
            </a>
          </div>
        </section>
      </main>
      <Script src={asset("/assets/financial-ops.js")} type="module" strategy="afterInteractive" />
    </Frame>
  );
}
