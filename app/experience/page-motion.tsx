"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { observeArrivals } from "@/public/assets/arrivals.js";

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
  ".sectors-list summary, .study-pair > a, .case-numbers h2, .metrics > div, .ledger-case .sample",
  ".desk-browser [aria-live], .demo-links > a, .bpos-band, .bpos-body > .bpos-card",
  ".chapter > h2, .chapter > div:first-child > h2, .app-invite > p, .contact h2",
  ".ledger-text > :is(article, figure, p), .ledger > dl > div, .ledger-text > dl > div",
  ".ledger > .model, .ledger > .mini-result, .faq > details, .band-table tbody tr",
  ".about-at-a-glance > div, .about-section-heading h2, .about-section-body > :is(article, p, details)",
  ".about-segments > li, .about-team-list > article, .about-origin:not(.values-practice), .about-facts-table tbody tr, .values-index > a",
  ".plan-grid section, .plan-note",
  ".fo-intro, .fo-art, .fo-board, .fo-question, .fo-inset, .fo-questions > button",
  ".fo-specs h2, .fo-specs details, .fo-systems, .fo-contact h2",
];

function observeIconGlimmers(main: HTMLElement) {
  const icons = main.querySelectorAll(".pm-specs li svg");
  if (!icons.length || !("IntersectionObserver" in window)) return;

  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
  const visible = new Set<Element>();
  let previous: Element | undefined;
  let glimmer: Animation | undefined;
  let timer: number | undefined;

  // A single timer keeps the highlights separate, even as icons scroll in and out.
  function play() {
    const choices = [...visible].filter(icon => visible.size === 1 || icon !== previous);
    previous = choices[Math.floor(Math.random() * choices.length)];
    glimmer?.cancel();
    glimmer = previous.querySelector(".pm-glint")?.animate(
      [{ opacity: 1, transform: "scale(1.85)", offset: .4 }],
      { duration: 1200, easing: "ease-in-out" }
    );
    timer = window.setTimeout(play, 2500 + Math.random() * 1500);
  }

  function stop() {
    window.clearTimeout(timer);
    timer = undefined;
    glimmer?.cancel();
  }

  function sync() {
    if (reduced.matches || document.hidden || !visible.size) stop();
    else if (timer === undefined) timer = window.setTimeout(play, 700);
  }

  const headerHeight = document.querySelector(".masthead")?.clientHeight ?? 0;
  const observer = new IntersectionObserver(entries => {
    for (const { target, intersectionRatio } of entries) {
      if (intersectionRatio >= .75) visible.add(target);
      else visible.delete(target);
    }
    sync();
  }, { threshold: .75, rootMargin: `-${headerHeight}px 0px 0px` });
  icons.forEach(icon => observer.observe(icon));
  reduced.addEventListener("change", sync);
  document.addEventListener("visibilitychange", sync);
  return () => {
    stop();
    observer.disconnect();
    reduced.removeEventListener("change", sync);
    document.removeEventListener("visibilitychange", sync);
  };
}

export function PageMotion({ children }: { children: ReactNode }) {
  const root = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const main = root.current?.querySelector("main");
    if (!main) return;
    if (main.classList.contains("pm-home")) {
      // Move the entire invoice stack, preserving the sheets behind it.
      const stopArrivals = observeArrivals(main, ".pm-section h2, .pm-art, .pm-stage, .pm-weekly, .pm-specs li", 0.25);
      const stopGlimmers = observeIconGlimmers(main);
      return () => {
        stopArrivals?.();
        stopGlimmers?.();
      };
    }
    const selectors = main.querySelector(".bp-section") ? guide : pages;
    return observeArrivals(main, selectors.join(", "));
  }, []);

  return <div ref={root} className="endurance-site" id="top">{children}</div>;
}
