import Link from "next/link";
import { HomeHero, Welcome } from "./home-hero";

const exhibitions = [
  { title: "Art in motion", desc: "Gesture, rhythm and the body in art", image: "dance", href: "/gallery", color: "coral" },
  { title: "Street scenes", desc: "Everyday life on the city’s canvas", image: "street", href: "/gallery", color: "blue" },
  { title: "Water & light", desc: "Look closer at a changing landscape", image: "lilies", href: "/gallery", color: "wine" },
  { title: "Looking together", desc: "Discover ways to spend time with art", image: "dance", href: "/programme", color: "lilac" },
  { title: "The art of place", desc: "What a painting can tell us about a street", image: "street", href: "/gallery", color: "yellow" },
  { title: "On reflection", desc: "Colour, stillness and what lies beneath", image: "lilies", href: "/gallery", color: "green" },
];

function ArtImage({ art, alt = "" }: { art: string; alt?: string }) {
  // Files are already sized and encoded for the site. No optimizer or third-party image requests.
  // eslint-disable-next-line @next/next/no-img-element
  return <img src={"/art/" + art + ".webp"} alt={alt} loading="lazy" decoding="async" />;
}

function StoryRow({ kicker, title, detail, art, href }: { kicker?: string; title: string; detail: string; art: string; href: string }) {
  return <Link className="art-story-row" href={href}><ArtImage art={art} /><div>{kicker && <span>{kicker}</span>}<h3>{title}</h3><p>{detail}</p></div><span aria-hidden="true">→</span></Link>;
}

export default function Home() {
  return <main className="art-home" id="main-content">
    <HomeHero />
    <Welcome />
    <section className="art-visit" id="visit" aria-label="Visit information">
      <div className="art-wrap">
        <div className="art-visit-grid">
          <div><p>Plan your visit</p><h2>Visit us</h2><span>Get in touch before making the trip.</span><Link href="/contact">Visitor information <span aria-hidden="true">→</span></Link></div>
          <div><p>Explore the calendar</p><h2>What’s on</h2><span>Discover the ArtSpace programme.</span><Link href="/programme">Programme <span aria-hidden="true">→</span></Link></div>
        </div>
        <section className="art-feature"><h2>At ArtSpace</h2><StoryRow title="Make time for art" detail="Find exhibitions, workshops and ways to take part." art="lilies" href="/programme" /></section>
      </div>
    </section>
    <section className="art-content">
      <div className="art-wrap">
        <StoryRow kicker="Your visit" title="Find your way around ArtSpace" detail="Start with the gallery, explore the programme or find out how to get in touch." art="street" href="/about" />
        <section className="art-exhibitions" id="exhibitions">
          <h2>Exhibitions</h2>
          <div className="art-exhibit-grid">{exhibitions.map((e, i) =>
            <Link href={e.href} className="art-exhibit" data-color={e.color} key={e.title}>
              <h3>{e.title}</h3><div className="art-exhibit-image"><ArtImage art={e.image} /></div><p>{e.desc} <span aria-hidden="true">→</span></p>
              <span className="art-card-index" aria-hidden="true">{String(i + 1).padStart(2,"0")}</span>
            </Link>
          )}</div>
        </section>
        <section className="art-next"><h2>Coming up</h2><Link href="/programme" className="art-next-card"><ArtImage art="lilies" /><div><p>Explore the programme</p><h3>Colour and quiet</h3><p>See what’s on <span aria-hidden="true">→</span></p></div></Link></section>
        <section className="art-visitor"><header><h2>Your visit</h2><Link href="#visit">Visit us →</Link></header><div className="art-visitor-grid">
          <Link href="/programme"><ArtImage art="dance" /><p>Programme</p><h3>Find something to see</h3></Link>
          <Link href="/gallery"><ArtImage art="lilies" /><p>Gallery</p><h3>Take a closer look</h3></Link>
          <Link href="/contact"><ArtImage art="street" /><p>Contact</p><h3>Ask about your visit</h3></Link>
        </div></section>
        <section className="art-explore"><header><h2>Explore</h2><Link href="/gallery">Explore the gallery →</Link></header><StoryRow title="See the familiar differently" detail="Look at the colours, people and places that artists return to again and again." art="dance" href="/gallery" /></section>
      </div>
    </section>
  </main>;
}
