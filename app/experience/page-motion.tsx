"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { observeArrivals } from "@/public/assets/arrivals.js";
import { observeIconGlimmers } from "@/public/assets/icon-light.js";

// Each list item gets its own trigger so a row of cards can stack on mobile.
// Select content inside sticky sections, never the scroll container itself.
const guide = [
  ".bp-heading, #trace > h2, .flow-controls, .flow-screen, .bp-close h2",
  ".bp-arch-col, .bp-core, .bp-guard, .bp-layer, .bp-product-detail > div, .variance-figure",
  ".bp-path > li, .bp-ladder > li, .bp-jobs > li, .bp-refusals > li, .bp-limits > li, .bp-deploys > li",
  ".bp-tile, .bp-ba > li, .bp-steps > li, .bp-timeline > li, .freight-screen, .bp-context-heading .model",
  ".bp-chart-head, .bp-svg, .bp-bars > li:not(.bp-bars-group), .bp-stack, .bp-callout",
  ".bp-calc-in, .bp-out-hero, .bp-out-grid, .bp-role-tabs, .bp-image-notes > li",
];

const pages = [
  "[data-industry-gallery] > li, .study-pair > a, .case-numbers h2, .metrics > div, .ledger-case .sample",
  ".desk-browser [aria-live], .demo-links > a, .bpos-band, .bpos-body > .bpos-card",
  ".chapter > h2, .chapter > div:first-child > h2, .app-invite > p, .contact h2",
  ".ledger-text > :is(article, figure, p), .ledger > dl > div, .ledger-text > dl > div",
  ".ledger > .model, .ledger > .mini-result, .faq > details, .band-table tbody tr",
  ".about-at-a-glance > div, .about-section-heading h2, .about-section-body > :is(article, p, details)",
  ".about-segments > li, .about-team-list > article, .about-origin:not(.values-practice), .about-facts-table tbody tr, .values-index > a",
  ".platform-plans section, .sales-row, .rate-list tbody tr",
  ".story-intro, .story-panel, .story-pair > article, .story-specs details, .story-trio > *",
  ".fo-intro, .fo-art, .fo-board, .fo-question, .fo-inset, .fo-questions > button",
  ".fo-specs h2, .fo-specs details, .fo-systems, .fo-contact h2",
];

export function PageMotion({ children }: { children: ReactNode }) {
  const root = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!root.current) return;
    const main = root.current.querySelector("main");
    if (!main) return;
    const home = main.classList.contains("pm-home");
    const selectors = home
      ? ".pm-section h2, .pm-art, .pm-stage, .pm-weekly, .pm-specs li, #city"
      : (main.querySelector(".bp-section") ? guide : pages).join(", ");
    const stopArrivals = observeArrivals(main, selectors, home ? 0.25 : undefined);
    const stopGlimmers = observeIconGlimmers(root.current);
    return () => {
      stopArrivals?.();
      stopGlimmers?.();
    };
  }, []);

  return <div ref={root} className="endurance-site" id="top">{children}</div>;
}
