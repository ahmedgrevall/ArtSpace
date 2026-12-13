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
    const el = stage.current;
    const pin = el?.firstElementChild;
    if (!el || !pin) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    const compact = window.matchMedia("(max-width: 679px)");
    const values = new Map<string, string>();
    let top = 0;
    let height = 1;
    let width = 1;
    let frame = 0;
    const set = (property: string, value: string) => {
      if (values.get(property) === value) return;
      values.set(property, value);
      el.style.setProperty(property, value);
    };
    const update = () => {
      frame = 0;
      if (reduced.matches) return;
      const s = Math.max(0, window.scrollY - top) / height;
      const mobile = compact.matches;
      // Keep the same sequence on mobile, but remove most of the pinned hold.
      const travel = mobile ? s * 1.67 : s;
      const scale = travel < 0.52
        ? mix(mobile ? .15 : .35, mobile ? .45 : .83, between(travel, 0, .52))
        : travel < 1.14
          ? mix(mobile ? .45 : .83, mobile ? 1.19 : 1.74, between(travel, .52, 1.14))
          : mix(mobile ? 1.19 : 1.74, mobile ? 1.54 : 2.21, between(travel, 1.14, 1.48));
      const base = mobile ? Math.max(width, height) : Math.max(width * .82, Math.min(width, height * 1.44));
      const cue = 1 - between(travel, .16, .49);
      // After the mobile aperture fills the stage, stop masking the playing video.
      const full = mobile && travel >= 1.48;
      if ((el.dataset.full === "true") !== full) el.dataset.full = String(full);
      if ((el.dataset.cueHidden === "true") !== (cue === 0)) el.dataset.cueHidden = String(cue === 0);
      if (!full) set("--aperture", Math.round(scale * base) + "px");
      set("--title-progress", between(travel, 1.18, 1.62).toFixed(3));
      set("--shade", (between(travel, 1.18, 2.20) * .44).toFixed(3));
      set("--cue", cue.toFixed(3));
      if (!mobile) set("--scene-drift", (1.06 - Math.min(s * .035, .06)).toFixed(3));
    };
    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    const measure = () => {
      // Only measure on layout changes, not on every swipe frame.
      top = el.getBoundingClientRect().top + window.scrollY;
      height = Math.max(1, pin.clientHeight);
      width = document.documentElement.clientWidth;
      schedule();
    };
    const onMotionChange = () => {
      if (reduced.matches) {
        film.current?.pause();
        setPaused(true);
      } else {
        void film.current?.play().catch(() => setPaused(true));
      }
      measure();
    };
    const size = new ResizeObserver(measure);
    size.observe(pin);
    onMotionChange();
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", measure, { passive: true });
    window.addEventListener("pageshow", measure);
    compact.addEventListener("change", measure);
    reduced.addEventListener("change", onMotionChange);
    return () => {
      cancelAnimationFrame(frame);
      size.disconnect();
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", measure);
      window.removeEventListener("pageshow", measure);
      compact.removeEventListener("change", measure);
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
