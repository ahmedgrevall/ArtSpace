import type { Metadata } from "next";
import { ArtHeader } from "./art-header";
import { ArtFooter } from "./art-footer";
import "./globals.css";

export const metadata: Metadata = {
  title: {default: "ArtSpace | Explore art and culture", template: "%s | ArtSpace"},
  description: "Explore art, exhibitions and creative programmes at ArtSpace.",
};

export default function RootLayout({children}: {children: React.ReactNode}) {
  return <html lang="en-GB"><body>
    <ArtHeader />
    {children}
    <ArtFooter />
  </body></html>;
}
