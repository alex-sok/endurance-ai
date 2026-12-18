/* This shell also renders as portable HTML. Each navigation loads a fresh
 * document so native dialogs and ES modules bind to that page's controls. */
/* eslint-disable @next/next/no-img-element, @next/next/no-html-link-for-pages */
import { GuideLink } from "@/app/guides/guide-link";
import { sectors, hubPath } from "@/lib/industry-pages";
import { asset } from "@/lib/asset";
import type { ReactNode } from "react";
import Script from "next/script";
import { PageMotion } from "./page-motion";
import { ContactDialog } from "./contact-form";
import { AnalyticsChoice } from "./analytics-choice";
import { CALENDLY_URL } from "@/lib/conversation-flows";

const primary = [
  ["Use cases", "/use-cases"], ["Case studies", "/case-studies"],
  ["Technical", "/brain-os/technical"], ["Pricing", "/pricing"], ["About", "/about"],
  ["Demos", "/demos"]
];
const product = [
  ["Brain OS", "/#brain"], ["Industry console", "/brain-os"], ["Brain", "/brain"], ["Margins", "/margins"], ["Financial Ops", "/financial-ops"], ["App Store", "/#apps"], ["Security and trust", "/#trust"],
  ["Impact calculator", "/brain-os/use-cases#calculator"], ["Our mission", "/#belief"]
];
function Brand() {
  return <a className="wordmark" href="/" aria-label="Endurance AI Labs home">
    <img src={asset("/assets/endurance-logo-white.png")} width="1370" height="238" alt="Endurance" />
    <span className="wordmark-sheen" aria-hidden="true" />
  </a>;
}
function NavLinks({ links, current }: { links: string[][]; current: string }) {
  return links.map(([label, href]) =>
    <a href={href} key={href} data-catalog={href === "/#apps" ? "" : undefined}
       className={label === "Demos" ? "view-demos" : undefined}
       aria-current={href === current ? "page" : undefined}>{label}</a>);
}

const pageStyles: Record<string, string[]> = {
  "/": ["product-modules"],
  "/brain-os": ["industry-console", "product-story"],
  "/brain": ["product-story"],
  "/margins": ["product-story"],
  "/pricing": ["product-story", "price-guide"],
  "/financial-ops": ["financial-ops"],
};

export function Frame({ current, children }: { current: string; children: ReactNode }) {
  const bookingLink = current === "/book" ? "#booking" : CALENDLY_URL;
  return <PageMotion>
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
          <details className="nav-dropdown">
            <summary>Product <svg aria-hidden="true" viewBox="0 0 16 16" width="15" height="15"><path d="m4 6 4 4 4-4" fill="none" stroke="currentColor" strokeWidth="1.5"/></svg></summary>
            <div className="nav-panel"><NavLinks links={product} current={current}/></div>
          </details>
          <NavLinks links={primary} current={current}/>
        </nav>
        <a className="btn nav-cta" href={bookingLink}>
          {current === "/" ? "Book a walkthrough" : "Book a demo"}
        </a>
        <details className="compact-nav nav-dropdown">
          <summary aria-label="Navigation menu"><span/><span/></summary>
          <nav className="nav-panel" aria-label="Mobile"><NavLinks links={[...primary,...product]} current={current}/></nav>
        </details>
      </div>
    </header>
    {children}
    <footer className="foot">
      <div className="wrap">
        <div className="foot-top">
          <div><Brand/><p>Research and engineering<br/>in San Francisco, California.</p><a href="mailto:hello@endurancelabs.ai">hello@endurancelabs.ai</a></div>
          <nav aria-label="Product"><h3>Brain OS</h3>
            <a href="/#brain">How it works</a><a href="/brain-os">Brain OS console</a>
            <a href="/brain">Brain</a><a href="/margins">Margins</a><a href="/financial-ops">Financial Ops</a><a href="/#apps" data-catalog="">App Store</a>
            <a href="/demos">Demos</a><a href="/use-cases">Use cases</a><a href="/pricing">Pricing</a>
          </nav>
          <nav aria-label="Resources"><h3>Resources</h3>
            <GuideLink href="/guides">Freight guides</GuideLink>
            <a href="/workflows">Freight workflows</a><a href="/integrations">Integrations</a>
            <a href="/compatibility">Software compatibility</a>
            <a href="/compare">Compare options</a>
            <a href="/products">Compare products</a>
            <a href="/tools">Calculators and worksheets</a>
            <a href="/pilots">Industry pilot kits</a>
            <a href="/research/freight-operations">Freight research</a>
            <a href="/trust">Buyer trust center</a>
            <details className="industry-links">
              <summary>Industry guides</summary>
              <a href="/use-cases/freight-brokerage">Freight brokerage</a>
              {sectors.map(sector => <a key={sector.slug} href={hubPath(sector)}>{sector.name}</a>)}
            </details>
            <a href="/case-studies">Case studies</a><a href="/brain-os/use-cases">Freight study</a>
            <a href="/brain-os/technical">Technical guide</a><a href="/brain-os/use-cases#calculator">Impact calculator</a>
            <a href="/#trust">Security and trust</a><a href="/use-cases#golf-courses">Golf courses</a>
          </nav>
          <nav aria-label="Company"><h3>Company</h3>
            <a href="/about">About us</a><a href="/values">Our values</a><a href="/#belief">Our mission</a>
            <a href="https://www.linkedin.com/company/endurance-ai-labs" target="_blank" rel="noreferrer">LinkedIn</a>
            <a href={bookingLink}>Book a meeting</a>
          </nav>
        </div>
        <div className="foot-legal"><span>© 2026 Endurance AI Labs</span><AnalyticsChoice/><a href="#top">Back to top</a></div>
      </div>
    </footer>
    <dialog id="catalog" aria-labelledby="catalog-title">
      <div className="catalog-bar"><h2 id="catalog-title">Brain OS App Store</h2><button aria-label="Close App Store" className="close" data-dismiss=""><span data-icon="close"/></button></div>
      <div className="catalog-view"/>
    </dialog>
    <dialog id="modal" aria-labelledby="modal-title">
      <button className="close modal-close" aria-label="Close dialog" data-close=""><span data-icon="close"/></button>
      <div id="modal-content"/>
    </dialog>
    <ContactDialog/>
    <Script src={asset("/assets/landing.js")} type="module" strategy="afterInteractive" />
  </PageMotion>;
}

export function EndSection({title = "Start with one workflow.", signup = false}:{title?:string; signup?:boolean}) {
  return <section className="wrap contact" id="contact">
    <h2>{title}</h2>
    <div className="actions">
      <a className="btn" href={CALENDLY_URL}>Book a walkthrough</a>
      {signup ? <button data-signup="" className="btn ghost">Get early access</button> : <a href="/demos" className="btn ghost">Explore demos</a>}
    </div>
  </section>;
}
