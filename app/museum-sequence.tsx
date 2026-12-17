"use client";

import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import styles from "./museum-sequence.module.css";
import { LongsightGallery } from "./haunted-hall";

const site = "https://www.longsightartspace.org.uk";
const pages = { visit: site + "/visit-contact", programme: site + "/whats-on", story: site + "/our-story", about: site + "/about", hire: site + "/hire" };
const media = {
  gathering: ["gathering", "Neighbours gathered around a long table inside Longsight Art Space"],
  fabric: ["fabric", "A colourful textile artwork depicting a house and its inhabitants"],
  parade: ["parade", "Neighbours carrying handmade signs at a community parade"],
  collage: ["collage", "Hand-shaped paper and fabric pieces layered against a gold ground"],
  festival: ["festival", "Tents and visitors in the gardens of Crowcroft Park"],
  garden: ["garden", "Volunteers and neighbours meeting outdoors in a community garden"],
  clay: ["clay", "Clay figures with carved faces laid out on a workshop table"],
  dance: ["dance", "A young performer dancing at an outdoor community event"],
} as const;
type PhotoKey = keyof typeof media;
type Card = { title: string; sub: string; photo: PhotoKey; href: string };
const shows: (Card & { time: string; flag?: string })[] = [
  { title: "Saturated", sub: "Venessa Scott · Exhibition archive", time: "April 2021", flag: "ARCHIVE EXHIBITION", photo: "fabric", href: pages.story },
  { title: "Abundance", sub: "Work from three UK artist studios", time: "March 2023", flag: "ARCHIVE EXHIBITION", photo: "collage", href: pages.about },
  { title: "Rewilding Conversations", sub: "Longsight Art Space · Exhibition archive", time: "Summer 2023", photo: "garden", href: pages.story },
];
const events: (Card & { when: string; context: string })[] = [
  { title: "Our Longsight Festival", sub: "Art, music and culture with our neighbours", when: "Summer programme", context: "Festival archive", photo: "festival", href: pages.story },
  { title: "Creative Workshops", sub: "Hands-on making with local artists", when: "Community programme", context: "Explore workshops", photo: "clay", href: pages.programme },
  { title: "The Orchard Garden", sub: "Growing and making in Crowcroft Park", when: "Outdoor programme", context: "Ongoing project", photo: "garden", href: pages.story },
];
const journal: Card[] = [
  { title: "How Longsight Art Space Began", sub: "Our story / Longsight", photo: "gathering", href: pages.story },
  { title: "Art Beyond the Gallery", sub: "Projects / Neighbourhood", photo: "collage", href: pages.about },
  { title: "Growing a Community Orchard", sub: "SNUG / Crowcroft Park", photo: "garden", href: pages.story },
  { title: "Making Together", sub: "Workshops / Longsight", photo: "clay", href: pages.programme },
  { title: "A Festival for the Neighbourhood", sub: "Festival / Longsight", photo: "parade", href: pages.story },
];
const involvement: Card[] = [
  { title: "Join a workshop", sub: "Find a session and try something new", photo: "clay", href: pages.programme },
  { title: "Visit the orchard", sub: "Find out how the community garden began", photo: "garden", href: pages.story },
  { title: "Come to an event", sub: "Explore Longsight’s programme", photo: "dance", href: pages.programme },
  { title: "Hire the space", sub: "Make room for your own project", photo: "gathering", href: pages.hire },
  { title: "Get in touch", sub: "Talk to the Longsight team", photo: "festival", href: pages.visit },
];
const palettes = [
  ["#ff5808", "#fa4d87", "#00a0e8"],
  ["#19a347", "#00a0e8", "#9188ee"],
  ["#fa4d87", "#9188ee", "#ff5808"],
  ["#728e65", "#318ee8", "#b5739c"],
  ["#19a347", "#00a0e8", "#9188ee"],
  ["#cf7c46", "#c58b2a", "#fa4d87"],
  ["#9188ee", "#ff5808", "#fa4d87"],
  ["#111111", "#111111", "#111111"],
];

// Single-colour layers on narrow screens, in homepage reading order.
const mobileColours = [
  ["events", "#1aab4a"], ["journal", "#fc578a"], ["gallery-preview", "#1aab4a"],
  ["spaces", "#009ef2"], ["get-involved", "#8f8afa"], ["stay-in-the-know", "#009ef2"],
] as const;
const phoneLayout = "(max-width: 1023px)";
const unitInterval = (value: number) => Math.max(0, Math.min(1, value));

function Photo({ photo, decorative = false }: { photo: PhotoKey; decorative?: boolean }) {
  const [file, alt] = media[photo];
  // Public Longsight programme photography, stored locally to keep the crop stable.
  // eslint-disable-next-line @next/next/no-img-element
  return <img src={"/art/longsight/" + file + ".webp"} alt={decorative ? "" : alt} loading="lazy" decoding="async" />;
}
function Heading({ children, sub, id }: { children: ReactNode; sub: string; id: string }) {
  return <h2 className={styles.heading} id={id} data-reveal=""><span>{children}</span><small>{sub}</small></h2>;
}
function More({ href, children }: { href: string; children: ReactNode }) {
  return <div className={styles.more} data-reveal=""><a className={styles.oval} href={href}>{children}</a></div>;
}
function Arrow({ direction }: { direction: "previous" | "next" }) {
  return <svg viewBox="0 0 64 48" aria-hidden="true"><path d={direction === "next" ? "M7 24h48M36 5l19 19-19 19" : "M57 24H9M28 5 9 24l19 19"} fill="none" stroke="currentColor" strokeWidth="6"/></svg>;
}
function Carousel({ slides, label, compact = false }: { slides: Card[]; label: string; compact?: boolean }) {
  const [index, setIndex] = useState(0);
  const touch = useRef<{ x: number; y: number } | null>(null);
  const n = slides.length;
  const move = (offset: number) => setIndex(i => (i + offset + n) % n);
  return <div className={styles.carousel} data-compact={compact} data-reveal="" role="region" aria-label={label}
    onKeyDown={e => { if (e.key === "ArrowLeft" || e.key === "ArrowRight") { e.preventDefault(); move(e.key === "ArrowLeft" ? -1 : 1); } }}
    onTouchStart={e => { const p = e.changedTouches[0]; touch.current = { x: p.clientX, y: p.clientY }; }}
    onTouchEnd={e => { const p = e.changedTouches[0]; const origin = touch.current; touch.current = null; if (!origin) return; const dx = p.clientX-origin.x, dy = p.clientY-origin.y; if (Math.abs(dx) > 46 && Math.abs(dx) > Math.abs(dy)*1.25) move(dx < 0 ? 1 : -1); }}>
    {slides.map((slide, i) => {
      let slot = (i - index + n) % n;
      if (slot > n / 2) slot -= n;
      return <article className={styles.slide} key={slide.title} data-slot={slot} aria-hidden={Math.abs(slot) > 1}
        style={{ "--slot": slot } as CSSProperties}>
        <a href={slide.href} tabIndex={slot === 0 ? 0 : -1}>
          <div className={styles.slideImage}><Photo photo={slide.photo} /></div>
          <div className={styles.slideCopy}><h3>{slide.title}</h3><p>{slide.sub}</p></div>
        </a>
      </article>;
    })}
    <button className={styles.prev} type="button" aria-label={"Previous " + label.toLowerCase()} onClick={() => move(-1)}><Arrow direction="previous" /></button>
    <button className={styles.next} type="button" aria-label={"Next " + label.toLowerCase()} onClick={() => move(1)}><Arrow direction="next" /></button>
    <div className={styles.sr} aria-live="polite">{index + 1} of {n}: {slides[index].title}</div>
  </div>;
}

export function MuseumSequence() {
  const root = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = root.current;
    if (!el) return;
    const sections = Array.from(el.querySelectorAll<HTMLElement>("[data-palette]"));
    const items = el.querySelectorAll<HTMLElement>("[data-reveal]");
    const mobile = window.matchMedia(phoneLayout);
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)");
    const layers = mobileColours.flatMap(([id]) => {
      const section = document.getElementById(id);
      const layer = el.querySelector<HTMLElement>('[data-colour-for="' + id + '"]');
      return section && layer ? [{ section, layer, last: "" }] : [];
    });
    let reveal: IntersectionObserver | undefined;
    const setUpReveals = () => {
      reveal?.disconnect();
      for (const item of items) delete item.dataset.shown;
      if (reduce.matches || !("IntersectionObserver" in window)) return;
      const isMobile = mobile.matches;
      reveal = new IntersectionObserver(entries => {
        for (const entry of entries) if (entry.isIntersecting) {
          const target = entry.target as HTMLElement;
          if (isMobile) target.querySelectorAll<HTMLElement>("[data-reveal]").forEach(item => { item.dataset.shown = "true"; });
          else target.dataset.shown = "true";
          reveal?.unobserve(target);
        }
      }, { rootMargin: isMobile ? "0px" : "0px 0px -9% 0px", threshold: isMobile ? 0 : .04 });
      if (isMobile) {
        for (const section of sections) if (section.getBoundingClientRect().top >= innerHeight) {
          section.querySelectorAll<HTMLElement>("[data-reveal]").forEach(item => { item.dataset.shown = "false"; });
          reveal.observe(section);
        }
      } else {
        for (const item of items) if (item.getBoundingClientRect().top > innerHeight * .95) {
          item.dataset.shown = "false";
          reveal.observe(item);
        }
      }
    };
    let frame = 0;
    let active = -1;
    const sync = () => {
      frame = 0;
      const height = Math.max(1, window.innerHeight);
      if (mobile.matches) {
        const bounds = el.getBoundingClientRect();
        // Keep the viewport backdrop inside this part of the page, including at the hero hand-off.
        el.style.setProperty("--mobile-clip-top", Math.max(0, bounds.top) + "px");
        el.style.setProperty("--mobile-clip-bottom", Math.max(0, height - bounds.bottom) + "px");
        // M+ starts the incoming colour at 80% of the screen and finishes at 60%.
        // This is a linear scroll crossfade, not a time-based transition, so it reverses with your finger.
        for (const entry of layers) {
          const top = entry.section.getBoundingClientRect().top;
          const amount = reduce.matches ? Number(top <= .7 * height) : unitInterval((.8 * height - top) / (.2 * height));
          const value = amount.toFixed(4);
          if (value !== entry.last) {
            entry.layer.style.opacity = value;
            entry.last = value;
          }
        }
        return;
      }
      const line = height * .4;
      let index = 0;
      for (const section of sections) if (section.getBoundingClientRect().top <= line) index = Number(section.dataset.palette);
      if (index === active) return;
      active = index;
      palettes[index].forEach((value,i) => el.style.setProperty("--band-" + (i+1),value));
    };
    const request = () => { if (!frame) frame = requestAnimationFrame(sync); };
    const updateMode = () => { setUpReveals(); request(); };
    const resize = new ResizeObserver(request);
    resize.observe(el);
    sections.forEach(section => resize.observe(section));
    window.addEventListener("scroll", request, { passive: true });
    window.addEventListener("resize", request, { passive: true });
    window.addEventListener("pageshow", request);
    window.visualViewport?.addEventListener("resize", request);
    mobile.addEventListener("change", updateMode);
    reduce.addEventListener("change", updateMode);
    setUpReveals();
    sync();
    return () => {
      window.removeEventListener("scroll", request);
      window.removeEventListener("resize", request);
      window.removeEventListener("pageshow", request);
      window.visualViewport?.removeEventListener("resize", request);
      mobile.removeEventListener("change", updateMode);
      reduce.removeEventListener("change", updateMode);
      cancelAnimationFrame(frame);
      reveal?.disconnect();
      resize.disconnect();
    };
  }, []);
  return <div ref={root} id="welcome" className={styles.scene}>
    <div className={styles.bands} aria-hidden="true"><i /><i /><i /></div>
    <div className={styles.mobileColours} aria-hidden="true">
      {mobileColours.map(([id, colour]) => <i key={id} data-colour-for={id} style={{ backgroundColor: colour }} />)}
    </div>
    <nav id="visit" className={styles.quick} aria-label="Plan your visit" data-palette="0">
      <a href={pages.visit}>Plan Your Visit<Arrow direction="next" /></a><a href="#events">See What’s On<Arrow direction="next" /></a><a href="#get-involved">Get Involved<Arrow direction="next" /></a>
    </nav>
    <section className={styles.section} id="exhibitions" data-palette="0" aria-labelledby="exhibitions-title">
      <Heading id="exhibitions-title" sub="From the Longsight archive">Exhibitions</Heading>
      <div className={styles.cards}>{shows.map((item, i) =>
        <article className={styles.show} key={item.title} data-reveal="" style={{ "--order": i, "--mobile-order": i + 1 } as CSSProperties}>
          <a href={item.href}>
            <div className={styles.showMedia}><Photo photo={item.photo} decorative />
              {item.flag && <span className={styles.flag}>{item.flag}</span>}
              <div className={styles.stamps}><span>{item.time}</span><span>Longsight Art Space</span></div>
            </div>
            <div className={styles.showCopy}><h3>{item.title}</h3><p>{item.sub}</p></div>
          </a>
        </article>)}</div>
      <More href="/exhibitions">All Exhibitions</More>
    </section>
    <section className={styles.section} id="events" data-palette="2" aria-labelledby="events-title">
      <Heading id="events-title" sub="Around Longsight">Events</Heading>
      <div className={styles.events}>{events.map((item, i) =>
        <article className={styles.event} key={item.title} data-reveal="" style={{ "--order": i, "--mobile-order": i + 1 } as CSSProperties}>
          <a href={item.href}><div className={styles.eventWhen}>{item.when}<br className={styles.eventBreak}/><small>{item.context}</small></div>
            <div className={styles.eventImage}><Photo photo={item.photo} /></div>
            <div className={styles.eventCopy}><h3>{item.title}</h3><p>{item.sub}</p></div>
          </a>
        </article>)}</div>
      <More href={pages.programme}>All Events</More>
    </section>
    <section className={styles.section} id="journal" data-palette="3" aria-labelledby="journal-title">
      <Heading id="journal-title" sub="Art, people and place">Longsight Journal</Heading>
      <Carousel slides={journal} label="Journal story" />
      <More href={pages.story}>Read More</More>
    </section>
    <section className={styles.section} id="gallery-preview" data-palette="4" aria-labelledby="collection-title">
      <Heading id="collection-title" sub="Projects and perspectives">Collection Online</Heading>
      <LongsightGallery />
    </section>
    <section className={styles.section} id="spaces" data-palette="5" aria-labelledby="spaces-title">
      <Heading id="spaces-title" sub="Indoors and outdoors">The Art Space</Heading>
      <div className={styles.features}>
        <article data-reveal=""><div className={styles.bigFeature}><Photo photo="gathering" /></div><div className={styles.featureCopy}><p>On Northmoor Road, exhibitions and workshops give neighbours a place to make, meet and share ideas.</p></div></article>
        <article data-reveal="" style={{ "--order": 1 } as CSSProperties}><div className={styles.smallFeature}><Photo photo="garden" /></div><div className={styles.featureCopy}><h3>The Orchard Garden</h3><p>At Crowcroft Park, neighbours turned a former bowling green into a garden and open-air art space.</p></div></article>
      </div>
      <More href={pages.visit}>Plan Your Visit</More>
    </section>
    <section className={styles.section} id="get-involved" data-palette="6" aria-labelledby="involved-title">
      <Heading id="involved-title" sub="Make, meet and take part">Get Involved</Heading>
      <Carousel slides={involvement} label="Way to get involved" compact />
      <More href={pages.about}>Find Out More</More>
    </section>
    <section className={styles.closing} id="stay-in-the-know" data-palette="7" aria-labelledby="closing-title">
      <div><h2 id="closing-title">Stay in the know!</h2><p>Find exhibitions, workshops and community projects at Longsight Art Space.</p><a className={styles.oval} href={pages.programme}>What’s On</a></div>
      <a href={pages.visit}>Plan Your Visit</a><a href={pages.about}>About Longsight Art Space</a>
    </section>
  </div>;
}
