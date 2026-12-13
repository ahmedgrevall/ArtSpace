import type { Metadata } from 'next';
import Link from 'next/link';
import './globals.css';
export const metadata: Metadata = {title:{default:'ArtSpace — Art belongs to everyone',template:'%s | ArtSpace'},description:'A space for creativity, culture and community.'};
export default function RootLayout({children}:{children:React.ReactNode}) {
return <html lang="en"><body><header><Link className="brand" href="/">art<span>space.</span></Link><nav aria-label="Main navigation"><Link href="/about">About</Link><Link href="/programme">Programme</Link><Link href="/gallery">Gallery</Link><Link href="/contact">Get involved ↗</Link></nav></header>{children}<footer><Link className="brand" href="/">art<span>space.</span></Link><p>Creativity. Culture. Community.</p><small>© {new Date().getFullYear()} ArtSpace</small></footer></body></html>
}