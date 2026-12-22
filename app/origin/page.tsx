import { HorizontalRoom } from "../components/horizontal-room";
import type { Metadata } from "next";
import { GalleryLink } from "../components/gallery-transitions";

export const metadata: Metadata = {
  title: "Origin | કલાત્મક Mosaic",
  description: "The idea behind કલાત્મક Mosaic: a slow walk through art, emotion, and meaning.",
};

export default function OriginPage() {
  return (
    <main className="gallery-site origin-page gallery-subpage">
      <header className="gallery-header">
        <GalleryLink href="/" scroll={false} className="wordmark" aria-label="Return to Kalātmak Mosaic gallery"><span lang="gu" className="font-gujarati">કલાત્મક</span> <span>Mosaic<span className="brand-period">.</span></span></GalleryLink>
        <GalleryLink href="/" scroll={false} className="gallery-about">return to gallery</GalleryLink>
      </header>
      <HorizontalRoom>
      <article className="origin-story">
        <h1>origin</h1>
        <p className="origin-lead">A collection of images, emotions, and ideas, brought together like pieces of a mosaic.</p>
        <p>This space invites you to walk slowly through art, pausing before each work as you would in a gallery. Look beyond what is shown: a memory, a question, a feeling that stays.</p>
        <p>Meaning unfolds in the time you give it. Take your time. Find what speaks to you.</p>
        <span className="origin-signature"><span lang="gu" className="font-gujarati">કલાત્મક</span> Mosaic</span>
      </article>
      </HorizontalRoom>
    </main>
  );
}
