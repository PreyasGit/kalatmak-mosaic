"use client";

import type { CSSProperties } from "react";

import { ArtworkLabel } from "./components/artwork-label";
import { useEffect, useRef, useState } from "react";
import { animate } from "animejs";
import { GalleryLink } from "./components/gallery-transitions";
import { readGalleryPosition, rememberGalleryPosition } from "@/lib/gallery-position";
import Image from "next/image";

import { featuredArtworks as artworks } from "@/lib/artworks";

export default function Page() {
  const journeyRef = useRef<HTMLElement>(null);
  const sceneRef = useRef<HTMLDivElement>(null);
  const extentRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const positionRef = useRef<number | null>(null);
  const [pastFirstArtwork, setPastFirstArtwork] = useState(false);
  const pastFirstRef = useRef(false);
  const returningToEntranceRef = useRef(false);
  const goToEntrance = () => {
    const journey = journeyRef.current;
    if (!journey) return;
    returningToEntranceRef.current = true;
    journey.scrollTo({ left: 0,
      behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth" });
  };

  useEffect(() => {
    const journey = journeyRef.current;
    const track = trackRef.current;
    const scene = sceneRef.current;
    if (!journey || !track || !scene) return;
    const preference = window.matchMedia("(prefers-reduced-motion: reduce)");
    let cleanup = () => {};
    const savedPosition = readGalleryPosition();
    let restored = false;

    const setup = () => {
      cleanup();
      journey.dataset.enhanced = "true";
      let firstArtworkEnd = Infinity;
      let travel = 0;
      let current = 0;
      let frame = 0;
      let lastTime = 0;
      let restoreFrame = 0;
      let movement: ReturnType<typeof animate> | undefined;
      const render = (time: number) => {
        const target = Math.max(0, Math.min(travel, journey.scrollLeft / 1.25));
        const delta = lastTime ? Math.min(time - lastTime, 64) : 16;
        lastTime = time;
        current = preference.matches ? target : current + (target - current) * (1 - Math.exp(-delta / 100));
        if (Math.abs(target - current) < 0.1) current = target;
        if (current === 0 && target === 0) returningToEntranceRef.current = false;
        const pastFirst = returningToEntranceRef.current || current >= firstArtworkEnd;
        if (pastFirstRef.current !== pastFirst) {
          pastFirstRef.current = pastFirst;
          setPastFirstArtwork(pastFirst);
        }
        positionRef.current = travel ? current / travel : 0;
        movement?.seek(travel ? current / travel * 1000 : 0);
        frame = current !== target ? requestAnimationFrame(render) : 0;
        if (!frame) lastTime = 0;
      };
      const schedule = () => { if (!frame) frame = requestAnimationFrame(render); };
      const measure = () => {
        movement?.revert();
        const figures = track.querySelectorAll<HTMLElement>(".artwork");
        const firstWidth = figures[0]?.offsetWidth ?? 0;
        const lastWidth = figures[figures.length - 1]?.offsetWidth ?? 0;
        track.style.paddingLeft = `${Math.max(0, (window.innerWidth - firstWidth) / 2)}px`;
        track.style.paddingRight = `${Math.max(0, (window.innerWidth - lastWidth) / 2)}px`;
        travel = Math.max(0, track.scrollWidth - window.innerWidth);
        const first = track.querySelector<HTMLElement>(".artwork");
        firstArtworkEnd = first ? first.offsetLeft + first.offsetWidth : Infinity;
        if (extentRef.current) extentRef.current.style.width = `${window.innerWidth + travel * 1.25}px`;
        scene.style.width = `${track.scrollWidth}px`;
        movement = animate(scene, { x: { from: 0, to: -travel }, duration: 1000, autoplay: false, ease: "linear" });
        if (savedPosition && !restored) {
          restored = true;
          // Wait for Next.js to reveal the route before restoring its scroll extent.
          restoreFrame = requestAnimationFrame(() => {
            restoreFrame = requestAnimationFrame(() => {
              current = savedPosition.progress === null || savedPosition.width === window.innerWidth
                ? Math.max(0, Math.min(travel, savedPosition.y / 1.25))
                : savedPosition.progress * travel;
              journey.scrollTo({ left: current * 1.25, behavior: "instant" });
              movement?.seek(travel ? current / travel * 1000 : 0);
              schedule();
            });
          });
          return;
        }
        schedule();
      };
      // Keep the same eased camera, driven by a real horizontal scroll surface.
      const onScroll = () => schedule();
      measure();
      const resize = () => measure();
      const wheel = (event: WheelEvent) => {
        if (event.ctrlKey || Math.abs(event.deltaX) >= Math.abs(event.deltaY)) return;
        event.preventDefault();
        journey.scrollLeft += event.deltaY * (event.deltaMode === 1 ? 16 : event.deltaMode === 2 ? journey.clientWidth : 1);
      };
      journey.addEventListener("wheel", wheel, { passive: false });
      journey.addEventListener("scroll", onScroll, { passive: true });
      window.addEventListener("resize", resize);
      cleanup = () => {
        cancelAnimationFrame(frame);
        cancelAnimationFrame(restoreFrame);
        journey.removeEventListener("scroll", onScroll);
        journey.removeEventListener("wheel", wheel);
        window.removeEventListener("resize", resize);
        movement?.revert();
        delete journey.dataset.enhanced;
        extentRef.current?.style.removeProperty("width");
        scene.style.removeProperty("width");
        track.style.removeProperty("padding-left");
        track.style.removeProperty("padding-right");
      };
    };
    setup();
    preference.addEventListener("change", setup);
    return () => { cleanup(); preference.removeEventListener("change", setup); };
  }, []);

  return (
    <main className="gallery-site">
      <a className="skip-link" href="#collection">Skip to artworks</a>
      <section id="collection" ref={journeyRef} className="gallery-journey" aria-label="Walk through the collection" tabIndex={0}>
        <div ref={extentRef} className="gallery-scroll-extent" aria-hidden="true" />
        <div className="gallery-room">
          <header className="gallery-header">
            <a href="#collection" onClick={goToEntrance} className="wordmark" aria-label="Kalātmak Mosaic home"><span lang="gu" className="font-gujarati">કલાત્મક</span> <span>Mosaic<span className="brand-period">.</span></span></a>

            <nav className="gallery-header-nav" aria-label="Gallery navigation">
              <div className="gallery-nav-pair">
                <GalleryLink href="/series" beforeNavigate={() => rememberGalleryPosition(positionRef.current, journeyRef.current?.scrollLeft ?? 0)}>series</GalleryLink>
                <GalleryLink href="/inquire" beforeNavigate={() => rememberGalleryPosition(positionRef.current, journeyRef.current?.scrollLeft ?? 0)}>inquire</GalleryLink>
              </div>
              <GalleryLink href="/origin" beforeNavigate={() => rememberGalleryPosition(positionRef.current, journeyRef.current?.scrollLeft ?? 0)}>origin</GalleryLink>
            </nav>
          </header>
          <button type="button" className="gallery-entrance" hidden={!pastFirstArtwork} onClick={goToEntrance}>go to entrance</button>


          <div className="route-motion gallery-route-motion">
          <div className="gallery-scene" ref={sceneRef}>
          <div className="wall-track" ref={trackRef}>
            {artworks.map((artwork, index) => (
              <figure key={artwork.src} className={`artwork artwork-${index + 1}`} data-label-side={artwork.labelSide} data-art-ratio={artwork.width / artwork.height} style={{ "--art-ratio": artwork.width / artwork.height } as CSSProperties}>
                <div className="artwork-frame"><div className="artwork-mat"><Image src={`/artworks/${artwork.src}`} alt={artwork.alt} width={artwork.width} height={artwork.height} sizes="(max-width: 700px) 180px, 26vw" preload={index === 0} className="artwork-image" /></div></div>
                <ArtworkLabel artwork={artwork} />
              </figure>
            ))}
          </div>

          </div>
          </div>

        </div>
      </section>

    </main>
  );
}
