/* This shell also renders as portable HTML. Each navigation loads a fresh
 * document so native dialogs and ES modules bind to that page's controls. */
/* eslint-disable @next/next/no-img-element, @next/next/no-html-link-for-pages */
import { X } from "lucide-react";
import { GuideLink } from "@/app/guides/guide-link";
import { featuredIndustries } from "@/lib/industry-pages";
import { asset } from "@/lib/asset";
import type { ReactNode } from "react";
import Script from "next/script";
import { PageMotion } from "./page-motion";
import { SiteTheme } from "./site-theme";
import type { MeetingFocus } from "../book/review-plan";
import { ContactDialog } from "./contact-form";
import { AnalyticsChoice } from "./analytics-choice";
import { CALENDLY_URL } from "@/lib/conversation-flows";

const products = [
  ["brainOS", "/brain-os"], ["Financial Ops", "/financial-ops"], ["Margins", "/margins"],
  ["AI-native CRM", "/crm"], ["Looking Glass", "/looking-glass"], ["App Store", "/#apps"],
];
const primary = [["Use cases", "/use-cases"], ["Pricing", "/pricing"]];
const resources = [
  ["Demos", "/demos"], ["Case studies", "/case-studies"], ["Learn", "/learn"], ["Technical guide", "/brain-os/technical"],
  ["Impact calculator", "/brain-os/use-cases#calculator"], ["Security and trust", "/trust"],
  ["Workflows", "/workflows"], ["Integrations", "/integrations"], ["Compare options", "/compare"],
  ["Calculators and worksheets", "/tools"], ["Industry pilot kits", "/pilots"],
];
const company = [
  ["About us", "/about"], ["Our mission", "/#belief"], ["Core values", "/values"],
];

function Brand() {
  return <a className="wordmark" href="/" aria-label="endurance home">
    <img src={asset("/assets/endurance-logo-white.png")} width="1370" height="238" alt="endurance" />
    <span className="wordmark-sheen" aria-hidden="true" />
  </a>;
}
function NavLinks({ links, current }: { links: string[][]; current: string }) {
  return links.map(([label, href]) =>
    <a href={href} key={href} data-catalog={href === "/#apps" ? "" : undefined}
       aria-current={href === current ? "page" : undefined}>{label}</a>);
}

function MainLinks({ current, mobile = false }: { current: string; mobile?: boolean }) {
  function group(label: string, links: string[][], directory = false) {
    return <details className={mobile ? "nav-group" : "nav-dropdown"} name={mobile ? "mobile-nav" : "desktop-nav"}
        data-directory={directory || undefined}>
      <summary>{label} <svg aria-hidden="true" viewBox="0 0 16 16" width="15" height="15"><path d="m4 6 4 4 4-4" fill="none" stroke="currentColor" strokeWidth="1.5"/></svg></summary>
      <div className={mobile ? "nav-group-links" : "nav-panel"}><NavLinks links={links} current={current}/></div>
    </details>;
  }

  return <>
    {group("Products", products)}
    <NavLinks links={primary} current={current}/>
    {group("Resources", resources, true)}
    {group("Company", company)}
  </>;
}

const pageStyles: Record<string, string[]> = {
  "/": ["product-modules"],
  "/brain-os": ["industry-console", "product-story"],
  "/margins": ["product-story"],
  "/crm": ["product-story"],
  "/looking-glass": ["product-story"],
  "/pricing": ["product-story", "price-guide"],
  "/financial-ops": ["financial-ops"],
};

export function Frame({ current, children, focus, choices }: { current: string; children: ReactNode; focus?: MeetingFocus; choices?: MeetingFocus[] }) {
  const bookingLink = current === "/book" ? "#booking" : focus?.href ?? CALENDLY_URL;
  return <SiteTheme><PageMotion>
    <link rel="preload" href="/assets/inter-latin.woff2" as="font" type="font/woff2" crossOrigin="anonymous" />
    <link rel="preload" href="/assets/endurance-fonts/caa3a2e1cccd8315-s.p.09~u27dqhyhd6.woff2"
      as="font" type="font/woff2" crossOrigin="anonymous" />
    {["brand", "store", "sales", "landing", "records", "experience", "contact", "icon-light", ...(pageStyles[current] ?? []), ...(current === "/" ? [] : ["page-motion"])].map(sheet =>
      <link rel="stylesheet" key={sheet} href={asset("/assets/"+sheet+".css")} precedence="endurance" />)}
    <a className="skip" href="#main">Skip to content</a>
    <header className="masthead">
      <div className="mast-inner">
        <Brand />
        <nav className="wide-nav" aria-label="Main">
          <MainLinks current={current}/>
        </nav>
        <a className="btn nav-cta" href={bookingLink}>
          Book a walkthrough
        </a>
        <details className="compact-nav nav-dropdown">
          <summary aria-label="Navigation menu"><span/><span/></summary>
          <nav className="nav-panel" aria-label="Mobile"><MainLinks current={current} mobile/></nav>
        </details>
      </div>
    </header>
    {children}
    <footer className="foot">
      <figure className="bay-dusk" aria-hidden="true">
        <img src={asset("/assets/home/waterfront.webp")} alt="" loading="lazy" decoding="async" width="2016" height="672"/>
      </figure>
      <div className="wrap">
        <div className="foot-top">
          <div><Brand/><p>Research and engineering<br/>in San Francisco, California.</p><a href="mailto:hello@endurancelabs.ai">hello@endurancelabs.ai</a></div>
          <nav aria-label="Products"><h3>Products</h3>
            <NavLinks links={products} current={current}/>
            <NavLinks links={primary} current={current}/>
            <a href="/products">Compare products</a>
          </nav>
          <nav aria-label="Resources"><h3>Resources</h3>
            <NavLinks links={resources} current={current}/>
            <a href="/compatibility">Software compatibility</a>
            <details className="industry-links">
              <summary>Freight resources</summary>
              <GuideLink href="/guides">Freight guides</GuideLink>
              <a href="/research/freight-operations">Freight research</a>
              <a href="/brain-os/use-cases">Freight study</a>
            </details>
            <details className="industry-links">
              <summary>Industry guides</summary>
              {featuredIndustries.map(({ slug, href, name }) => <a key={slug} href={href}>{name}</a>)}
            </details>
          </nav>
          <nav aria-label="Company"><h3>Company</h3>
            <NavLinks links={company} current={current}/>
            <a href="https://www.linkedin.com/company/endurance-ai-labs" target="_blank" rel="noreferrer">LinkedIn</a>
            <a href={bookingLink}>Book a meeting</a>
          </nav>
        </div>
        <div className="foot-legal"><span>© 2026 Endurance AI Labs</span><AnalyticsChoice/><a href="#top">Back to top</a></div>
      </div>
    </footer>
    <dialog id="catalog" aria-labelledby="catalog-title">
      <header className="catalog-bar">
        <h2 id="catalog-title">brainOS App Store</h2>
        <button aria-label="Close App Store" className="close" data-dismiss=""><X aria-hidden="true" size={20}/></button>
      </header>
      <div className="catalog-view"/>
    </dialog>
    <dialog id="modal" aria-labelledby="modal-title">
      <button className="close modal-close" aria-label="Close dialog" data-close=""><span data-icon="close"/></button>
      <div id="modal-content"/>
    </dialog>
    <ContactDialog focus={focus} choices={choices}/>
    <Script src={asset("/assets/landing.js")} type="module" strategy="afterInteractive" />
  </PageMotion></SiteTheme>;
}

export function EndSection({title = "Start with one workflow.", signup = false, booking = CALENDLY_URL}:{title?:string; signup?:boolean; booking?:string}) {
  return <section className="wrap contact" id="contact">
    <h2>{title}</h2>
    <div className="actions">
      <a className="btn" href={booking}>Book a walkthrough</a>
      {signup ? <button data-signup="" className="btn ghost">Get early access</button> : <a href="/demos" className="btn ghost">Explore demos</a>}
    </div>
  </section>;
}
