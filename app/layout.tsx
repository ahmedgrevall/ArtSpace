import type { Metadata } from "next";
import Link from "next/link";
import { ArtHeader, ArtMark } from "./art-header";
import "./globals.css";

export const metadata: Metadata = {
  title: {default: "ArtSpace | Explore art and culture", template: "%s | ArtSpace"},
  description: "Explore art, exhibitions and creative programmes at ArtSpace.",
};

export default function RootLayout({children}: {children: React.ReactNode}) {
  return <html lang="en-GB"><body>
    <ArtHeader />
    {children}
    <footer className="art-footer">
      <div className="art-wrap">
        <div className="art-footer-lead"><h2>Together we explore art &amp; culture</h2><Link className="art-outline" href="/contact">Stay in touch →</Link></div>
        <div className="art-footer-columns">
          <div><h3>Visit ArtSpace</h3><Link href="/#visit">Visit us</Link><Link href="/programme">Programme</Link><Link href="/gallery">Gallery</Link></div>
          <div><h3>About ArtSpace</h3><Link href="/about">About us</Link><Link href="/contact">Contact</Link></div>
          <div><h3>Explore</h3><Link href="/#exhibitions">Exhibitions</Link><Link href="/gallery">Explore the gallery</Link></div>
        </div>
        <div className="art-footer-base"><small>© {new Date().getFullYear()} ArtSpace</small><Link href="/" aria-label="ArtSpace home"><ArtMark /></Link><Link href="/contact">Contact ArtSpace</Link></div>
      </div>
    </footer>
  </body></html>;
}
