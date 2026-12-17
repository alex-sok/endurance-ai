"use client";

import { ContactForm } from "@/app/experience/contact-form";

export function LeadCaptureCard({
  messages,
  onSkip,
}: {
  messages: { role: string; content: string }[];
  onSkip: () => void;
}) {
  return (
    <>
      {/* Reuse the public shell stylesheet when rendered outside Frame. */}
      {/* eslint-disable-next-line @next/next/no-css-tags */}
      <link rel="stylesheet" href="/assets/contact.css" precedence="endurance" />
      <ContactForm source="advisor" messages={messages} onClose={onSkip} />
    </>
  );
}
