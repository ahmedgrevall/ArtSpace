import type { Metadata } from "next";
import Link from "next/link";
import { notFound, permanentRedirect } from "next/navigation";
import { LongsightGallery } from "../../haunted-hall";
import { ExhibitImage } from "../cards";
import { exhibitions } from "../data";
import style from "../index.module.css";

type Props = { params: Promise<{slug: string}> };
export const dynamicParams = false;
export function generateStaticParams() { return [...exhibitions.map(({slug}) => ({slug})), {slug:"haunted-hall"}]; }
export async function generateMetadata({params}: Props): Promise<Metadata> {
  const {slug} = await params;
  const exhibit = exhibitions.find(x => x.slug === slug);
  return exhibit ? {title: exhibit.title, description: exhibit.description} : {};
}
export default async function ExhibitionDetail({params}: Props) {
  const {slug} = await params;
  if(slug==="haunted-hall")permanentRedirect("/exhibitions/longsight-gallery");
  const exhibit = exhibitions.find(item => item.slug === slug);
  if (!exhibit) notFound();
  const hall = exhibit.slug === "longsight-gallery";
  const archive = exhibit.slug.startsWith("archive-");
  return <main className={style.detail} id="main-content">
    <div className={style.detailIntro}>
      <Link href={"/exhibitions#" + (archive ? "past" : "online")}>← Back to Exhibitions</Link>
      <p className={style.kicker}>{exhibit.label}{exhibit.caption ? " · " + exhibit.caption : ""}</p>
      <h1>{exhibit.title}</h1>
      <p className={style.intro}>{exhibit.description}</p>
    </div>
    {hall ? <LongsightGallery /> : <div className={style.detailMedia}><ExhibitImage exhibit={exhibit} /></div>}
    {!hall && <div className={style.detailIntro}><a className={style.oval} href={exhibit.source}>Explore the original programme ↗</a></div>}
  </main>;
}
