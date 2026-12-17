"use client";

import { useState } from "react";
import Link from "next/link";
import { type Exhibit, photoAlt } from "./data";
import style from "./index.module.css";

export function ExhibitImage({ exhibit }: { exhibit: Exhibit }) {
  if (exhibit.photo === "hall") return <img src="/art/longsight/collage.webp" alt="A mixed-media collage from Longsight Art Space" loading="lazy" decoding="async" />;
  if (exhibit.photo) return <img src={"/art/longsight/" + exhibit.photo + ".webp"} alt={photoAlt[exhibit.photo] ?? ""} loading="lazy" decoding="async" />;
  return <div className={style.archiveGraphic} aria-hidden="true"><span>{exhibit.label.match(/\d{4}/)?.[0] ?? "LAS"}</span><small>LONGSIGHT / ARCHIVE</small></div>;
}

export function ExhibitCards({ cards, id, first }: { cards: Exhibit[]; id: "online" | "past"; first: number }) {
  const [expanded, setExpanded] = useState(false);
  return <>
    <div className={style.grid} id={id + "-cards"} data-kind={id}>
      {(expanded ? cards : cards.slice(0, first)).map((item, index) =>
        <article className={style.card} key={item.slug} data-size={id === "online" && index < 2 ? "featured" : "regular"}>
          <Link className={style.cardLink} href={"/exhibitions/" + item.slug}>
            <div className={style.media}><ExhibitImage exhibit={item} /><span className={style.arrow} aria-hidden="true">↗</span></div>
            <div className={style.copy}><h3>{item.title}</h3><span>{item.caption ? item.label + " · " + item.caption : item.label}</span></div>
          </Link>
        </article>)}
    </div>
    {cards.length > first && <div className={style.controls}>
      <button type="button" className={style.oval} aria-controls={id + "-cards"} aria-expanded={expanded} onClick={() => setExpanded(!expanded)}>{expanded ? "Show Less" : "Show More"}</button>
      <span className={style.sr} aria-live="polite">{expanded ? "Showing all " + cards.length : "Showing " + first + " of " + cards.length}</span>
    </div>}
  </>;
}
