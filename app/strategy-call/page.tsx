import type { Metadata } from "next";
import Link from "next/link";
import { StrategyCallForm } from "./StrategyCallForm";
import "./strategy-call.css";

export const metadata: Metadata = {
  title: "Strategy Call",
  description: "Request a free 30-minute Strategy Call.",
  robots: { index: false, follow: false },
};

export default function StrategyCallPage() {
  return (
    <main className="sc">
      <Link className="sc-back" href="/">endurance</Link>
      <p className="sc-kicker">Strategy Call</p>
      <h1>Tell us about the work.</h1>
      <p className="sc-lede">
        A free 30-minute call. Tell us where the work gets stuck, and we will follow up.
      </p>
      <StrategyCallForm />
    </main>
  );
}
