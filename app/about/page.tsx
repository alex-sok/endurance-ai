import { commercialMeeting } from "@/app/book/commercial-meetings";
import { ArrowDown } from "lucide-react";
import { asset } from "@/lib/asset";
import { PrototypeButton } from "./prototype-button";
import { CompanyReference } from "./company-reference";
import { Stack } from "@astryxdesign/core/Stack";
import { plan } from "@/app/case-studies/freight-load-planning/records";
import { GuideLink } from "@/app/guides/guide-link";
import { coreValues } from "@/lib/core-values";
import { Frame } from "@/app/experience/frame";
import type { ReactNode } from "react";
import { CONTACT_EMAIL } from "@/lib/conversation-flows";
import { founderNames, founders, foundingStory } from "@/lib/founders";
import { companyLinkedIn as linkedIn, organization, StructuredData } from "@/app/structured-data";
import { pageMetadata, publicPages, SITE_URL as companyUrl } from "@/lib/seo";

export const metadata = pageMetadata("/about");

const faqs = [
  {
    question: "How long does it take to get started?",
    answer: "Start with a 30-minute walkthrough. We’ll work out what your team needs to check and which systems hold the records. We agree on a schedule with you before the build.",
  },
  {
    question: "Can we keep our existing systems?",
    answer: "We start with the tools you use. We check which records brainOS can read, where it can prepare a draft and what it can change. If a live connection is unavailable, we can discuss a read-only export and how current it needs to be.",
  },
  {
    question: "How do we contact the team?",
    answer: "Think of one thing your team had to check twice this week. A description is enough.",
    links: [
      { href: commercialMeeting("/about").href, label: "Book 30 minutes with Alex or Ramzy" },
      { href: `mailto:${CONTACT_EMAIL}`, label: `Email ${CONTACT_EMAIL}` },
    ],
  },
];

const facts: { label: string; value: ReactNode }[] = [
  { label: "Company", value: "Endurance AI Labs" },
  { label: "Founded", value: <a href={linkedIn}>{foundingStory.year} · Company LinkedIn profile</a> },
  { label: "Founders", value: founderNames },
  { label: "Based in", value: "San Francisco, California" },
  { label: "Website", value: <a href={companyUrl}>endurancelabs.ai</a> },
  { label: "Contact", value: <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a> },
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
  mainEntity: faqs.map(({ question, answer, links }) => ({
    "@type": "Question",
    name: question,
    acceptedAnswer: {
      "@type": "Answer",
      text: links ? answer + " " + links.map(link => link.label).join(" or ") + "." : answer,
    },
  })),
};

export default function AboutPage() {
  return <Frame current="/about" focus={commercialMeeting("/about")}>
    <StructuredData graph={[organization, aboutPage, faqPage]} />
    <main id="main" className="about-page">
      <section className="about-opening" aria-labelledby="about-title">
        <Stack className="wrap" gap={6} hAlign="start">
          <h1 id="about-title">{foundingStory.title}.</h1>
          <p className="about-intro">{foundingStory.opening} We started Endurance to make AI as useful on the job as it looked in a demo.</p>
          <Stack direction="horizontal" vAlign="center" wrap="wrap" gap={3} className="about-actions">
            <a className="btn" href="#team">Meet the founders <ArrowDown size={16} strokeWidth={1.6} aria-hidden="true"/></a>
            <PrototypeButton/>
          </Stack>
        </Stack>
        <picture className="about-building">
          <source media="(width <= 51rem)" srcSet={asset("/assets/home/first-building-compact.webp")}/>
          <img src={asset("/assets/home/first-building.webp")} alt="A scale model of a San Francisco apartment building on a set of floor plans." width="1840" height="855" fetchPriority="high"/>
        </picture>
      </section>
      <Stack className="about-sections wrap" gap={0}>
        <section id="team" className="about-section" aria-labelledby="team-title">
          <Stack className="about-section-heading" gap={0}>
            <h2 id="team-title">Our founders</h2>
            <p className="about-heading-note">{founderNames} founded Endurance AI Labs in {foundingStory.year}.</p>
            <Stack as="nav" aria-label="Company details" direction="horizontal" gap={5} paddingBlockStart={4}>
              <a className="inline" href="#facts">Key facts</a>
              <a className="inline" href="#faq">FAQ</a>
            </Stack>
          </Stack>
          <Stack className="about-section-body" gap={0}>
            <Stack className="about-origin" gap={0}>
              <h3>What our projects had in common</h3>
              <p>{foundingStory.projects} Alex and Sid had also worked together on several projects.</p>
              <p>Every job had unwritten rules. In real estate, a listing might say 16 apartments are occupied. An analyst knows to ask for the rent roll before trusting that number.</p>
              <p>That’s how we build brainOS today. We sit with the people doing the job and ask them to show us what they check and why.</p>
            </Stack>
            <Stack className="about-team-list" gap={0}>
              {founders.map(({ name, role, bio, linkedIn: profile }) => (
                <article key={name}>
                  <Stack className="about-person-heading" direction="horizontal" wrap="wrap">
                    <h3>{name}</h3>
                    <Stack as="span" gap={0}>{role}</Stack>
                  </Stack>
                  <p>{bio}</p>
                  {profile && <a className="inline" href={profile}>{name} on LinkedIn ↗</a>}
                </article>
              ))}
            </Stack>
            <Stack className="about-origin about-values" id="values" gap={0} hAlign="start">
              <h3>Our core values</h3>
              {coreValues.map(value => <p key={value.id}><strong>{value.name}.</strong> {value.example}</p>)}
              <a className="about-text-link" href="/values">Our values in practice ↗</a>
            </Stack>
          </Stack>
        </section>
        <CompanyReference id="services" title="What Endurance does">
          <Stack className="about-section-body" gap={0}>
            <h3>How many can we use?</h3>
            <p>A planner counts 92 housings. Another job reserves 12. Nobody touches the shelf. The answer to “How many are there?” stays at 92. The answer to “How many can we use?” falls to 80. brainOS shows the planner both records.</p>
            <p>We build that kind of check into the software your team already uses. We start with the person who knows when the usual rule has an exception.</p>
            <Stack direction="horizontal" gap={5} wrap="wrap">
              <a href="/brain-os">Explore brainOS</a>
              <a href="/products">See all products</a>
            </Stack>
          </Stack>
        </CompanyReference>
        <CompanyReference id="difference" title="What we’ve learned">
          <Stack className="about-section-body" gap={0} hAlign="start">
            <h3>We agreed on {plan.repeat} trucks. Would we load them the same way?</h3>
            <p>A planner and brainOS eventually agreed on {plan.repeat} trucks for one shipment. Two plans can use the same number of trucks and put different pieces on each one. The planner still had to check what went where.</p>
            <a className="about-text-link" href="/case-studies/freight-load-planning#truck-count">Read the test and its limits</a>
          </Stack>
        </CompanyReference>
        <CompanyReference id="customers" title="Where this works">
          <Stack className="about-section-body" gap={0}>
            <p className="about-body-intro">A planner checks a reservation. An estimator checks a revised bid. An architect checks a drawing against a specification. In each case, the answer depends on a second record.</p>
            <p>Try these three examples with sample records. To see what happened in daily use, follow our study of one freight brokerage.</p>
            <Stack direction="horizontal" gap={5} wrap="wrap">
              <GuideLink href="/#brain">Try the examples</GuideLink>
              <a href="/brain-os/use-cases">Read the deployment study</a>
              <GuideLink href="/use-cases">All industries</GuideLink>
            </Stack>
          </Stack>
        </CompanyReference>
        <CompanyReference id="process" title="How we work">
          <Stack className="about-section-body" gap={0}>
            <h3>Bring a job you know well.</h3>
            <p>In 30 minutes, Alex or Ramzy will walk through it with you. Where did someone stop to check? Which detail changed the answer? How would you know if brainOS got it right?</p>
            <p>If we work together, we spend two weeks on site with the people doing the work. You see an eight-step plan with the cost and expected savings for each step before you commit to a build.</p>
            <p>Our goal is to show a return on one task in 90 days, including setup, software and the time your team spends checking and correcting the work.</p>
            <Stack direction="horizontal" gap={5} wrap="wrap">
              <a href={commercialMeeting("/about").href}>Book a walkthrough</a>
              <GuideLink href="/#work">See the delivery plan</GuideLink>
            </Stack>
          </Stack>
        </CompanyReference>
        <CompanyReference id="facts" title="Key facts">
          <Stack className="about-section-body" gap={0}>
            <table className="about-facts-table" aria-labelledby="facts-title">
              <tbody>{facts.map(fact => <tr key={fact.label}><th scope="row">{fact.label}</th><td>{fact.value}</td></tr>)}</tbody>
            </table>
          </Stack>
        </CompanyReference>
        <CompanyReference id="faq" title="Frequently asked questions">
          <Stack className="about-section-body about-faq-list" gap={0}>
            {faqs.map(({ question, answer, links }) => (
              <article key={question}>
                <h3>{question}</h3>
                <p>{answer}</p>
                {links && <Stack gap={2} hAlign="start">
                  {links.map(link => <a key={link.href} href={link.href}>{link.label}</a>)}
                </Stack>}
              </article>
            ))}
          </Stack>
        </CompanyReference>
        <Stack as="section" className="founder-note" gap={5} hAlign="start" aria-label="A note from the founders">
          <p>The person who catches a mistake can usually tell you where to look for it. That’s who we sit with first.</p>
          <p>Ramzy, Alex and Sid</p>
          <a className="inline" href={commercialMeeting("/about").href}>Walk us through one job</a>
        </Stack>
      </Stack>
    </main>
  </Frame>;
}
