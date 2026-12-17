import type { Metadata } from "next";
import { headers } from "next/headers";
import { Inter, JetBrains_Mono } from "next/font/google";
import { LenisProvider } from "./lib/lenis-provider";
import { ProgressIndicator } from "./components/ProgressIndicator";
import { Preloader } from "./components/Preloader";
import { V2Nav } from "./components/V2Nav";
import "./logistics.css";
import "./sections.css";
import "./styles/v2/index.css";

/**
 * Runs during HTML parse, before paint and before hydration: stamps
 * data-run on the preloader overlay (the element right above this
 * script) only for first-visit + motion-OK sessions. The overlay is
 * display:none without the attribute, so repeat visitors never see a
 * flash. The attribute lives on the preloader's own div (which sets
 * suppressHydrationWarning) — NOT on <html>, which React owns and
 * would flag as a hydration mismatch. See components/Preloader.tsx.
 */
const INTRO_SNIPPET = `try{var p=document.querySelector(".v2-preloader");if(p&&!sessionStorage.getItem("logi-intro-seen")&&!matchMedia("(prefers-reduced-motion: reduce)").matches){p.setAttribute("data-run","");sessionStorage.setItem("logi-intro-seen","1")}}catch(e){}`;

/**
 * /logistics nested layout.
 *
 * - Wraps the route in `.logistics-theme` so all tokens (dark bg,
 *   amber accent, display/mono fonts) are scoped. The marketing site
 *   above this layout is untouched.
 * - Mounts Lenis once for smooth scroll; honors prefers-reduced-motion.
 * - Mounts the thin amber progress rail at the right edge.
 *
 * TODO(alex): when Neue Haas Grotesk Display + Berkeley Mono are
 * licensed, replace the next/font calls below with localFont() pointing
 * at the .woff2 files in /public/fonts/. Both variables (--font-logi-display
 * and --font-logi-mono) stay the same name, so logistics.css needs no edit.
 */

// Open-source stand-ins for Neue Haas Grotesk Display + Berkeley Mono.
const interDisplay = Inter({
  subsets: ["latin"],
  variable: "--font-logi-display",
  weight: ["400", "500", "600", "700"],
  display: "swap",
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-logi-mono",
  weight: ["400", "500"],
  display: "swap",
});

const PAGE_URL = "https://endurancelabs.ai/logistics";
const TITLE = "Endurance Logistics — the first AI-native freight network";
const DESCRIPTION =
  "Endurance Logistics is the first end-to-end AI-native freight network. Investor brief: the problem, the product, the traction, the ask.";

export const metadata: Metadata = {
  robots: { index: false, follow: false },
  title: TITLE,
  description: DESCRIPTION,
  alternates: { canonical: PAGE_URL },
  openGraph: {
    title: TITLE,
    description: DESCRIPTION,
    url: PAGE_URL,
    siteName: "Endurance AI Labs",
    type: "website",
    locale: "en_US",
    // TODO(alex): publish a static og-logistics.png (1200×630) showing
    // the hero headlight cones + headline. For now we fall back to the
    // main /og-image.png so social previews never break.
    images: [
      {
        url: "/og-image.png",
        width: 1200,
        height: 630,
        alt: "Endurance Logistics",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: TITLE,
    description: DESCRIPTION,
    images: ["/og-image.png"],
  },
};

export default async function LogisticsLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const nonce = (await headers()).get('x-page-nonce') ?? undefined;
  return (
    <div
      className={`logistics-theme ${interDisplay.variable} ${jetbrainsMono.variable}`}
    >
      {/* Product tokens stay off the marketing CSS bundle. */}
      {/* eslint-disable-next-line @next/next/no-css-tags */}
      <link rel="stylesheet" href="/product-tokens.css" />
      <Preloader />
      <script nonce={nonce} dangerouslySetInnerHTML={{ __html: INTRO_SNIPPET }} />
      <LenisProvider />
      <ProgressIndicator />
      <V2Nav />
      {children}
    </div>
  );
}
