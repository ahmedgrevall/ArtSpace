"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState, type MouseEvent } from "react";
import styles from "./museum-navigation.module.css";

const official = "https://www.longsightartspace.org.uk";
const visit = official + "/visit-contact";
const programme = official + "/whats-on";
const story = official + "/our-story";
const about = official + "/about";
const hire = official + "/hire";

const groups = [
  { title: "Visit", links: [
    ["Plan Your Visit", "/#visit"], ["Getting Here", visit], ["Accessibility", visit],
    ["Contact Us", visit],
  ] },
  { title: "What’s On", links: [
    ["Exhibitions", "/exhibitions"], ["Events", "/#events"], ["Workshops", programme], ["Full Programme", programme],
  ] },
  { title: "Dig Deeper", links: [
    ["Longsight Journal", "/#journal"], ["Collection Online", "/exhibitions#online"], ["The Orchard Garden", story],
  ] },
  { title: "The Art Space", links: [
    ["About Longsight", about], ["Our Story", story], ["Explore the Space", "/#spaces"],
  ] },
  { title: "Join & Support", links: [
    ["Get Involved", "/#get-involved"], ["Community Projects", about], ["Stay In Touch", visit],
  ] },
  { title: "Hire the Space", links: [
    ["Space Hire", hire], ["Make an Enquiry", visit],
  ] },
];
const searchItems = groups.flatMap(group => group.links.map(([text, href]) => ({ text, href, group: group.title })));

export function ArtMark() {
  return <span className="art-brand-content" aria-hidden="true"><svg viewBox="0 0 80 80"><path d="M40 5c9 0 17 5 21 12h6v12c5 4 8 8 8 11 0 5-3 9-8 12v11h-7c-4 8-11 12-20 12s-17-4-21-12h-7V52c-5-4-7-8-7-12 0-5 3-9 7-12V17h7C23 10 31 5 40 5Z" /></svg><span>ART<span>SPACE</span></span></span>;
}

function MenuGlyph() {
  return <svg viewBox="0 0 40 40" aria-hidden="true"><path fill="currentColor" d="M2.5 8h35v4h-35zm0 10h35v4h-35zm0 10h35v4h-35z" /></svg>;
}
function CloseGlyph() {
  return <svg viewBox="0 0 40 40" aria-hidden="true"><path stroke="currentColor" strokeWidth="3.6" d="m8 8 24 24m0-24L8 32"/></svg>;
}
function SearchGlyph() {
  return <svg viewBox="0 0 30 30" aria-hidden="true"><circle cx="12" cy="12" r="10.3" fill="none" stroke="currentColor" strokeWidth="1.75"/><path d="m20 20 8 8" stroke="currentColor" strokeWidth="1.75"/></svg>;
}

export function ArtHeader() {
  const pathname = usePathname();
  const home = pathname === "/";
  const [lined, setLined] = useState(false);
  const [pastHero, setPastHero] = useState(false);
  const [open, setOpen] = useState(false);
  const [entered, setEntered] = useState(false);
  const [expanded, setExpanded] = useState<number | null>(null);
  const [query, setQuery] = useState("");
  const [contrast, setContrast] = useState(false);
  const dialogRef = useRef<HTMLDialogElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const openButton = useRef<HTMLButtonElement>(null);
  const closeButton = useRef<HTMLButtonElement>(null);
  const closeTimer = useRef<number | null>(null);
  const frame = useRef<number | null>(null);

  useEffect(() => {
    const hero = home ? document.querySelector<HTMLElement>(".art-home .art-hero") : null;
    const start = document.getElementById("visit");
    let scrollFrame = 0;
    const update = () => {
      scrollFrame = 0;
      // Use the entire hero, not the pinned frame, so the reveal stays clear.
      setPastHero(Boolean(hero && hero.getBoundingClientRect().bottom <= 0));
      setLined(!home || (start ? start.getBoundingClientRect().top < 76 : window.scrollY > window.innerHeight * .85));
    };
    const schedule = () => {
      if (!scrollFrame) scrollFrame = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule, { passive: true });
    window.addEventListener("pageshow", schedule);
    return () => {
      cancelAnimationFrame(scrollFrame);
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
      window.removeEventListener("pageshow", schedule);
    };
  }, [home]);
  useEffect(() => {
    try {
      const high = localStorage.getItem("las-contrast") === "high";
      document.documentElement.dataset.artContrast = high ? "high" : "colour";
      setContrast(high);
    } catch { /* The control works for this page even when storage is disabled. */ }
    return () => {
      if(closeTimer.current !== null) window.clearTimeout(closeTimer.current);
      if(frame.current !== null) cancelAnimationFrame(frame.current);
    };
  }, []);
  const matches = query.trim()
    ? searchItems.filter(x => (x.text + " " + x.group).toLowerCase().includes(query.trim().toLowerCase()))
    : [];

  function useContrast(high: boolean) {
    setContrast(high);
    document.documentElement.dataset.artContrast = high ? "high" : "colour";
    try { localStorage.setItem("las-contrast",high ? "high" : "colour"); } catch { /* optional preference */ }
  }
  function show() {
    const dialog = dialogRef.current;
    if (!dialog || dialog.open) return;
    if(closeTimer.current !== null) window.clearTimeout(closeTimer.current);
    setExpanded(null);
    setQuery("");
    setOpen(true);
    dialog.showModal();
    panelRef.current?.scrollTo(0,0);
    closeButton.current?.focus({preventScroll:true});
    frame.current = requestAnimationFrame(() => {frame.current = requestAnimationFrame(() => setEntered(true));});
  }
  function hide(immediate = false, focus = true) {
    if (frame.current !== null) cancelAnimationFrame(frame.current);
    if (closeTimer.current !== null) window.clearTimeout(closeTimer.current);
    setEntered(false);
    const finish = () => {
      dialogRef.current?.close();
      setOpen(false);
      if(focus) openButton.current?.focus({ preventScroll:true });
      closeTimer.current = null;
    };
    if (immediate || window.matchMedia("(prefers-reduced-motion: reduce)").matches) finish();
    else closeTimer.current = window.setTimeout(finish,260);
  }
  function follow(e: MouseEvent<HTMLAnchorElement>) {
    if(!e.ctrlKey && !e.metaKey && !e.shiftKey && !e.altKey) hide(true,false);
  }
  return <>
    <a className="art-skip" href="#main-content">Skip to content</a>
    <header className={styles.bar} data-home={home} data-lined={lined} data-past-hero={pastHero}>
      <Link href="/" aria-label="Longsight Art Space home" className={styles.wordmark}><span aria-hidden="true">LONGSIGHT<br />ART SPACE</span></Link>
      <div className={styles.utilities}>
        <Link className={styles.outline} href="/#get-involved">Get Involved</Link>
        <Link className={styles.filled} href="/#visit">Visit</Link>
        <button ref={openButton} className={styles.burger} aria-label="Menu" type="button" aria-controls="art-navigation" aria-expanded={open} aria-haspopup="dialog" onClick={show}><MenuGlyph /></button>
      </div>
    </header>
    <dialog id="art-navigation" ref={dialogRef} className={styles.drawer} data-entered={entered} aria-label="Main menu"
      onKeyDown={e=>{ if(e.key==="Escape"){ e.preventDefault(); e.stopPropagation(); hide(); } }}
      onCancel={e=>{ e.preventDefault(); hide(); }}>
      <button type="button" className={styles.scrim} tabIndex={-1} aria-label="Close menu and return to page" onClick={()=>hide()} />
      <div className={styles.panel} ref={panelRef}>
        <div className={styles.tools}>
          <div className={styles.smallLinks}>
            <span lang="en-GB" aria-label="English">English</span>
            <Link href={visit} onClick={follow}>Access</Link>
            <Link href="/contact" onClick={follow}>Contact</Link>
          </div>
          <div className={styles.contrast} role="group" aria-label="Colour contrast">
            <span>Colour Contrast</span>
            <button type="button" aria-pressed={!contrast} aria-label="Colour mode" className={styles.colourMode} onClick={()=>useContrast(false)} />
            <button type="button" aria-pressed={contrast} aria-label="High contrast mode" className={styles.highMode} onClick={()=>useContrast(true)} />
          </div>
        </div>
        <button ref={closeButton} type="button" aria-label="Close menu" className={styles.close} onClick={()=>hide()}><CloseGlyph /></button>
        <div className={styles.columns}>
          <aside className={styles.sidebar}>
            <figure className={styles.venue}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src="/art/longsight/gathering.webp" alt="Longsight Art Space set up for a community gathering" width="1170" height="780" />
              <figcaption>Longsight Art Space, Northmoor Road, Manchester</figcaption>
            </figure>
            <div className={styles.join}><Link className={styles.oval} href="/#get-involved" onClick={follow}>Get Involved</Link></div>
            <div className={styles.sideText}><p>At Longsight Art Space</p>
              <ul><li>Discover exhibitions by local artists</li><li>Take part in a hands-on workshop</li><li>Meet neighbours at the Longsight Festival</li><li>Explore the community orchard</li></ul>
              <p><Link href={programme} onClick={follow}>See the full programme</Link></p>
            </div>
            <div className={styles.sideLinks}>
              <Link href="https://www.instagram.com/longsightartspace/" onClick={follow}>Instagram</Link>
              <Link href={story} onClick={follow}>Our Story</Link>
              <Link href={visit} onClick={follow}>Contact Us</Link>
            </div>
          </aside>
          <div className={styles.main}>
            <nav className={styles.accordion} aria-label="Main navigation" data-has-open={expanded !== null}>
              {groups.map((group,i)=>{
                const showGroup = expanded === i;
                return <div key={group.title} className={styles.group} data-expanded={showGroup}>
                  <button type="button" aria-expanded={showGroup} aria-controls={"art-menu-group-"+i} onClick={()=>setExpanded(showGroup ? null : i)}>{group.title}</button>
                  <div className={styles.links} id={"art-menu-group-"+i} inert={!showGroup}><div><ul>{group.links.map(([name,href])=><li key={name}><Link href={href} onClick={follow}>{name}</Link></li>)}</ul></div></div>
                </div>;
              })}
            </nav>
            <div className={styles.search}>
              <label htmlFor="art-menu-search"><SearchGlyph /><span className={styles.sr}>Search Longsight Art Space</span></label>
              <input id="art-menu-search" type="search" autoComplete="off" placeholder="Type to Search" value={query} onChange={e=>setQuery(e.currentTarget.value)}
                onKeyDown={e=>{ if(e.key==="Enter" && matches.length){ e.preventDefault(); hide(true,false); window.location.assign(matches[0].href); } }} />
            </div>
            {query.trim() && <div className={styles.results} aria-live="polite">
              {matches.length ? <ul>{matches.map(({text,href,group})=><li key={group+text}><Link href={href} onClick={follow}>{text}<small>{group}</small></Link></li>)}</ul> : <p>No pages match that search.</p>}
            </div>}
            <div className={styles.moreLinks}><Link href={visit} onClick={follow}>Visitor Access</Link><Link href={about} onClick={follow}>About Us</Link></div>
          </div>
        </div>
      </div>
    </dialog>
  </>;
}
