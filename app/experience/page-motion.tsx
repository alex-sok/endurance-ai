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
  const icons = main.querySelectorAll<SVGSVGElement>(".pm-specs li svg");
  if (!icons.length || !("IntersectionObserver" in window)) return;

  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
  const visible = new Set<Element>();
  let hovered: Element | undefined;
  let previous: Element | undefined;
  let glimmer: Animation | undefined;
  let timer: number | undefined;

  function highlight(icon: Element) {
    previous = icon;
    glimmer?.cancel();
    glimmer = icon.querySelector(".pm-glint")?.animate(
      [{ opacity: .9, transform: "scale(1.08)", offset: .35 }],
      { duration: 1100, easing: "ease-in-out" }
    );
  }

  function schedule(delay = 2500 + Math.random() * 1500) {
    timer = window.setTimeout(() => {
      const choices = [...visible].filter(icon => visible.size === 1 || icon !== previous);
      highlight(choices[Math.floor(Math.random() * choices.length)]);
      schedule();
    }, delay);
  }

  function stop() {
    window.clearTimeout(timer);
    timer = undefined;
    hovered = undefined;
    glimmer?.cancel();
  }

  function sync() {
    if (reduced.matches || document.hidden || !visible.size) stop();
    else if (!hovered && timer === undefined) schedule(700);
  }

  // Hover takes over the same highlight so two icons never sparkle together.
  function onHover(event: PointerEvent) {
    if (event.pointerType === "touch" || reduced.matches || document.hidden) return;
    const icon = event.currentTarget as SVGSVGElement;
    if (event.type === "pointerenter") {
      stop();
      hovered = icon;
      highlight(icon);
    } else if (hovered === icon) {
      hovered = undefined;
      if (visible.size) schedule();
    }
  }

  const headerHeight = document.querySelector(".masthead")?.clientHeight ?? 0;
  const observer = new IntersectionObserver(entries => {
    for (const { target, intersectionRatio } of entries) {
      if (intersectionRatio >= .75) visible.add(target);
      else visible.delete(target);
    }
    sync();
  }, { threshold: .75, rootMargin: `-${headerHeight}px 0px 0px` });
  const events = ["pointerenter", "pointerleave", "pointercancel"] as const;
  icons.forEach(icon => {
    observer.observe(icon);
    for (const name of events) icon.addEventListener(name, onHover);
  });
  reduced.addEventListener("change", sync);
  document.addEventListener("visibilitychange", sync);
  return () => {
    stop();
    observer.disconnect();
    icons.forEach(icon => {
      for (const name of events) icon.removeEventListener(name, onHover);
    });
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
