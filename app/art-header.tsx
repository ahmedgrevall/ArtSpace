"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";

const links = [
  { name: "Visit us", href: "/#visit" }, { name: "Exhibitions", href: "/#exhibitions" },
  { name: "Programme", href: "/programme" }, { name: "Gallery", href: "/gallery" },
  { name: "About us", href: "/about" }, { name: "Contact", href: "/contact" },
];

export function ArtMark() {
  return <span className="art-brand-content" aria-hidden="true"><svg viewBox="0 0 80 80"><path d="M40 5c9 0 17 5 21 12h6v12c5 4 8 8 8 11 0 5-3 9-8 12v11h-7c-4 8-11 12-20 12s-17-4-21-12h-7V52c-5-4-7-8-7-12 0-5 3-9 7-12V17h7C23 10 31 5 40 5Z" /></svg><span>ART<span>SPACE</span></span></span>;
}

export function ArtHeader() {
  const pathname = usePathname();
  const home = pathname === "/";
  const [condensed, setCondensed] = useState(false);
  const [panel, setPanel] = useState<"menu" | "search" | null>(null);
  const [q, setQ] = useState("");
  const panelRef = useRef<HTMLDialogElement>(null);
  const toggleRef = useRef<HTMLButtonElement>(null);
  const searchRef = useRef<HTMLInputElement>(null);
  useEffect(() => {
    const sync = () => setCondensed(home && window.scrollY > Math.min(420, window.innerHeight * .47));
    sync();
    window.addEventListener("scroll", sync, { passive: true });
    return () => window.removeEventListener("scroll", sync);
  }, [home]);
  useEffect(() => { setPanel(null); }, [pathname]);
  useEffect(() => {
    const dialog = panelRef.current;
    if (!dialog) return;
    if (panel && !dialog.open) dialog.showModal();
    if (!panel && dialog.open) dialog.close();
    if (panel === "search") searchRef.current?.focus();
    if (!panel) return;
    const previous = document.documentElement.style.overflow;
    document.documentElement.style.overflow = "hidden";
    return () => { document.documentElement.style.overflow = previous; };
  }, [panel]);
  const found = links.filter(l => l.name.toLowerCase().includes(q.trim().toLowerCase()));
  return <>
    <a className="art-skip" href="#main-content">Skip to content</a>
    <header className="art-masthead" data-home={home} data-condensed={condensed}>
      <div className="art-mast-left" inert={condensed}><Link className="art-ticket" href="/programme">Programme</Link><Link className="art-visit-head" href="/#visit">Plan your visit <span aria-hidden="true">→</span></Link></div>
      <Link href="/" aria-label="Long Sight Art Space home" className="art-brand" inert={condensed}><span className="art-wordmark" aria-hidden="true"><span className="art-wordmark-name">LONG SIGHT</span><span className="art-wordmark-sub">ART SPACE</span></span></Link>
      <div className="art-mast-right">
        <button className="art-icon-button art-search-button" type="button" aria-label="Search" aria-haspopup="dialog" aria-controls="art-navigation" aria-expanded={panel === "search"} inert={condensed} onClick={() => {setQ(""); setPanel("search");}}>
          <svg viewBox="0 0 44 34" aria-hidden="true"><circle cx="17" cy="14" r="11"/><path d="m25 22 9 9"/></svg>
        </button>
        <button ref={toggleRef} className="art-menu-toggle" type="button" aria-label="Menu" aria-expanded={panel === "menu"} aria-controls="art-navigation" onClick={() => setPanel("menu")}><i aria-hidden="true"/><i aria-hidden="true"/><i aria-hidden="true"/></button>
      </div>
    </header>
    <dialog ref={panelRef} id="art-navigation" className="art-navigation" aria-label={panel === "search" ? "Search ArtSpace" : "ArtSpace menu"}
      onKeyDown={e => { if (e.key === "Escape") { e.preventDefault(); setPanel(null); } }}
      onCancel={e => {e.preventDefault(); setPanel(null);}} onClose={() => { setPanel(null); }}>
      <div className="art-dialog-top">
        <Link href="/" aria-label="ArtSpace home" onClick={() => setPanel(null)}><ArtMark /></Link>
        {panel === "menu" && <button type="button" className="art-outline" onClick={() => {setQ("");setPanel("search");}}>Search</button>}
        <button type="button" className="art-close" aria-label="Close navigation" onClick={() => setPanel(null)}><svg viewBox="0 0 44 44" aria-hidden="true"><path d="M5 5l34 34M39 5 5 39"/></svg></button>
      </div>
      {panel === "search" ? <div className="art-site-search"><label htmlFor="art-search">Search ArtSpace</label><input id="art-search" ref={searchRef} type="search" value={q} onChange={e => setQ(e.target.value)} placeholder="Search pages" /><div aria-live="polite">{found.length ? found.map(l => <Link key={l.href} href={l.href} onClick={() => setPanel(null)}>{l.name} →</Link>) : <p>No pages match that search.</p>}</div></div>
        : <nav className="art-menu-links" aria-label="Main navigation">{links.map(l => <Link key={l.href} href={l.href} onClick={() => setPanel(null)}>{l.name} <span aria-hidden="true">→</span></Link>)}</nav>}
    </dialog>
  </>;
}
