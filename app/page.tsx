import { HomeHero, Welcome } from "./home-hero";
import { LongsightProgramme } from "./longsight-programme";

export default function Home() {
  return <main className="art-home" id="main-content">
    <HomeHero />
    <Welcome />
    <LongsightProgramme />
  </main>;
}
