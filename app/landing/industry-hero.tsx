"use client";

import { useEffect, useRef, useState } from "react";
import { Stack } from "@astryxdesign/core/Stack";
import { ArrowRight, Pause, Play, Plus } from "lucide-react";
import { asset } from "@/lib/asset";
import { Rigging } from "./harbor";
import { heroArtwork, heroScenes } from "./hero-scenes";

function SceneMotion({ source, playing }: { source: string; playing: boolean }) {
  const video = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    if (!playing) return;
    const clip = video.current!;
    // Keep the photograph visible if playback is blocked or the clip hasn't arrived.
    if (!clip.src) clip.src = asset(source + ".mp4");
    void clip.play().catch(() => {});
    return () => clip.pause();
  }, [playing, source]);

  return (
    <video ref={video} className="scene-motion" aria-hidden="true" muted playsInline loop
      disablePictureInPicture preload="none"
      onPlaying={event => { event.currentTarget.dataset.ready = "true"; }}
      onError={event => { delete event.currentTarget.dataset.ready; }} />
  );
}

export function IndustryHero() {
  const hero = useRef<HTMLElement>(null);
  const [canAnimate, setCanAnimate] = useState(false);
  const [paused, setPaused] = useState(false);
  const [inspecting, setInspecting] = useState(false);
  const [current, setCurrent] = useState(0);
  const [requested, setRequested] = useState(0);
  const [loaded, setLoaded] = useState<number[]>([]);
  const next = (current + 1) % heroScenes.length;
  const playing = canAnimate && !paused && !inspecting;
  const ready = loaded.includes(current);

  useEffect(() => {
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    let inView = false;
    const sync = () => setCanAnimate(inView && !document.hidden && !motion.matches);
    const observer = new IntersectionObserver(([entry]) => {
      inView = entry.isIntersecting;
      sync();
    });
    observer.observe(hero.current!);
    document.addEventListener("visibilitychange", sync);
    motion.addEventListener("change", sync);
    return () => {
      observer.disconnect();
      document.removeEventListener("visibilitychange", sync);
      motion.removeEventListener("change", sync);
    };
  }, []);

  // Wait for the next picture before fading out the current one, even on slow connections.
  useEffect(() => {
    if (!playing || current !== requested || !loaded.includes(next)) return;
    const timer = window.setTimeout(() => {
      setRequested(next);
      setCurrent(next);
    }, 6500);
    return () => clearTimeout(timer);
  }, [playing, current, requested, loaded, next]);

  function select(index: number) {
    setRequested(index);
    if (loaded.includes(index)) setCurrent(index);
  }

  function loadedImage(index: number) {
    setLoaded(previous => previous.includes(index) ? previous : [...previous, index]);
    if (index === requested) setCurrent(index);
  }

  return (
    <section ref={hero} className="hero" aria-labelledby="headline"
      onFocus={event => {
        if (event.target.matches(":focus-visible:not(.port-motion)")) setPaused(true);
      }}>
      <Stack as="header" className="hero-caption wrap" gap={0}>
        <h1 id="headline">brainOS</h1>
        <p className="harbor-intro">
          <strong className="tagline">AI for the way your business runs.</strong>{" "}
          An AI model knows a great deal about the world. It’s never worked a day at your company.
          <Stack as="span" gap={0} paddingBlockStart={2}>
            brainOS learns every function, role, and task and supports your team in getting the work done collaboratively.
          </Stack>
        </p>
        <Stack className="hero-demo" direction="horizontal" vAlign="center">
          <a className="btn" href="/book" data-workflow="Workflow assessment">Book a walkthrough <ArrowRight size={17} strokeWidth={1.6} aria-hidden="true"/></a>
          <a className="inline" href="#brain">Try a demo</a>
        </Stack>
      </Stack>

      {heroScenes.map(({id, name, alt, question, action, app, href}, index) => {
        const active = index === current;
        const source = heroArtwork(id);
        // Load the opening picture first, then stay just one image ahead.
        const showImage = active || loaded.includes(index) || index === requested || (playing && ready && index === next);
        return (
          <figure className="quay" key={id} data-scene={id} inert={!active} aria-hidden={!active} aria-label={name}>
            {showImage && (
              <picture>
                <source media="(max-width: 42.5rem)" srcSet={asset(source + "-compact.webp")} />
                <img src={asset(source + ".webp")} width="1774" height="887" alt={alt}
                  fetchPriority={index === requested ? "high" : "low"} onLoad={() => loadedImage(index)}
                  ref={image => {
                    // The opening image can finish before React attaches the load handler.
                    if (image?.complete && image.naturalWidth && !loaded.includes(index)) loadedImage(index);
                  }} />
              </picture>
            )}
            {id === "port"
              ? <Rigging playing={active && playing && ready} />
              : showImage && <SceneMotion source={source} playing={active && playing && ready} />}
            <a className="load" href={app ? href + "#try-workflow" : href} data-app={app}
              aria-label={`${question} ${action}`} aria-haspopup={app ? "dialog" : undefined}
              onMouseEnter={() => setInspecting(true)} onMouseLeave={() => setInspecting(false)}
              onClick={event => {
                setPaused(true);
                event.currentTarget.focus({ preventScroll: true });
              }}>
              <Stack as="span" className="identify" direction="horizontal" vAlign="center">
                {question}<Plus size={16} strokeWidth={1.5} aria-hidden="true"/>
              </Stack>
              <i className="thread" aria-hidden="true"/>
            </a>
          </figure>
        );
      })}

      <Stack className="scene-picker" role="group" aria-label="Choose an industry"
        direction="horizontal" vAlign="center" gap={2}>
        {heroScenes.map(({id, name}, index) => (
          <button key={id} className="scene-choice" type="button" aria-label={name}
            aria-pressed={current === index} title={name} onClick={() => select(index)}
            onKeyDown={event => {
              if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
              event.preventDefault();
              const offset = event.key === "ArrowRight" ? 1 : -1;
              const choice = (index + offset + heroScenes.length) % heroScenes.length;
              hero.current?.querySelectorAll<HTMLButtonElement>(".scene-choice")[choice].focus();
              select(choice);
            }}>
            <picture>
              <img src={asset(`/assets/home/${id}-thumb.webp`)} width="256" height="128" alt="" />
            </picture>
          </button>
        ))}
        <button type="button" className="port-motion" onClick={() => setPaused(!paused)}
          aria-label={paused ? "Play industry slideshow" : "Pause industry slideshow"}>
          {paused ? <Play size={16} fill="currentColor" aria-hidden="true"/> : <Pause size={16} fill="currentColor" aria-hidden="true"/>}
        </button>
      </Stack>
    </section>
  );
}
