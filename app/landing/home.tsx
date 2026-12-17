/* eslint-disable @next/next/no-img-element */
import { Frame } from "@/app/experience/frame";
import { GraceChat } from "../artfield/grace-chat";
import { Harbor } from "./harbor";
import { LoadReview } from "./load-review";
import { Enterprise, LastMile } from "./product-modules";
import { ProductPage } from "./product-motion";

export default function Home() {
  return (
    <Frame current="/">
      <ProductPage>
        <Harbor/>
        <LoadReview/>
        <LastMile/>
        <Enterprise/>
        <aside className="pm-study" aria-label="Customer story">
          <div className="pm-width">
            <h3>Inside a freight brokerage</h3>
            <p>In a single week, 35 people at one logistics company asked Brain OS questions about their work.</p>
            <a className="inline" href="/brain-os/use-cases">Read the case study</a>
          </div>
        </aside>
        <section id="belief" className="mission wrap" aria-labelledby="mission-title">
          <div className="story">
            <h2 id="mission-title">Give people time back.</h2>
            <p className="lead">An hour spent chasing a receipt is an hour of someone’s life. We sit with the people doing the work to find those lost hours.</p>
            <div className="actions">
              <button className="quiet film-trigger" data-film=""><svg aria-hidden="true" width="12" height="12" viewBox="0 0 20 20" fill="currentColor"><path d="M5 3.6c0-1 .9-1.5 1.8-1l10.1 6.3c.8.5.8 1.7 0 2.2L6.8 17.4c-.9.5-1.8 0-1.8-1Z"/></svg>Watch film</button>
              <a className="inline" href="/about">Meet Endurance</a>
            </div>
          </div>
        </section>
        <section className="wrap contact" id="contact" aria-labelledby="contact-title">
          <h2 id="contact-title">Try Brain OS with your team.</h2>
          <div className="actions">
            <button className="btn" data-signup="">Get early access</button>
            <a className="btn ghost" href="https://calendar.notion.so/meet/alexsok/endurance-intro" target="_blank" rel="noreferrer">Book a meeting</a>
            <GraceChat/>
          </div>
        </section>
      </ProductPage>
      <dialog id="film" aria-label="The Endurance film">
        <button aria-label="Close film" data-dismiss="" className="close"><span data-icon="close"></span></button>
        <video controls playsInline preload="none" aria-label="A desert becomes a working city with homes, factories and solar fields." src="/desert-to-city.mp4"></video>
        <img className="film-night" src="/assets/twilight.webp" loading="lazy" width="1659" height="948" alt="The city lights come on at dusk."/>
        <button type="button" className="btn replay-film">Replay film</button>
      </dialog>
    </Frame>
  );
}
