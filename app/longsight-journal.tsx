"use client";

import { useEffect, useId, useRef, useState } from "react";
import { ProgrammeArrow } from "./programme-arrow";
import styles from "./longsight-programme.module.css";

const official = "https://www.longsightartspace.org.uk";
const stories = [
  { title: "From a shopfront to an art space", label: "Our story", detail: "How a space on Northmoor Road became a neighbourhood meeting place.", art: "street", href: official + "/our-story" },
  { title: "What grew from The Pear Project", label: "Art and the neighbourhood", detail: "Follow the story from a community art project to an orchard in Crowcroft Park.", art: "lilies", href: official + "/our-story" },
  { title: "An exchange across two cities", label: "Artists and collaborations", detail: "Artists in Manchester and Chemnitz explored what their neighbourhoods had in common.", art: "dance", href: official + "/about" },
  { title: "What you can make here", label: "Get involved", detail: "A space for rehearsals, screenings, readings and ideas that need a room.", art: "hero-poster", href: official + "/hire" },
];

export function JournalRail() {
  const rail = useRef<HTMLUListElement>(null);
  const id = useId();
  const [edges, setEdges] = useState({ first: true, last: false });

  useEffect(() => {
    const el = rail.current;
    if (!el) return;
    function update() {
      if (!el) return;
      const next = { first: el.scrollLeft < 3, last: el.scrollWidth - el.clientWidth - el.scrollLeft < 3 };
      setEdges((previous) => previous.first === next.first && previous.last === next.last ? previous : next);
    }
    const observer = new ResizeObserver(update);
    observer.observe(el);
    el.addEventListener("scroll", update, { passive: true });
    update();
    return () => {
      observer.disconnect();
      el.removeEventListener("scroll", update);
    };
  }, []);

  function move(direction: number) {
    const el = rail.current;
    if (!el) return;
    const step = el.children[1].getBoundingClientRect().left - el.children[0].getBoundingClientRect().left;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    el.scrollBy({ left: direction * step, behavior: reduce ? "instant" : "smooth" });
  }

  return <section className={styles.journal} id="journal" aria-labelledby="las-journal-heading">
    <header className={styles.heading}><h2 id="las-journal-heading">Longsight Journal</h2><p>Stories from the space</p></header>
    <ul className={styles.rail} id={id} ref={rail} aria-label="Longsight stories">
      {stories.map((story, index) => <li key={story.title} data-tone={index}>
        <a href={story.href}>
          {/* Existing, locally hosted artwork serves as editorial illustration, not event photography. */}
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={"/art/" + story.art + ".webp"} alt="" loading="lazy" decoding="async" />
          <div><p className={styles.storyTag}>{story.label}</p><h3>{story.title}</h3><p>{story.detail}</p></div>
        </a>
      </li>)}
    </ul>
    <div className={styles.controls}>
      <button type="button" aria-label="Previous stories" aria-controls={id} aria-disabled={edges.first} onClick={() => !edges.first && move(-1)}><ProgrammeArrow direction="previous" /></button>
      <button type="button" aria-label="Next stories" aria-controls={id} aria-disabled={edges.last} onClick={() => !edges.last && move(1)}><ProgrammeArrow direction="next" /></button>
    </div>
    <div className={styles.ctaRow}><a href={official + "/our-story"}>Read our story <ProgrammeArrow direction="out" /></a></div>
  </section>;
}
