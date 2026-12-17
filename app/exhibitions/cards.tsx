"use client";

import { useState } from "react";
import Link from "next/link";
import { type Exhibit, photoAlt } from "./data";
import style from "./index.module.css";

export function ExhibitImage({ exhibit }: { exhibit: Exhibit }) {
  if (exhibit.photo === "hall") return <div className={style.galleryGraphic} aria-hidden="true">
    <svg viewBox="0 0 640 374" preserveAspectRatio="xMidYMid slice">
      <defs><radialGradient id="hall-glow"><stop stopColor="#795b4b"/><stop offset="1" stopColor="#172129"/></radialGradient></defs>
      <rect width="640" height="374" fill="url(#hall-glow)"/>
      <path d="M0 363Q320 166 640 363v11H0Z" fill="#171119"/>
      <path fill="none" stroke="#99765c" d="M0 46Q320 179 640 46M0 81Q320 191 640 81M0 343Q320 274 640 343" />
      {[0,1,2,3,4].map(i => <g key={i} transform={"translate("+(40+i*121)+" "+(103+(2-Math.abs(2-i))*20)+")"}>
        <rect width="78" height="96" fill="#1e1717" stroke="#bb8c52" strokeWidth="5"/>
        <rect x="7" y="7" width="64" height="82" fill="#423543"/>
        <path d="M17 74c10-9 7-20 9-30 3-25 34-28 33-3-1 16-11 20-6 34C39 62 34 85 17 74Z" fill="#d0bc9b" />
        <path d="M30 43h4m9-2h4" stroke="#292028" strokeWidth="2" />
      </g>)}
    </svg>
  </div>;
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
