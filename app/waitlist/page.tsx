import { Frame } from "../experience/frame";
import type { Metadata } from "next";
import { WaitlistForm } from "./WaitlistForm";


export const metadata: Metadata = {
  title: "Multiplayer Developer Tool Early Access | Endurance AI Labs",
  alternates: { canonical: "/waitlist" },
  description:
    "Join the early-access waitlist for the Multiplayer Developer Tool, a shared environment where operators and engineers build software together.",
};

export default function WaitlistPage() {
  return (
    <Frame current="/waitlist">
      <main id="main" className="wrap guide-intro early-access">
        <div className="lp-hero-copy wl-copy">
          <p className="eyebrow">Multiplayer Developer Tool · Early access</p>
          <h1 className="wl-h1">
            Get on the list. <em>Build together.</em>
          </h1>
          <p className="lead">
            Bring operators and engineers into the same development environment,
            with the models and tools they use to build. We open early access
            in small groups so we can learn from the teams using it.
          </p>
          <WaitlistForm />
        </div>
        <div className="model core" aria-hidden="true"/>
      </main>
    </Frame>
  );
}
