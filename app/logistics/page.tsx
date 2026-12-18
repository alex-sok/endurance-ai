import { LenisProvider } from "./lib/lenis-provider";
import { ProgressIndicator } from "./components/ProgressIndicator";
import { Preloader } from "./components/Preloader";
import { V2Nav } from "./components/V2Nav";
import { cookies, headers } from "next/headers";
import { redirect } from "next/navigation";
import { allowed, gateCookie } from "@/lib/gates";
import { Hero } from "./sections/Hero";
import { Problem } from "./sections/Problem";
import { Shift } from "./sections/Shift";
import { Product } from "./sections/Product";
import { Traction } from "./sections/Traction";
import { Market } from "./sections/Market";
import { Moat } from "./sections/Moat";
import { Team } from "./sections/Team";
import { Roadmap } from "./sections/Roadmap";
import { Ask } from "./sections/Ask";
import { Edge } from "./sections/Edge";
import { Close } from "./sections/Close";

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
 * /logistics — the investor page.
 *
 * Twelve sections, in narrative order. Each is a self-contained beat
 * with its own copy + data. Phase 1 is fully static; Phase 3+ adds
 * GSAP scroll choreography on top of these same components.
 *
 * If you add a section: update sitemap.ts so it's indexed, and add an
 * analytics scroll-depth marker once PostHog/Plausible is wired.
 */
export default async function LogisticsPage() {
  if (!await allowed("logistics",(await cookies()).get(gateCookie("logistics"))?.value)) redirect("/logistics/access");
  const nonce = (await headers()).get('x-page-nonce') ?? undefined;
  return (
    <main>
      <Preloader />
      <script nonce={nonce} dangerouslySetInnerHTML={{ __html: INTRO_SNIPPET }} />
      <LenisProvider />
      <ProgressIndicator />
      <V2Nav />
      <Hero />
      <hr className="logi-rule" />
      <Problem />
      <hr className="logi-rule" />
      <Shift />
      <hr className="logi-rule" />
      <Product />
      <hr className="logi-rule" />
      <Traction />
      <hr className="logi-rule" />
      <Market />
      <hr className="logi-rule" />
      <Moat />
      <hr className="logi-rule" />
      <Team />
      <hr className="logi-rule" />
      <Roadmap />
      <hr className="logi-rule" />
      <Ask />
      <hr className="logi-rule" />
      <Edge />
      <hr className="logi-rule" />
      <Close />
    </main>
  );
}
