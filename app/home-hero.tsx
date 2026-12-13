"use client";

import { useEffect, useRef, useState } from "react";

const clamp = (n: number) => Math.min(Math.max(n, 0), 1);
const between = (v: number, a: number, b: number) => clamp((v - a) / (b - a));
const mix = (a: number, b: number, n: number) => a + (b - a) * n;

export function HomeHero() {
  const stage = useRef<HTMLElement>(null);
  const film = useRef<HTMLVideoElement>(null);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    let frame = 0;
    const update = () => {
      const el = stage.current;
      if (!el) return;
      const r = el.getBoundingClientRect();
      const viewport = el.firstElementChild?.clientHeight ?? window.innerHeight;
      const s = Math.max(0, -r.top) / viewport;
      const small = window.innerWidth < 680;
      const points = small ? [0.15, 0.45, 1.19, 1.54] : [0.35, 0.83, 1.74, 2.21];
      const scale = s < 0.52
        ? mix(points[0], points[1], between(s, 0, 0.52))
        : s < 1.14 ? mix(points[1], points[2], between(s, 0.52, 1.14))
        : mix(points[2], points[3], between(s, 1.14, 1.48));
      const title = between(s, 1.18, 1.62);
      const cue = 1 - between(s, 0.16, 0.49);
      el.style.setProperty("--aperture", scale * (small ? Math.max(window.innerWidth, viewport) : Math.max(window.innerWidth * .82, Math.min(window.innerWidth, viewport * 1.44))) + "px");
      el.style.setProperty("--title-progress", String(title));
      el.style.setProperty("--shade", String(between(s, 1.18, 2.20) * 0.44));
      el.style.setProperty("--cue", String(cue));
      el.style.setProperty("--scene-drift", (1.06 - Math.min(s * 0.035, 0.06)).toFixed(3));
    };
    const schedule = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(update);
    };
    const onMotionChange = () => {
      if (reduced.matches) {
        film.current?.pause();
        setPaused(true);
      } else {
        void film.current?.play().catch(() => setPaused(true));
      }
      schedule();
    };
    onMotionChange();
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    reduced.addEventListener("change", onMotionChange);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
      reduced.removeEventListener("change", onMotionChange);
    };
  }, []);

  async function togglePlayback() {
    if (!film.current) return;
    if (film.current.paused) {
      try { await film.current.play(); setPaused(false); } catch { setPaused(true); }
    } else {
      film.current.pause();
      setPaused(true);
    }
  }

  return (
    <section ref={stage} className="art-hero" aria-labelledby="hero-heading">
      <div className="art-hero-pin">
        <div className="art-aperture" aria-hidden="true">
          <video ref={film} muted loop playsInline preload="metadata"
            poster="/art/hero-poster.webp" onPlay={() => setPaused(false)} onPause={() => setPaused(true)}>
            <source src="/art/hero.mp4" type="video/mp4" />
          </video>
          <div className="art-film-shade" />
        </div>
        <h1 id="hero-heading" className="art-hero-heading"><span><b>Explore</b></span><span><b>Art &amp; Culture</b></span></h1>
        <a className="art-scroll-cue" href="#welcome" aria-label="Scroll to the ArtSpace introduction">↓</a>
        <span className="art-cue-label" aria-hidden="true">Scroll</span>
        <button type="button" className="art-media-control" onClick={togglePlayback}
          aria-label={paused ? "Play hero film" : "Pause hero film"}>
          {paused ? <svg viewBox="0 0 24 24"><path fill="currentColor" d="m7 3 14 9L7 21Z" /></svg> :
            <svg viewBox="0 0 24 24"><path stroke="currentColor" strokeWidth="3.6" d="M8 3v18m8-18v18" /></svg>}
        </button>
      </div>
    </section>
  );
}

const Ribbon = () => <div className="art-ribbon-track">{Array.from({ length: 8 }, (_, i) => <span key={i}>Welcome&nbsp;–&nbsp;</span>)}</div>;

export function Welcome() {
  const [paused, setPaused] = useState(false);
  return (
    <section className="art-welcome" id="welcome" aria-label="Welcome to ArtSpace">
      <div className="art-marquee-scene" data-paused={paused}>
        <div className="art-ribbon art-ribbon-outside" aria-hidden="true"><Ribbon /></div>
        <div className="art-welcome-window">
          {/* The inner marquee is registered to the outer track so the same letters change colour at the image edge. */}
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/art/street.webp" alt="A painting of a Paris street on a rainy day by Gustave Caillebotte" width={1280} height={994} />
          <div className="art-ribbon art-ribbon-inside" aria-hidden="true"><Ribbon /></div>
          <button type="button" className="art-media-control" aria-label={paused ? "Play welcome animation" : "Pause welcome animation"}
            onClick={() => setPaused(p => !p)}>{paused ? "▶" : "Ⅱ"}</button>
        </div>
      </div>
      <div className="art-welcome-copy"><h2>Explore art &amp; culture</h2><a href="#visit">Visit us <span aria-hidden="true">→</span></a></div>
    </section>
  );
}
