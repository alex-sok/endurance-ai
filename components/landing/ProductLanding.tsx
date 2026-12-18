"use client";

import Image from "next/image";
import { useCallback, useEffect, useState } from "react";
import { ChatOverlay } from "./ChatOverlay";
import { LandingClose } from "./LandingClose";
import { LandingNav } from "./LandingNav";
import { useSiteAnalytics } from "@/hooks/useSiteAnalytics";
import type { ProductContent } from "./product-content";

export function ProductLanding(product: ProductContent) {
  const [chatOpen, setChatOpen] = useState(false);
  const { onSectionEnter, onChatOpen, onCtaClick, getSessionId } = useSiteAnalytics();

  const openChat = () => {
    setChatOpen(true);
    onChatOpen();
  };

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            const slug = entry.target.getAttribute("data-section");
            if (slug) onSectionEnter(slug);
          }
        }
      },
      { threshold: 0.4 }
    );

    document.querySelectorAll<HTMLElement>("[data-section]").forEach((el) => {
      observer.observe(el);
    });

    return () => observer.disconnect();
  }, [onSectionEnter]);

  const scrollToId = useCallback((id: string) => {
    document.getElementById(id)?.scrollIntoView({ behavior: "smooth" });
  }, []);

  return (
    <div className="theme-paper relative min-h-svh">
      <div className="lp-canvas" aria-hidden="true" />
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-[100] focus:px-4 focus:py-2 focus:bg-[var(--lp-ink)] focus:text-[var(--lp-paper)] focus:text-sm"
      >
        Skip to content
      </a>

      <LandingNav onOpenChat={openChat} onNavigate={scrollToId} onCtaClick={onCtaClick} />

      <main id="main-content">
        <header className="lp-hero" id="top" data-section="hero">
          <div className="lp-hero-copy">
            <p className="lp-kicker">{product.kicker}</p>
            <h1>
              {product.title}
              <em>{product.italic}</em>
            </h1>
            <p className="lp-hero-lede">{product.lede}</p>
            <div className="lp-hero-actions">
              <button type="button" className="lp-btn lp-btn-fill" onClick={openChat}>
                See what we’d build for you
              </button>
              <a
                className="lp-btn lp-btn-line"
                href={product.lineHref}
                target={product.lineHref.startsWith("http") ? "_blank" : undefined}
                rel={product.lineHref.startsWith("http") ? "noopener noreferrer" : undefined}
                onClick={() => onCtaClick?.(product.lineLabel)}
              >
                {product.lineLabel}
              </a>
            </div>
          </div>
        </header>

        <figure className="lp-object" data-section="product" aria-label={product.frameAlt}>
          <div className="lp-feature-frame">
            <Image src={product.frameSrc} alt={product.frameAlt} width={1440} height={900}
              sizes="(max-width: 1280px) 94vw, 1200px" style={{ height: "auto" }} />
          </div>
        </figure>

        <section className="lp-sheet" data-section="how" aria-label="How it runs">
          <ol className="lp-team">
            {product.steps.map((step) => (
              <li key={step.n} className="lp-team-row is-index">
                <p className="lp-num">{step.n}</p>
                <h3>{step.title}</h3>
                <p className="lp-bio">{step.body}</p>
              </li>
            ))}
          </ol>
        </section>

        <section className="lp-sheet" data-section="proof" aria-label="In the field">
          <p className="lp-lede">{product.proofLede}</p>
          <h2 className="lp-h2">{product.proofTitle}</h2>
          <p className="lp-lede">{product.proofNote}</p>
          {product.note ? (
            <p className="lp-note">
              {product.note.text}{" "}
              <a className="lp-link" href={product.note.href}>
                {product.note.link}
              </a>
            </p>
          ) : null}
        </section>

        <LandingClose onOpenChat={openChat} />
      </main>

      <ChatOverlay
        open={chatOpen}
        onClose={() => setChatOpen(false)}
        getSessionId={getSessionId}
      />
    </div>
  );
}
