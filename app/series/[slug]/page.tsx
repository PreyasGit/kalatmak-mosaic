import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { artworksForSeries, seriesGroups } from "@/lib/artworks";
import { GalleryLink } from "../../components/gallery-transitions";
import { SeriesArtwork, SeriesShell } from "../series-view";

type Props = { params: Promise<{ slug: string }> };
export function generateStaticParams() { return seriesGroups.map((group) => ({ slug: group.id })); }
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const group = seriesGroups.find((entry) => entry.id === slug);
  if (!group) notFound();
  return { title: `${group.name} | કલાત્મક Mosaic`, description: group.introduction };
}
export default async function CollectionPage({ params }: Props) {
  const { slug } = await params;
  const group = seriesGroups.find((entry) => entry.id === slug);
  if (!group) notFound();
  const works = artworksForSeries(slug);
  const lead = works.find((artwork) => artwork.id === group.coverArtworkId);
  const exhibition = lead ? [lead, ...works.filter((artwork) => artwork !== lead)] : works;
  return <SeriesShell>
    <div className="series-intro">
    <GalleryLink href="/series" className="series-back">back to series</GalleryLink>
    <h1 className="series-group-title">{group.name}</h1>
    <p className="series-introduction">{group.introduction}</p>
    </div>
    <div className="series-grid">{exhibition.map((artwork, index) => <SeriesArtwork key={artwork.id} artwork={artwork} preload={index === 0} />)}</div>
  </SeriesShell>;
}
