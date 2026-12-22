import type { CSSProperties } from "react";
import type { Metadata } from "next";
import Image from "next/image";
import { artworks, artworksForSeries, seriesGroups } from "@/lib/artworks";
import { GalleryLink } from "../components/gallery-transitions";
import { SeriesIndex } from "./series-index";
import { SeriesShell } from "./series-view";

export const metadata: Metadata = { title: "Series | કલાત્મક Mosaic", description: "Explore collections and selected works by કલાત્મક Mosaic." };

export default function SeriesPage() {
  return <SeriesShell exhibition index={<SeriesIndex collections={seriesGroups.map(({ id, name }) => ({ id, name }))} />}>
    <div className="series-exhibition-track">
      {seriesGroups.map((group, index) => {
        const cover = artworks.find((artwork) => artwork.id === group.coverArtworkId)!;
        const frameIndex = artworks.indexOf(cover) + 1;
        const count = artworksForSeries(group.id).length;
        const ratio = cover.width / cover.height;
        return <section id={group.id} key={group.id} className="series-room" aria-labelledby={`title-${group.id}`}>
          <div className="series-room-text">
            <h2 id={`title-${group.id}`}><GalleryLink href={`/series/${group.id}`}>{group.name}</GalleryLink></h2>
            <p>{group.wallIntro}</p>
            <span className="series-room-count">{count} {count === 1 ? "artwork" : "artworks"}</span>
          </div>
          <GalleryLink href={`/series/${group.id}`} className="series-room-cover" style={{ "--art-ratio": ratio } as CSSProperties} aria-label={`Explore ${group.name}`}>
            <figure className={`artwork artwork-${frameIndex}`} data-art-ratio={ratio}>
              <div className="artwork-frame"><div className="artwork-mat"><Image src={`/artworks/${cover.src}`} alt={cover.alt} width={cover.width} height={cover.height} sizes="45vw" preload={index === 0} className="artwork-image" /></div></div>
            </figure>
          </GalleryLink>
        </section>;
      })}
    </div>
  </SeriesShell>;
}
