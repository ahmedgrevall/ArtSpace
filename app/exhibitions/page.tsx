import type { Metadata } from "next";
import Link from "next/link";
import { ExhibitCards } from "./cards";
import { online, past, programme } from "./data";
import style from "./index.module.css";

export const metadata: Metadata = {
  title: "Exhibitions",
  description: "Explore exhibitions, online experiences and the archive from Longsight Art Space in Manchester.",
};

const sections = [
  ["current", "On Now"], ["future", "Upcoming"], ["online", "Online"], ["past", "Past"],
] as const;

export default function ExhibitionsPage() {
  return <main className={style.page} id="main-content">
    <div className={style.hero}>
      <h1><span>Exhibitions</span><small>Longsight Art Space</small></h1>
      <nav className={style.jump} aria-label="Exhibition sections">
        {sections.map(([id, label]) => <a key={id} href={"#" + id}>{label}</a>)}
      </nav>
    </div>
    <section className={style.section} id="current" aria-labelledby="current-title">
      <div className={style.sectionHead}><h2 id="current-title">On Now</h2><p>In Longsight</p></div>
      <div className={style.body}>
        <Link className={style.lead} href="/exhibitions/orchard-garden">
          <div className={style.leadMedia}>
            <img src="/art/longsight/garden.webp" alt="Longsight residents gathered in a community garden" width="960" height="560" />
            <span>COMMUNITY PROJECT</span>
          </div>
          <div className={style.leadCopy}><h3>The Orchard Garden</h3><p>An open-air art space in Crowcroft Park</p></div>
        </Link>
        <p className={style.note}>For current exhibition dates and opening information, check the <a href={programme}>official programme</a>.</p>
      </div>
    </section>
    <section className={style.section} id="future" aria-labelledby="future-title">
      <div className={style.sectionHead}><h2 id="future-title">Upcoming</h2><p>Plan ahead</p></div>
      <div className={style.body}><div className={style.announcement}>
        <h3>What’s on next?</h3>
        <p>No upcoming exhibition dates are confirmed on this page. Check the programme for the latest announcements.</p>
        <a className={style.oval} href={programme}>View Programme <span aria-hidden="true">↗</span></a>
      </div></div>
    </section>
    <section className={style.section} id="online" aria-labelledby="online-title">
      <div className={style.sectionHead}><h2 id="online-title">Online</h2><p>Explore from anywhere</p></div>
      <div className={style.body}><ExhibitCards cards={online} id="online" first={6} /></div>
    </section>
    <section className={style.section} id="past" aria-labelledby="past-title">
      <div className={style.sectionHead}><h2 id="past-title">Past</h2><p>The exhibition archive</p></div>
      <div className={style.body}><ExhibitCards cards={past} id="past" first={12} /></div>
    </section>
    <section className={style.section} id="take-part" aria-labelledby="take-part-title">
      <div className={style.sectionHead}><h2 id="take-part-title">Take part</h2><p>Art in the neighbourhood</p></div>
      <div className={style.body}><div className={style.announcement}>
        <h3>Visit Longsight Art Space</h3>
        <p>Find visit information or see what’s on across exhibitions, workshops and community projects.</p>
        <Link className={style.oval} href="/#visit">Plan Your Visit</Link>
      </div></div>
    </section>
  </main>;
}
