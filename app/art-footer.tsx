import Link from "next/link";
import Image from "next/image";
import styles from "./art-footer.module.css";

const official = "https://www.longsightartspace.org.uk";
const signup = official + "/#block-cb04fb9f2f36881051db";

const partners = [
  ["postcode", "Postcode Neighbourhood Trust", "https://www.postcodeneighbourhoodtrust.org.uk/"],
  ["arts-council", "Arts Council England", "https://www.artscouncil.org.uk/"],
  ["in-our-nature", "In Our Nature", "https://www.inournature.uk/"],
  ["northmoor", "Northmoor Community Association", "https://www.northmoorcommunity.co.uk/"],
  ["manchester", "Manchester City Council", "https://www.manchester.gov.uk/"],
  ["orchard", "The Orchard Project", "https://www.theorchardproject.org.uk/"],
] as const;

const groups = [
  { name: "About Longsight", links: [
    ["About Longsight", "/about"], ["Our story", official + "/our-story"], ["FAQs", official + "/faqs"], ["Contact", "/contact"],
  ] },
  { name: "Art and events", links: [
    ["What’s on", "/programme"], ["Exhibitions", "/exhibitions"], ["Collection online", "/exhibitions#online"], ["Explore the gallery", "/gallery"],
  ] },
  { name: "Take part", links: [
    ["Get involved", "/#get-involved"], ["Longsight Festival", official + "/longsight-festival"], ["Support Longsight", official + "/donate"], ["Venue hire", official + "/hire"],
  ] },
  { name: "Visitor information", links: [
    ["Plan your visit", "/#visit"], ["Getting here", official + "/visit-contact"], ["Privacy policy", official + "/privacy-policy"], ["Terms and conditions", official + "/terms-and-conditions"],
  ] },
] as const;

function Instagram() {
  return <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="5" /><circle cx="12" cy="12" r="4" /><circle cx="17.5" cy="6.8" r="1" fill="currentColor" stroke="none" /></svg>;
}

function Facebook() {
  return <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M14.3 22v-9h3l.45-3.5H14.3V7.27c0-1.02.3-1.72 1.77-1.72H18V2.42a25 25 0 0 0-2.78-.14c-2.76 0-4.65 1.67-4.65 4.75V9.5H7.5V13h3.07v9z" /></svg>;
}

export function ArtFooter() {
  return <footer id="site-footer" className={styles.footer} aria-label="Longsight Art Space footer">
    <div className={styles.split}>
      <section className={styles.panel} aria-labelledby="footer-newsletter">
        <h2 id="footer-newsletter">Stay up to date with exhibitions, events and opportunities at Longsight Art Space.</h2>
        <div className={styles.subscribe}>
          <a className={styles.signup} href={signup}>Subscribe</a>
        </div>
      </section>
      <section className={styles.panel} aria-labelledby="footer-follow">
        <div className={styles.socialLine}>
          <h2 id="footer-follow">Follow Longsight Art Space</h2>
          <div className={styles.socialLinks}>
            <a href="https://www.instagram.com/longsight_c.a.s/" aria-label="Longsight Art Space on Instagram"><Instagram /></a>
            <a href="https://www.facebook.com/lonsightcommunityartspace/" aria-label="Longsight Art Space on Facebook"><Facebook /></a>
          </div>
        </div>
        <div className={styles.socialLine}>
          <h2>Get in touch</h2>
          <div className={styles.socialLinks}>
            <a href="mailto:longsight.cas@gmail.com" aria-label="Email Longsight Art Space"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"><rect x="2.5" y="5" width="19" height="14" rx="2" /><path d="m3.5 6 8.5 7 8.5-7" /></svg></a>
            <a href="tel:+447852509215" aria-label="Call Longsight Art Space"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" aria-hidden="true"><path d="M7 3 4 4c-2 1-.6 6.9 4.7 12.3S20 23 21 20l1-3-5-2-2 2c-2.5-1-7-5.5-8-8l2-2z" /></svg></a>
          </div>
        </div>
      </section>
    </div>
    <ul className={styles.partners} aria-label="Our partners">
      {partners.map(([slug, name, href]) => <li key={slug}><a href={href}><Image src={`/art/footer-partners/${slug}.webp`} alt={name} width={260} height={116} unoptimized /></a></li>)}
    </ul>
    <div className={styles.bottom}>
      <Link href="/" className={styles.wordmark} aria-label="Longsight Art Space home"><span>LONGSIGHT</span><span>ART SPACE</span></Link>
      {groups.map(group => <nav key={group.name} aria-label={group.name}>
        <ul>{group.links.map(([label, href]) => <li key={label}>{href.startsWith("/") ? <Link href={href}>{label}</Link> : <a href={href}>{label}</a>}</li>)}</ul>
      </nav>)}
      <span className={styles.language} lang="en-GB" aria-label="Site language: English">EN</span>
    </div>
    <p className={styles.credit}>© {new Date().getFullYear()} Longsight Art Space</p>
  </footer>;
}
