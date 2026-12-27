import { commercialMeeting } from "@/app/book/commercial-meetings";
import { breadcrumbs, organizationRef, StructuredData, webPage } from "@/app/structured-data";
import { pageMetadata, SITE_NAME } from "@/lib/seo";
import { coreValues } from "@/lib/core-values";
import { Frame } from "@/app/experience/frame";

export const metadata = pageMetadata("/values");

/* The three values, in the About page's editorial frame: one section per
   value, heading on the left, the reasoning and the practice on the right. */

const VALUES = [
  {
    ...coreValues[0],
    n: '01',
    creed: 'Start with curiosity.',
    body: [
      'A freight desk, a law firm, and a kitchen each have rules that are easy to miss from the outside. We begin by listening to the people who work there. Their explanations, and especially their corrections, tell us what the software needs to do.',
      'We want to leave each conversation understanding something we did not understand before. The systems we build should make that learning useful: a documented rule or a corrected answer can help the next person who encounters the same problem.',
    ],
    practice: [
      'Ask more questions than you answer — a great second meeting is earned by the questions asked in the first.',
      '“I don’t know yet” is a complete sentence — followed by going and finding out.',
      'Listen before you build — what the operator says shapes the system.',
    ],
  },
  {
    ...coreValues[1],
    n: '02',
    creed: 'Help each other.',
    body: [
      'Service begins with noticing what someone needs and taking responsibility for helping. Within the team, that means direct access to one another and a clear owner for the work.',
      'For a customer, it means knowing who is working on the problem, what happens next, and when they will hear from us. We aim to make those things clear, even while the answer is still taking shape.',
    ],
    practice: [
      'See it, own it — jump in without waiting to be asked.',
      'Direct access, no layers — when a teammate needs you, they get you.',
      'Acknowledge a partner’s question promptly, take ownership, and agree on the next update.',
    ],
  },
  {
    ...coreValues[2],
    n: '03',
    creed: 'Keep your word.',
    body: [
      'A demo shows what is possible. Daily use reveals what still needs work: messy data, an exception nobody mentioned, a report that almost fits. We keep working toward a system the operator can run their morning on without us in the room.',
      'That means reconciling the numbers, handling the exceptions, and finding the cause of a recurring problem. Our name recalls the Endurance expedition and the effort to bring its crew home. It is a reminder to keep responsibility for the people who depend on the work.',
    ],
    practice: [
      'Launch is the midpoint — we stay until the system runs the client’s day without us.',
      'The last 5% — edge cases, empty states, the awkward export — is the job, not extra credit.',
      'Reconcile to zero and fix the root cause — a patch that hides a problem is a debt, not a fix.',
    ],
  },
];

export default function ValuesPage() {
  return <Frame current="/values" focus={commercialMeeting("/values")}>
    <StructuredData graph={[
      webPage("/values", { about: organizationRef }),
      breadcrumbs([[SITE_NAME, "/"], ["Our values", "/values"]]),
    ]}/>
    <main id="main" className="about-page values-page">
      <section className="about-hero values-hero wrap" aria-labelledby="values-title">
        <div className="about-hero-copy">
          <h1 id="values-title">Our core values</h1>
          <p className="about-intro">These values guide how we learn a business, work with its people, and see a project through to daily use.</p>
        </div>
        <nav className="values-index" aria-label="Our values">
          {VALUES.map(v => <a key={v.id} href={`#${v.id}`}><span>{v.n}</span><strong>{v.name}</strong><span>{v.creed}</span></a>)}
        </nav>
      </section>
      <div className="about-sections wrap">
        {VALUES.map(v => (
          <section key={v.id} id={v.id} className="about-section" aria-labelledby={`${v.id}-title`}>
            <div className="about-section-heading">

              <h2 id={`${v.id}-title`}>{v.name}</h2>
              <p className="about-heading-note">{v.creed}</p>
            </div>
            <div className="about-section-body">
              <p className="about-body-intro">{v.meaning}</p>
              {v.body.map(b => <p key={b.slice(0, 24)}>{b}</p>)}
              <div className="about-origin values-practice">
                <h3>In practice</h3>
                <ul className="about-segments">{v.practice.map(x => <li key={x.slice(0, 24)}>{x}</li>)}</ul>
              </div>
            </div>
          </section>
        ))}
      </div>
      <section className="contact wrap" aria-labelledby="values-close-title">
        <h2 id="values-close-title">Where does your team get stuck?</h2>
        <a className="btn" href={commercialMeeting("/values").href}>Book a walkthrough</a>
      </section>
    </main>
    </Frame>;
}
