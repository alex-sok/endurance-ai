'use client';

/* eslint-disable @next/next/no-img-element */
import { useEffect, useRef, useState } from 'react';

const cityRendering = '/modern-city-industry-concept.jpg';

export function HeroFilm() {
  const filmRef = useRef<HTMLVideoElement>(null);
  const twilightRef = useRef<HTMLImageElement>(null);
  const [showFinalFrame, setShowFinalFrame] = useState(false);
  const [twilightReady, setTwilightReady] = useState(false);

  useEffect(() => {
    // A cached image may have fired its load event before hydration.
    void twilightRef.current?.decode().then(() => setTwilightReady(true)).catch(() => {
      // Keep the daylight city visible if the twilight image fails.
    });
  }, []);

  useEffect(() => {
    const film = filmRef.current;
    // Stop watching for playback events once the city has been built.
    if (!film || showFinalFrame) return;

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
    let visible = true;
    let starting = false;
    let disposed = false;
    film.muted = true;
    film.defaultMuted = true;

    const syncPlayback = () => {
      if (disposed) return;
      if (!visible || document.hidden || reducedMotion.matches) {
        film.pause();
        return;
      }
      if (film.ended || film.error) {
        setShowFinalFrame(true);
        return;
      }
      if (starting || !film.paused) return;
      starting = true;
      void film.play().catch((error: DOMException) => {
        if (!disposed && error.name === 'NotAllowedError') setShowFinalFrame(true);
      }).finally(() => { starting = false; });
    };
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      syncPlayback();
    });

    observer.observe(film);
    film.addEventListener('loadedmetadata', syncPlayback);
    film.addEventListener('canplay', syncPlayback);
    document.addEventListener('visibilitychange', syncPlayback);
    window.addEventListener('pageshow', syncPlayback);
    window.addEventListener('focus', syncPlayback);
    window.addEventListener('pointerdown', syncPlayback, { passive: true });
    reducedMotion.addEventListener('change', syncPlayback);
    syncPlayback();

    return () => {
      disposed = true;
      observer.disconnect();
      film.pause();
      film.removeEventListener('loadedmetadata', syncPlayback);
      film.removeEventListener('canplay', syncPlayback);
      document.removeEventListener('visibilitychange', syncPlayback);
      window.removeEventListener('pageshow', syncPlayback);
      window.removeEventListener('focus', syncPlayback);
      window.removeEventListener('pointerdown', syncPlayback);
      reducedMotion.removeEventListener('change', syncPlayback);
    };
  }, [showFinalFrame]);

  return <div className="hero-film">
    <img className="hero-still" src={cityRendering} alt="A modern desert city with a golf course behind the solar fields, an architecture studio by the lake, and an auto dealership along the rail line." width="1659" height="948" fetchPriority="high" />
    <video
      ref={filmRef}
      src="/desert-to-city.mp4"
      muted playsInline preload="metadata"
      poster={cityRendering}
      data-finished={showFinalFrame || undefined}
      aria-hidden={showFinalFrame || undefined}
      aria-label="A city rises in the desert and lights up at dusk."
      onEnded={() => setShowFinalFrame(true)}
      onError={() => setShowFinalFrame(true)}
    />
    <img
      ref={twilightRef}
      className="hero-twilight"
      src="/modern-city-twilight.webp"
      alt=""
      width="1659" height="948"
      fetchPriority="low"
      data-visible={(showFinalFrame && twilightReady) || undefined}
    />
  </div>;
}
