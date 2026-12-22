"use client";

import { Pause, Play, Plus } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import type { drawCity } from "./city-figure";
import type { TopicPath } from "@/lib/industry-pages";
import styles from "./city-at-work.module.css";

// Each link doubles as a route to the example while the App Store is loading.
const locations = [
  {
    name: "Energy", style: styles.solar, app: "inspection",
    task: "Check an inspection file for missing photos",
    href: "/use-cases/energy/workflows/inspection-closeout",
  },
  {
    name: "Real estate", style: styles.tower, app: "re-diligence",
    task: "Find missing documents in a property deal",
    href: "/use-cases/real-estate/workflows/property-diligence",
  },
  {
    name: "Construction", style: styles.crane, app: "cn-addenda",
    task: "Check a bid against the latest addendum",
    href: "/use-cases/construction/workflows/bid-addenda",
  },
  {
    name: "Architecture", style: styles.studio, app: "drawing-review",
    task: "Spot a conflict between plans and specifications",
    href: "/use-cases/architecture-firms/workflows/drawing-revision-review",
  },
  {
    name: "Dealerships", style: styles.showroom, app: "ad-parts",
    task: "See who needs a service appointment after parts arrive",
    href: "/use-cases/auto-dealerships/workflows/special-parts-arrivals",
  },
  {
    name: "Manufacturing", style: styles.factory, app: "shortages",
    task: "Check parts availability for a production run",
    href: "/use-cases/manufacturing/workflows/production-shortages",
  },
] satisfies { name: string; style: string; app: string; task: string; href: TopicPath }[];

export function CityAtWork() {
  const stage = useRef<HTMLDivElement>(null);
  const drawing = useRef<ReturnType<typeof drawCity> | null>(null);
  const [paused, setPaused] = useState(false);
  const stopped = useRef(false);

  function toggleMotion() {
    stopped.current = !paused;
    drawing.current?.setPaused(!paused);
    setPaused(!paused);
  }

  useEffect(() => {
    const element = stage.current;
    const svg = element?.querySelector("svg");
    if (!element || !svg) return;

    let disposed = false;
    void import("./city-figure").then(({ drawCity }) => {
      if (disposed) return;
      drawing.current = drawCity(element, svg);
      if (stopped.current) drawing.current.setPaused(true);
    });
    return () => {
      disposed = true;
      drawing.current?.destroy();
      drawing.current = null;
    };
  }, []);

  return (
    <section className={styles.city} id="city" aria-labelledby="city-title">
      <header className={styles.heading}>
        <h2 id="city-title">A city at work</h2>
        <p>Pick a location to try a task on the factory floor, at a construction site or in an architect’s studio.</p>
      </header>
      {/* Scope the figure around its controls. Hairline's default flat palette
          targets direct SVG children, while this scene lights each face. */}
      <figure className={styles.scene} data-hairline="city">
        <div ref={stage} className={styles.skyline} aria-hidden="true">
          <svg viewBox="0 0 400 320" />
        </div>
        <ul className={styles.locations}>
          {locations.map(({ name, style, app, task, href }) =>
            <li key={app} className={style}>
              <a className={styles.place} data-app={app} href={`${href}#try-workflow`}
                onPointerEnter={() => drawing.current?.select(app)}
                onPointerLeave={() => drawing.current?.select(null)}
                onFocus={() => drawing.current?.select(app)}
                onBlur={() => drawing.current?.select(null)}
                onClick={(event) => event.currentTarget.focus({ preventScroll: true })}
                aria-haspopup="dialog" aria-label={`${name}. ${task}`}>
                {name}<Plus size={14} strokeWidth={1.5} aria-hidden="true"/>
                <span className={styles.pointer} aria-hidden="true"/>
              </a>
            </li>
          )}
        </ul>
        <button type="button" className={styles.motion} onClick={toggleMotion}
          aria-label={paused ? "Play city animation" : "Pause city animation"}>
          {paused ? <Play size={16} fill="currentColor" aria-hidden="true"/> : <Pause size={16} fill="currentColor" aria-hidden="true"/>}
        </button>
      </figure>
    </section>
  );
}
