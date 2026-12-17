"use client";

import { useEffect, useRef, type ReactNode } from "react";

// Observe each illustration separately. The three columns stack on a phone,
// so observing a whole section would play the lower cards off screen.
export function ProductPage({ children }: { children: ReactNode }) {
  const root = useRef<HTMLElement>(null);

  useEffect(() => {
    const page = root.current!;
    const reduced = matchMedia("(prefers-reduced-motion: reduce)");
    if (reduced.matches || !("IntersectionObserver" in window)) return;

    // The workspace uses negative z-index sheets behind the invoice.
    // Move their common stage so the sheets stay behind it during the fade.
    const items = Array.from(page.querySelectorAll<HTMLElement>(
      ".pm-section h2, .pm-art, .pm-stage, .pm-specs li",
    ));
    // Restored scroll positions and direct links should never flash backwards.
    const pending = items.filter(item => item.getBoundingClientRect().top >= window.innerHeight);
    const threshold = 0.25;
    const observer = new IntersectionObserver(entries => {
      for (const { target, isIntersecting, intersectionRatio } of entries) {
        if (!isIntersecting || intersectionRatio < threshold) continue;
        observer.unobserve(target);
        target.setAttribute("data-arrival", "shown");
      }
    }, { threshold });

    for (const item of pending) {
      item.dataset.arrival = "waiting";
      observer.observe(item);
    }

    // A click or keyboard focus takes priority over a running entrance.
    function finish(event: Event) {
      const item = event.target instanceof Element && event.target.closest("[data-arrival]");
      if (!item) return;
      observer.unobserve(item);
      item.removeAttribute("data-arrival");
    }

    function clear() {
      observer.disconnect();
      pending.forEach(item => delete item.dataset.arrival);
      page.removeEventListener("focusin", finish);
      page.removeEventListener("pointerdown", finish);
      reduced.removeEventListener("change", clear);
    }

    page.addEventListener("focusin", finish);
    page.addEventListener("pointerdown", finish);
    reduced.addEventListener("change", clear);
    return clear;
  }, []);

  return <main ref={root} id="main" className="pm-home">{children}</main>;
}
