import { HomeHero } from "./home-hero";
import { MuseumSequence } from "./museum-sequence";

export default function Home() {
  return <main className="art-home" id="main-content">
    <HomeHero />
    <MuseumSequence />
  </main>;
}
