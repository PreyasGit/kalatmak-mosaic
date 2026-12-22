import type { CSSProperties } from "react";
import { ArtworkLabel } from "../components/artwork-label";
import { HorizontalRoom } from "../components/horizontal-room";
import type { ReactNode } from "react";
import Image from "next/image";
import { artworks } from "@/lib/artworks";
import { GalleryLink } from "../components/gallery-transitions";

export function SeriesShell({ children, exhibition = false, index }: { children: ReactNode; exhibition?: boolean; index?: ReactNode }) {
  return <main className="gallery-site gallery-subpage series-page">
    <header className="gallery-header">
      <GalleryLink href="/" scroll={false} className="wordmark" aria-label="Return to Kalātmak Mosaic gallery"><span lang="gu" className="font-gujarati">કલાત્મક</span> <span>Mosaic<span className="brand-period">.</span></span></GalleryLink>
      <GalleryLink href="/" scroll={false} className="gallery-about">return to gallery</GalleryLink>
    </header>
    {index && (
      <div className="series-directory-anchor">
        <div className="series-directory">
          <h1>series</h1>
          {index}
        </div>
      </div>
    )}
    <HorizontalRoom><section className={`series-collection${exhibition ? " series-exhibition" : ""}`}>{children}</section></HorizontalRoom>
  </main>;
}

export function SeriesArtwork({ artwork, preload }: { artwork: typeof artworks[number]; preload?: boolean }) {
  const index = artworks.findIndex((work) => work.id === artwork.id);
  return <figure id={artwork.id} className={`artwork artwork-${index + 1}`} data-label-side={artwork.labelSide} data-art-ratio={artwork.width / artwork.height} style={{ "--art-ratio": artwork.width / artwork.height } as CSSProperties}>
    <div className="artwork-frame"><div className="artwork-mat"><Image src={`/artworks/${artwork.src}`} alt={artwork.alt} width={artwork.width} height={artwork.height} sizes="(max-width: 700px) 70vw, 26vw" preload={preload} className="artwork-image" /></div></div>
    <ArtworkLabel artwork={artwork} />
  </figure>;
}
