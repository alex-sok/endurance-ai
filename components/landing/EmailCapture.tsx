import { ContactForm } from "@/app/experience/contact-form";

export function EmailCapture() {
  return (
    <>
      {/* Reuse the public shell stylesheet when rendered outside Frame. */}
      {/* eslint-disable-next-line @next/next/no-css-tags */}
      <link rel="stylesheet" href="/assets/contact.css" precedence="endurance" />
      <ContactForm source="advisor" />
    </>
  );
}
