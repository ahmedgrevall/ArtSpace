import { JournalRail } from "./longsight-journal";
import { ProgrammeArrow } from "./programme-arrow";
import styles from "./longsight-programme.module.css";

const official = "https://www.longsightartspace.org.uk";
const exhibitions = [
  { title: "Saturated", detail: "An exhibition by Manchester artist Venessa Scott, curated by Chi Emecheta.", date: "April 2021", art: "saturated" },
  { title: "Abundance", detail: "Work by learning-disabled artists from three UK studios.", date: "March 2023", art: "abundance" },
  { title: "Rewilding Conversations", detail: "Part of the summer exhibition programme at Longsight.", date: "Summer 2023", art: "rewilding" },
];
const events = [
  { title: "Our Longsight Festival", detail: "The summer festival brings the neighbourhood together through art and culture.", label: "Neighbourhood festival", href: official + "/our-story", art: "festival" },
  { title: "Creative workshops", detail: "From traditional henna to mixed-media making, explore what local artists do with the community.", label: "Workshops", href: official + "/about", art: "making" },
  { title: "The Orchard Garden", detail: "An open-air art space and community orchard in Crowcroft Park.", label: "Art outdoors", href: official + "/our-story", art: "orchard" },
];

function Graphic({ art }: { art: string }) {
  return <div className={styles.graphic} data-art={art} aria-hidden="true"><i /><i /><i /></div>;
}

export function LongsightProgramme() {
  return <div className={styles.programme}>
    <nav id="visit" className={styles.quick} aria-label="Plan your visit">
      <a href={official + "/visit-contact"}>Plan your visit <ProgrammeArrow direction="out" /></a>
      <a href="#events">See what’s on <ProgrammeArrow direction="down" /></a>
      <a href={official + "/hire"}>Hire the space <ProgrammeArrow direction="out" /></a>
    </nav>
    <section className={styles.exhibitions} id="exhibitions" aria-labelledby="las-exhibition-heading">
      <header className={styles.heading}>
        <h2 id="las-exhibition-heading">Exhibitions</h2>
        <p>From the Longsight archive</p>
      </header>
      <ul className={styles.exhibitGrid}>
        {exhibitions.map((entry) => <li key={entry.title}>
          <article>
            <div className={styles.exhibitMedia}><Graphic art={entry.art} /><span>{entry.date}</span></div>
            <div className={styles.exhibitCopy}><h3>{entry.title}</h3><p>{entry.detail}</p></div>
          </article>
        </li>)}
      </ul>
      <div className={styles.ctaRow}><a href={official + "/about"}>Explore the archive <ProgrammeArrow direction="out" /></a></div>
    </section>
    <section className={styles.events} id="events" aria-labelledby="las-events-heading">
      <header className={styles.heading}>
        <h2 id="las-events-heading">Events</h2>
        <p>Make, meet and take part</p>
      </header>
      <ul className={styles.eventList}>
        {events.map((event) => <li key={event.title}>
          <a className={styles.eventRow} href={event.href}>
            <span className={styles.eventLabel}>{event.label}</span>
            <Graphic art={event.art} />
            <div className={styles.eventCopy}><h3>{event.title} <ProgrammeArrow direction="out" /></h3><p>{event.detail}</p></div>
          </a>
        </li>)}
      </ul>
      <div className={styles.ctaRow}><a href={official + "/whats-on"}>Official programme <ProgrammeArrow direction="out" /></a></div>
    </section>
    <JournalRail />
  </div>;
}
