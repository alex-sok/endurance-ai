"use client";

import Image from "next/image";
import { CALENDLY_URL, CONTACT_EMAIL } from "@/lib/conversation-flows";
import { EmailCapture } from "./EmailCapture";

interface Props {
  onOpenChat: () => void;
}

export function LandingClose({ onOpenChat }: Props) {
  return (
    <footer className="lp-close" id="cta" data-section="close">
      <div className="lp-close-photo" aria-hidden="true" />
      <div className="lp-close-inner">
        <Image
          width={811}
          height={117}
          className="lp-close-logo"
          src="/logo-endurance-white.svg"
          alt="Endurance AI Labs"
        />
        <h2 className="lp-h2">The work, then the software.</h2>
        <p className="lp-lede">
          If there is a system worth building, we will say so.
        </p>
        <div className="lp-cta-actions">
          <button type="button" className="lp-btn lp-btn-fill" onClick={onOpenChat}>
            See what we’d build for you
          </button>
        </div>
        <EmailCapture />
        <div className="lp-foot">
          <span>
            © {new Date().getFullYear()}{" "}
            <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>
          </span>
          <span>
            <a href={CALENDLY_URL} target="_blank" rel="noopener noreferrer">
              Book a call
            </a>
            {" · "}
            <a href="/margins">Margins</a>
            {" · "}
            <a href="/brain">Brain</a>
          </span>
        </div>
      </div>
    </footer>
  );
}
