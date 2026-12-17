import { CONTACT_EMAIL } from "@/lib/conversation-flows";
import { SITE_NAME, SITE_URL } from "@/lib/seo";

export const companyLinkedIn = "https://www.linkedin.com/company/endurance-ai-labs";
export const alexLinkedIn = "https://www.linkedin.com/in/alexsok";

export const organization = {
  "@type": "Organization",
  "@id": SITE_URL + "/#organization",
  name: SITE_NAME,
  alternateName: "Endurance",
  url: SITE_URL + "/",
  logo: SITE_URL + "/favicon/icon-512.png",
  description: "Endurance AI Labs builds Brain OS to connect company knowledge with the systems operations teams use every day.",
  foundingDate: "2025",
  founder: [
    { "@type": "Person", name: "Alex Sok", jobTitle: "Co-founder & CEO", sameAs: alexLinkedIn },
    { "@type": "Person", name: "Ramzy Azar", jobTitle: "Co-founder & COO" },
  ],
  email: CONTACT_EMAIL,
  address: {
    "@type": "PostalAddress",
    addressLocality: "San Francisco",
    addressRegion: "CA",
    addressCountry: "US",
  },
  sameAs: [companyLinkedIn],
};

export function StructuredData({ graph }: { graph: object[] }) {
  const json = JSON.stringify({ "@context": "https://schema.org", "@graph": graph });
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: json.replace(/</g, "\\u003c") }} />;
}
