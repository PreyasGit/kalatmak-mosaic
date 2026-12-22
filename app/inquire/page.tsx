import type { Metadata } from "next";
import { GalleryLink } from "../components/gallery-transitions";
import { HorizontalRoom } from "../components/horizontal-room";
import { InquireRoom } from "./inquire-room";

export const metadata: Metadata = {
  title: "Inquire | કલાત્મક Mosaic",
  description: "Get in touch with Preyas Mistry about the work at કલાત્મક Mosaic.",
};

export default function InquirePage() {
  return (
    <main className="gallery-site gallery-subpage inquire-page">
      <header className="gallery-header">
        <GalleryLink href="/" scroll={false} className="wordmark" aria-label="Return to Kalātmak Mosaic gallery">
          <span lang="gu" className="font-gujarati">કલાત્મક</span>{" "}
          <span>Mosaic<span className="brand-period">.</span></span>
        </GalleryLink>
        <GalleryLink href="/" scroll={false} className="gallery-about">return to gallery</GalleryLink>
      </header>
      <HorizontalRoom>
        <InquireRoom />
      </HorizontalRoom>
    </main>
  );
}
