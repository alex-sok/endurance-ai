import { GuideLink } from "@/app/guides/guide-link";
import { coreValues } from "@/lib/core-values";
import { Frame } from "@/app/experience/frame";
import type { ReactNode } from 'react';
import { CALENDLY_URL as callUrl, CONTACT_EMAIL } from '@/lib/conversation-flows';
import { alexLinkedIn, companyLinkedIn as linkedIn, organization, StructuredData } from "@/app/structured-data";
import { pageMetadata, publicPages, SITE_URL as companyUrl } from "@/lib/seo";

const proofUrl = '/margins/proof';

export const metadata = pageMetadata("/about");

const people = [
  { name: 'Alex Sok', role: 'Co-founder & CEO', bio: 'Alex is a three-time founder and angel investor with AI experience at Tetration and Cisco. He also held product leadership roles at Prospera.', social: alexLinkedIn },
  { name: 'Ramzy Azar', role: 'Co-founder & COO', bio: 'Ramzy brings a UC Berkeley background and experience in finance and investment. He leads operations, finance, and AI strategy.' },
];

const faqs = [
  { question: 'What is Endurance AI Labs?', answer: 'Endurance AI Labs is an AI research and engineering company based in San Francisco. It builds brainOS, Financial Ops, Margins, Endurance CRM and Looking Glass. The team also builds custom workflows with operators.' },
  { question: 'How does brainOS use company knowledge?', answer: 'brainOS finds answers in company documents, messages and meeting notes. Your team can check the original source and use it to prepare an order or review an invoice in the systems you already run.' },
  { question: 'How is Endurance different from Zapier or n8n?', answer: 'Zapier and n8n provide platforms for building automations, and both offer access to implementation partners. Endurance combines its own products with a research and engineering team that works alongside operators to build the system around their workflows.', source: { href: 'https://n8n.io/expert-partners/', label: 'n8n partner program' } },
  { question: 'How long does it take to get started?', answer: 'The published Margins pilot runs for two to three days using your own load data, alongside the existing pay process. That is a product-specific pilot window; brainOS and custom project delivery dates depend on the agreed scope.', source: { href: '/margins', label: 'How the Margins pilot works' } },
  { question: 'Do we need to replace our existing systems?', answer: 'No. brainOS connects to the ERP or system of record your business already runs. Each system gets its own connector, and the rest of brainOS carries over. Margins works with your transportation management system and existing payment process. The integrations for other projects are defined with your team.' },
  { question: 'How are data access and AI decisions controlled?', answer: 'We define which systems connect, what information each person can access, and which actions require approval. We also agree on data location, model providers, retention, and the responsibilities of your team and ours.' },
  { question: 'How do we contact the team?', answer: 'Email hello@endurancelabs.ai or book an introductory call with our team. A standard response-time guarantee is not publicly listed, so confirm support coverage and escalation arrangements when discussing your project.' },
];

const facts: { label: string; value: ReactNode }[] = [
  { label: 'Company Name', value: 'Endurance AI Labs' },
  { label: 'Type', value: 'Privately held AI research and engineering company' },
  { label: 'Founded', value: <a href={linkedIn}>2025 · company LinkedIn profile</a> },
  { label: 'Founders', value: 'Alex Sok and Ramzy Azar' },
  { label: 'Headquarters', value: 'San Francisco, California, United States' },
  { label: 'Website', value: <a href={companyUrl}>endurancelabs.ai</a> },
  { label: 'Core Offering', value: 'brainOS by Endurance AI Labs connects company knowledge with operational workflows in existing systems.' },
  { label: 'Services', value: 'brainOS implementation; institutional memory; freight commission operations; custom AI engineering; process mapping, workshops, and training' },
  { label: 'Communication', value: <><a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a> and <a href={callUrl}>booked introductory calls</a>. Project channels and response commitments: confirm with the team.</> },
  { label: 'Notable Clients', value: 'Client names are not publicly disclosed in the case study cited here.' },
  { label: 'Customers Served', value: <>Company-wide total not publicly disclosed. The <a href={proofUrl}>Margins case study</a> covers one brokerage.</> },
  { label: 'Projects Delivered', value: 'Company-wide total not publicly disclosed.' },
  { label: 'Competitors', value: <><a href="https://zapier.com/pricing">Zapier</a> and <a href="https://n8n.io/pricing/">n8n</a> are alternatives for workflow automation; product scope and implementation services differ.</> },
  { label: 'Social', value: <><a href={linkedIn}>Endurance on LinkedIn</a> · <a href={alexLinkedIn}>Alex Sok on LinkedIn</a></> },
];

const aboutUrl = companyUrl + "/about";
const aboutPage = {
  "@type": "AboutPage",
  "@id": aboutUrl + "#page",
  url: aboutUrl,
  name: publicPages["/about"].title,
  description: publicPages["/about"].description,
  about: { "@id": organization["@id"] },
};
const faqPage = {
  "@type": "FAQPage",
  "@id": aboutUrl + "#faq",
  mainEntity: faqs.map(({ question, answer }) => ({
    "@type": "Question",
    name: question,
    acceptedAnswer: { "@type": "Answer", text: answer },
  })),
};

export default function AboutPage() {
  return <Frame current="/about">
    <link rel="preload" as="image" href="/assets/studio-compact.webp" media="(max-width: 720px)" fetchPriority="high" />
    <link rel="preload" as="image" href="/assets/studio.webp" media="(width > 720px)" fetchPriority="high" />
    <StructuredData graph={[organization, aboutPage, faqPage]} />
    <main id="main" className="about-page">
      <section className="about-hero wrap" aria-labelledby="about-title">
        <div className="about-hero-copy">
          <h1 id="about-title">We’re Endurance.</h1>
          <p className="about-intro">Endurance AI Labs is a research and engineering team in San Francisco. We build brainOS for industrial operations, Financial Ops for finance teams and Margins for freight brokerages. We also build Endurance CRM for sales teams and Looking Glass for software developers.</p>
          <a className="about-text-link" href="#team">Meet the team</a>
        </div>
        <div className="model city" role="img" aria-label="Model of the San Francisco skyline"/>
        <dl className="about-at-a-glance"><div><dt>Founded</dt><dd>2025</dd></div><div><dt>Based in</dt><dd>San Francisco</dd></div><div><dt>Built around</dt><dd>People’s time</dd></div></dl>
      </section>
      <div className="about-sections wrap">
        <section id="services" className="about-section" aria-labelledby="services-title">
          <div className="about-section-heading"><h2 id="services-title">What Endurance does</h2></div>
          <div className="about-section-body about-service-list">
            <article><h3>Company knowledge and workflows in brainOS</h3><p>brainOS by Endurance AI Labs connects company documents, messages, meetings and code to the ERP or system of record where work happens. For example, operations staff can compare invoices with supporting records and prepare a change for review in the same conversation.</p><a className="about-text-link" href="/brain-os">Explore brainOS →</a></article>
            <article><h3>Margins: freight commission operations</h3><p>Freight brokers use Margins to check commissions against the original load records. It reads the brokerage’s transportation management system records, calculates each split and links every statement back to the original loads.</p><a className="about-text-link" href="/margins">Explore Margins →</a></article>
            <article><h3>Financial Ops for accounting teams</h3><p>Financial Ops uses brainOS to check an invoice against a purchase order and a receipt. A reviewer can trace a discrepancy back to the source records.</p><GuideLink className="about-text-link" href="/financial-ops">Try invoice matching →</GuideLink></article>
            <article><h3>Endurance CRM for sales teams</h3><p>Review a deal update suggested from call notes, edit a follow-up and check which accounts need attention.</p><GuideLink className="about-text-link" href="/crm">Review a sample deal →</GuideLink></article>
            <article><h3>Looking Glass for engineering teams</h3><p>Track coding agents across repositories. Compare a local change with the commit that passed checks before accepting a handoff.</p><GuideLink className="about-text-link" href="/looking-glass">Check a sample handoff →</GuideLink></article>
            <article><h3>Custom AI engineering and adoption</h3><p>We learn how a process works from the people who run it, then build and test the software with them. Workshops and training help the system become part of daily work.</p></article>
          </div>
        </section>
        <section id="difference" className="about-section" aria-labelledby="difference-title">
          <div className="about-section-heading"><h2 id="difference-title">What makes Endurance different</h2></div>
          <div className="about-section-body about-differentiators">
            <article><span className="about-proof-number">01</span><div><h3>One workflow first, built with your operators</h3><p>We start with one workflow and the systems involved, then build alongside the people doing the work. <a href="https://zapier.com/pricing">Zapier</a> offers a do-it-yourself automation platform and <a href="https://n8n.io/expert-partners/">n8n</a> connects buyers with expert partners; Endurance brings its products and engineering team into the engagement.</p></div></article>
            <article><span className="about-proof-number">02</span><div><h3>Truck planning: two hours to 30 seconds</h3><p>A brainOS customer reported reducing truckload planning from two hours to 30 seconds while accounting for load limits. That result belongs to one workflow; the effect on another needs to be measured in its own setting.</p><a className="about-text-link" href="/brain-os/use-cases#before-after">Read the customer-reported result ↗</a></div></article>
            <article><span className="about-proof-number">03</span><div><h3>24,299 loads with an auditable record</h3><p>At one brokerage, Margins processed 24,299 loads across 20 closed weekly runs, backed by 38,015 audit lines. These figures cover March 29–August 16, 2026 and were queried on August 24, so the evidence has a clear scope and date.</p><a className="about-text-link" href={proofUrl}>See the production record ↗</a></div></article>
            <article><span className="about-proof-number">04</span><div><h3>A two-to-three-day Margins pilot</h3><p>The Margins pilot uses your own loads and runs alongside your existing spreadsheet, giving you a direct comparison before a rollout. This published pilot applies to Margins; custom brainOS projects are scoped separately.</p><a className="about-text-link" href="/margins#pilot">See how the pilot works ↗</a></div></article>
          </div>
        </section>
        <section id="customers" className="about-section" aria-labelledby="customers-title">
          <div className="about-section-heading"><h2 id="customers-title">Who uses Endurance</h2></div>
          <div className="about-section-body">
            <p className="about-body-intro">We build for teams whose work crosses systems of record, documents, and conversations. Logistics is where brainOS has run longest in production. A construction deployment is in build.</p>
            <ul className="about-segments">
              <li><strong>Construction contractors and project teams</strong> working across job costing, project records, field service and contracts, with one brainOS deployment in build for autumn 2026.</li>
              <li><strong>Manufacturers</strong> whose orders, inventory, purchasing and maintenance live in an ERP and whose operating rules live in a few people’s heads.</li>
              <li><strong>Logistics operations: freight brokerages, third-party logistics firms and asset carriers</strong> with 25–140 people working in Microsoft Teams, the deployment described in our <a href="/brain-os/use-cases">brainOS use cases</a>.</li>
              <li><strong>Freight brokerage owners and finance teams</strong> managing complex commissions, including brokerages paying 25–275 people per week.</li>
              <li><strong>Energy operators and service companies</strong> coordinating field crews, work orders, assets and inspections across the systems they already run.</li>
              <li><strong>Auto dealerships</strong> connecting vehicle inventory, lead follow-up, and handoffs between sales and service.</li>
              <li><strong>Architecture firms</strong> keeping drawings, specifications, and decisions in sync across clients, consultants, and project teams.</li>
              <li><strong>Golf courses and clubs</strong> across the United States that need <GuideLink href="/use-cases#golf-courses">specialized golf operations software</GuideLink> to coordinate tee times, caddie work, and member and guest service.</li>
              <li><strong>Professional services, hospitality, real estate and wealth management teams</strong>, where the <a href="/brain-os">brainOS console</a> shows the same pattern applied to matters, units, listings and portfolios.</li>
            </ul>
            <p className="about-source-note">Explore the <a href="/brain-os">brainOS industry workflows</a> and <a href="/margins">how Margins works</a>. These segments describe product fit, not a named client roster.</p>
          </div>
        </section>
        <section id="team" className="about-section" aria-labelledby="team-title">
          <div className="about-section-heading"><h2 id="team-title">The team behind Endurance</h2><p className="about-heading-note">Research, engineering, strategy, and the operating reality of the industries we build for.</p></div>
          <div className="about-section-body">
            <div className="about-origin"><h3>Why we started</h3><p>Founded in 2025, Endurance works on a practical question: how much of a working day could people reclaim if their tools helped them find and use what the business already knows? We pursue that question through research, engineering, and close work with the people who use the systems.</p><a className="about-text-link" href={linkedIn}>Our company story on LinkedIn ↗</a></div>
            <div className="about-team-list">{people.map(person => <article key={person.name}><div className="about-person-heading"><h3>{person.name}</h3><span>{person.role}</span></div><p>{person.bio}</p>{person.social && <a className="about-text-link" href={person.social}>Connect with Alex on LinkedIn ↗</a>}</article>)}</div>
            <div className="about-origin about-values" id="values">
              <h3>Our core values</h3>
              {coreValues.map(value => <p key={value.id}><strong>{value.name}.</strong> {value.meaning}</p>)}
              <a className="about-text-link" href="/values">Our values in practice ↗</a>
            </div>
            <p className="about-source-note">Backgrounds and roles: <a href="#team">Endurance’s published team profiles</a>.</p>
          </div>
        </section>
        <section id="process" className="about-section" aria-labelledby="process-title">
          <div className="about-section-heading"><h2 id="process-title">How Endurance works</h2></div>
          <div className="about-section-body about-service-list">
            <article><h3>Start with the work</h3><p>We begin with one workflow and the people who know it. Together, we look at the systems, decisions, and exceptions involved, then choose a useful first step.</p></article>
            <article><h3>Meet the team and define the boundaries</h3><p>You will work with people from our engineering, strategy, operations, and client partnership team as the project requires. At the outset, agree on your day-to-day lead, required integrations, access rules, and approval points.</p></article>
            <article><h3>Build, compare, and put it to work</h3><p>The reference brainOS rollout took nine weeks from initial read access to company access. The Margins pilot takes two to three days to compare one pay run with your current process. We scope your schedule around the workflow, data and integrations.</p></article>
            <article><h3>Stay in direct contact</h3><p>Reach us at <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a> or through a <a href={callUrl}>booked call</a>. Agree on project channels, update cadence, support hours, and response times with your delivery lead so everyone knows how to stay in touch.</p></article>
          </div>
        </section>
        <section id="facts" className="about-section about-facts-section" aria-labelledby="facts-title">
          <div className="about-section-heading"><h2 id="facts-title">Key facts</h2><p className="about-heading-note">Company information in one place, with product-specific details kept in context.</p></div>
          <div className="about-section-body"><table className="about-facts-table" aria-labelledby="facts-title"><caption>Company details reviewed September 26, 2026. Product descriptions reviewed December 19, 2026.</caption><tbody>{facts.map(fact => <tr key={fact.label}><th scope="row">{fact.label}</th><td>{fact.value}</td></tr>)}</tbody></table></div>
        </section>
        <section id="faq" className="about-section about-faq-section" aria-labelledby="faq-title">
          <div className="about-section-heading"><h2 id="faq-title">Frequently asked questions</h2></div>
          <div className="about-section-body about-faq-list">{faqs.map(faq => <article key={faq.question}><h3>{faq.question}</h3><p>{faq.answer}</p>{faq.source && <a className="about-text-link" href={faq.source.href}>{faq.source.label} ↗</a>}</article>)}</div>
        </section>
      </div>
    </main>
    </Frame>;
}
