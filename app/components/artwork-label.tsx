"use client";

import { artworks, seriesGroups, selectedWorks } from "@/lib/artworks";
import { rememberGalleryPosition } from "@/lib/gallery-position";
import { GalleryLink } from "./gallery-transitions";

export function ArtworkLabel({ artwork }: { artwork: typeof artworks[number] }) {
  const collection = seriesGroups.find((group) => group.id === artwork.collectionId) ?? selectedWorks;
  const savePosition = () => {
    const journey = document.querySelector<HTMLElement>(".gallery-journey");
    if (journey) {
      const extent = journey.scrollWidth - journey.clientWidth;
      rememberGalleryPosition(extent > 0 ? journey.scrollLeft / extent : 0, journey.scrollLeft);
    }
  };
  return <figcaption className="artwork-wall-label">
    <h2><GalleryLink href={`/series/${collection.id}#${artwork.id}`} beforeNavigate={savePosition}>{artwork.title}</GalleryLink></h2>
    <p className="label-category">{artwork.category}</p>
    <p className="label-description">{artwork.description}</p>
    <p className="label-collection"><GalleryLink href={`/series/${collection.id}`} beforeNavigate={savePosition}>{collection.name}</GalleryLink></p>
  </figcaption>;
}
