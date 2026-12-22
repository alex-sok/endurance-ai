import { commercialMeeting } from "@/app/book/commercial-meetings";
import type { ReactNode } from "react";
import Script from "next/script";
import { Pause, Play } from "lucide-react";
import { asset } from "@/lib/asset";
import { Frame } from "./frame";
import { ProductFilm } from "./product-film";
import { CALENDLY_URL } from "@/lib/conversation-flows";

const products = {
  crm: { href: "/crm", name: "CRM", scene: "customer call" },
  "looking-glass": { href: "/looking-glass", name: "Looking Glass", scene: "pull request review" },
  margins: { href: "/margins", name: "Margins", scene: "commission split" },
  industry: { href: "/brain-os", name: "brainOS", scene: "freight routes" },
};

export function ProductStory({
  product,
  title,
  description,
  actions,
  children,
}: {
  product: keyof typeof products;
  title: [string, string];
  description: string;
  actions: ReactNode;
  children: ReactNode;
}) {
  const { href, name, scene } = products[product];
  return (
    <Frame current={href} focus={product === "margins" ? commercialMeeting("/margins") : undefined}>
      <main className={"product-story story-" + product} id="main">
        <section className="story-hero" aria-labelledby="product-title">
          <div className="story-film">
            <ProductFilm file={product + "-hero"}/>
            <button hidden data-animation={scene} aria-label={"Play " + scene + " animation"}>
              <Play size={15} />
              <Pause size={15} />
            </button>
          </div>
          <h1 id="product-title">
            <span className="story-label">Endurance {name}</span>{" "}
            {title[0]}
            <br />
            {title[1]}
          </h1>
          <p className="story-lede">{description}</p>
          <div className="actions">{actions}</div>
        </section>
        {children}
      </main>
      <Script type="module" src={asset("/assets/product-story.js")} strategy="afterInteractive" />
    </Frame>
  );
}

export function StoryIntro({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div className="story-intro">
      <h2>{title}</h2>
      <div>{children}</div>
    </div>
  );
}

export function StoryClose({ title, children, compare = false, booking = CALENDLY_URL }: {
  title: string;
  children?: ReactNode;
  compare?: boolean;
  booking?: string;
}) {
  return (
    <section className="story-wrap story-close" id="contact">
      <div>
        <h2>{title}</h2>
        {children}
      </div>
      <div className="actions">
        <a className="btn" href={compare ? "/products" : "/demos"}>
          {compare ? "Compare products" : "Explore demos"}
        </a>
        <a className="btn ghost" href={booking}>
          Book a walkthrough
        </a>
      </div>
    </section>
  );
}
