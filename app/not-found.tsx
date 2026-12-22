import { Stack } from "@astryxdesign/core/Stack";
import { Frame } from "./experience/frame";
import { GuideLink } from "./guides/guide-link";

export default function NotFound() {
  return (
    <Frame current="/404">
      <main id="main" className="wrap missing-page">
        <Stack gap={5} hAlign="start">
          <h1>We couldn’t find that page.</h1>
          <p>The link may have changed. Find your industry below or head back to the harbor.</p>
          <Stack direction="horizontal" vAlign="center" gap={5} wrap="wrap">
            <GuideLink className="btn" href="/">Back home</GuideLink>
            <GuideLink className="inline" href="/use-cases">Explore industries</GuideLink>
          </Stack>
        </Stack>
        <svg viewBox="0 0 400 245" aria-hidden="true">
          <g stroke="var(--line)" fill="none">
            <path d="M0 171 230 109 400 159M0 191 230 126 400 174M0 214 230 145 400 196M10 236 230 168 395 226"/>
            {Array.from({length:11},(_,i)=><path d={`M${50+i*27} 143l140 50`} key={i}/>)}
          </g>
          <g stroke="var(--site-accent)" strokeWidth="1.2" strokeLinejoin="round">
            <path d="M64 80 229 41 326 65 160 108Z" fill="var(--site-accent)"/>
            <path d="M160 108 326 65v82l-166 47Z" fill="var(--brand-deep)"/>
            <path d="M64 80 160 108v86l-96-32Z" fill="var(--secondary)"/>
            <path d="M69 87 154 112v75l-85-28ZM111 100v72M79 90v71M99 98v70M124 105v70M145 110v73" fill="none"/>
            {Array.from({length:24},(_,i)=><path d={`M${166+i*6.65} ${111-i*1.74}v76`} key={i}/>)}
          </g>
          <text x="179" y="199" transform="skewY(-15)" fill="var(--brand-paper)" fontSize="46" fontWeight="600">404</text>
        </svg>
      </main>
    </Frame>
  );
}
