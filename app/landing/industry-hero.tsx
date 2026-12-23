"use client";

import { useEffect, useReducer, useRef, useState } from "react";
import { Stack } from "@astryxdesign/core/Stack";
import { ArrowRight, Pause, Play, Plus } from "lucide-react";
import { GuideLink } from "@/app/guides/guide-link";
import { asset } from "@/lib/asset";
import { Rigging } from "./harbor";
import { heroArtwork, heroScenes, initialShowcase, updateShowcase, type HeroScene } from "./hero-scenes";
import { FieldTest } from "./field-test";
import { WorkflowExamples } from "./workflow-examples";
import { IndustryReview } from "./industry-review";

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

export function IndustryShowcase({ generalMeeting, meetings }: { generalMeeting: string; meetings: string[] }) {
  const hero = useRef<HTMLElement>(null);
  const [canAnimate, setCanAnimate] = useState(false);
  const [paused, setPaused] = useState(false);
  const [inspecting, setInspecting] = useState(false);
  const [pinned, setPinned] = useState(false);
  const [canRotate, setCanRotate] = useState(false);
  // Update the example immediately, even when the selected photo is still loading.
  const [{ selected, displayed, loaded, step, sample, meetingIndex }, dispatch] = useReducer(updateShowcase, initialShowcase);
  const scene = heroScenes[selected];
  const next = (selected + 1) % heroScenes.length;
  const playing = canAnimate && !paused && !inspecting;
  const ready = loaded.includes(displayed);

  useEffect(() => {
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    let inView = false;
    const sync = () => setCanAnimate(inView && !document.hidden && !motion.matches);
    const observer = new IntersectionObserver(([entry]) => {
      inView = entry.isIntersecting;
      // Let the scene keep moving, but don't change the example as it comes into view.
      setCanRotate(entry.intersectionRatio >= 0.7);
      sync();
    }, { threshold: [0, 0.7] });
    observer.observe(hero.current!);
    document.addEventListener("visibilitychange", sync);
    motion.addEventListener("change", sync);
    return () => {
      observer.disconnect();
      document.removeEventListener("visibilitychange", sync);
      motion.removeEventListener("change", sync);
    };
  }, []);

  useEffect(() => {
    // Both legacy anchors promise the same load and $200 receipt.
    const freightTarget = () => {
      const { hash } = window.location;
      return hash === "#how-it-works" || hash === "#product" ? hash.slice(1) : null;
    };
    const openFreight = () => {
      if (!freightTarget()) return;
      setPaused(true);
      dispatch({ show: "port" });
    };
    openFreight();
    // A direct visit may have scrolled to the shorter server-rendered example.
    const target = freightTarget();
    const frame = target && requestAnimationFrame(() => {
      document.getElementById(target)?.scrollIntoView({ block: "start", behavior: "instant" });
    });
    window.addEventListener("hashchange", openFreight);
    return () => {
      if (frame) cancelAnimationFrame(frame);
      window.removeEventListener("hashchange", openFreight);
    };
  }, []);

  // Wait for the next picture before fading out the current one, even on slow connections.
  useEffect(() => {
    if (!playing || pinned || !canRotate || displayed !== selected || !loaded.includes(next)) return;
    const timer = window.setTimeout(() => {
      dispatch({ show: heroScenes[next].id });
    }, 6500);
    return () => clearTimeout(timer);
  }, [playing, pinned, canRotate, displayed, selected, loaded, next]);

  function select(id: HeroScene["id"]) {
    setPinned(true);
    dispatch({ select: id });
  }

  const heroPanel = (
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
            brainOS learns what each of you does and helps you do it together.
          </Stack>
        </p>
        <Stack className="hero-demo" direction="horizontal" vAlign="center">
          <a className="btn" href={meetingIndex === null ? generalMeeting : meetings[meetingIndex]}>Book a walkthrough <ArrowRight size={17} strokeWidth={1.6} aria-hidden="true"/></a>
          <a className="inline" href="#brain" onClick={() => setPinned(true)}>Try a demo</a>
        </Stack>
      </Stack>

      {heroScenes.map(({id, name, alt, question, action, app, href}, index) => {
        const active = index === displayed;
        const source = heroArtwork(id);
        // Load the opening picture first, then stay just one image ahead.
        const showImage = active || loaded.includes(index) || index === selected || (playing && !pinned && ready && index === next);
        return (
          <figure className="quay" key={id} data-scene={id} inert={!active} aria-hidden={!active} aria-label={name}>
            {showImage && (
              <picture>
                <source media="(max-width: 42.5rem)" srcSet={asset(source + "-compact.webp")} />
                <img src={asset(source + ".webp")} width="1774" height="887" alt={alt}
                  fetchPriority={index === selected ? "high" : "low"} onLoad={() => dispatch({ loaded: index })}
                  ref={image => {
                    // The opening image can finish before React attaches the load handler.
                    if (image?.complete && image.naturalWidth && !loaded.includes(index)) dispatch({ loaded: index });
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
                if (!app) select(id);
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
            aria-pressed={selected === index} title={name} onClick={() => select(id)}
            onKeyDown={event => {
              if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
              event.preventDefault();
              const offset = event.key === "ArrowRight" ? 1 : -1;
              const choice = (index + offset + heroScenes.length) % heroScenes.length;
              hero.current?.querySelectorAll<HTMLButtonElement>(".scene-choice")[choice].focus();
              select(heroScenes[choice].id);
            }}>
            <picture>
              <img src={asset(`/assets/home/${id}-thumb.webp`)} width="256" height="128" alt="" />
            </picture>
          </button>
        ))}
        <button type="button" className="port-motion" onClick={() => {
          if (paused) setPinned(false);
          setPaused(!paused);
        }}
          aria-label={paused ? "Play industry slideshow" : "Pause industry slideshow"}>
          {paused ? <Play size={16} fill="currentColor" aria-hidden="true"/> : <Pause size={16} fill="currentColor" aria-hidden="true"/>}
        </button>
      </Stack>
    </section>
  );

  return (
    <>
      {heroPanel}
      <section className="pm-demos" id="demos" aria-labelledby="demos-title" onFocus={() => setPinned(true)}>
        <Stack as="header" className="pm-width" gap={0} paddingBlockStart={10}>
          <h2 id="demos-title">Two people working on the same job can give you different answers. Sometimes both are right.</h2>
          <p className="pm-intro">brainOS learns what each person knows, which records they rely on and how their work fits together.</p>
        </Stack>
        <Stack className="pm-width pm-picker" direction="horizontal" vAlign="center" hAlign="between" gap={4}
          role="group" aria-labelledby="picker-title">
          <strong id="picker-title">Try brainOS in your industry</strong>
          {heroScenes.map(({ id, name }, index) => (
            <button type="button" key={id} aria-pressed={index === selected}
              aria-controls="brain product workflow-examples" onClick={() => select(id)}>
              {name}
            </button>
          ))}
          <GuideLink href="/use-cases" aria-label="Explore all industries">Explore all<ArrowRight aria-hidden="true"/></GuideLink>
        </Stack>
      </section>
      <IndustryReview scene={scene} step={step}
        onStep={step => dispatch({ step })} onInteract={() => setPinned(true)}/>
      <WorkflowExamples choice={sample} onSelect={id => {
        setPinned(true);
        dispatch({ sample: id });
      }}/>
      <FieldTest/>
    </>
  );
}
