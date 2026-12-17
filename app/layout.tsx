import type { Metadata, Viewport } from "next";
import { Archivo, IBM_Plex_Mono, IBM_Plex_Sans } from "next/font/google";
import { ApolloTracker } from "@/components/ApolloTracker";
import { SITE_NAME, SITE_URL } from "@/lib/seo";
import "./globals.css";

// The pairing: one American grotesque on claims and figures, one humanist
// grotesque on body and nav. No serif, and no italic anywhere.

// IBM Plex Sans — the grotesque, body and nav
const plexSans = IBM_Plex_Sans({
  subsets: ["latin"],
  variable: "--font-plex-sans",
  weight: ["400", "700"],
});

// IBM Plex Mono — the grotesque's mono, kickers and labels
const plexMono = IBM_Plex_Mono({
  subsets: ["latin"],
  variable: "--font-plex-mono",
  weight: ["400", "700"],
});

// Archivo: an American grotesque drawn for print and signage. It carries the
// claim and every figure. The serif is gone: a literary serif over a mono
// eyebrow is what every lab site converged on, and this is a freight ledger.
const archivo = Archivo({
  subsets: ["latin"],
  variable: "--font-display",
  weight: ["400", "500", "600", "700", "800"],
  display: "swap",
});

// A canonical URL belongs to the individual page. Inheriting the homepage
// here used to collapse other routes and even error pages onto the root.
export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: SITE_NAME,
  manifest: "/site.webmanifest",
};

export const viewport: Viewport = {
  themeColor: "#fcfbff",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${plexSans.variable} ${plexMono.variable} ${archivo.variable} h-full`}>
      <head>
        <link rel="mask-icon" href="/safari-pinned-tab.svg" color="#e85925" />
      </head>
      <body className="h-full antialiased">
        <ApolloTracker />
        {children}
      </body>
    </html>
  );
}
