"use client";

import { createContext, useContext, useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { waapi } from "animejs";

type Destination = "/" | "/inquire" | "/origin" | "/series" | `/series/${string}`;
type Navigate = (href: Destination, scroll: boolean, beforeNavigate?: () => void) => void;
const NavigationContext = createContext<Navigate | null>(null);
const RoomSettledContext = createContext(true);

export function useRoomSettled() {
  return useContext(RoomSettledContext);
}

function excludeHeader(curtain: HTMLDivElement) {
  const header = document.querySelector("main .gallery-header");
  const bottom = Math.max(0, header?.getBoundingClientRect().bottom ?? 0);
  curtain.style.clipPath = `inset(${Math.ceil(bottom)}px 0 0 0)`;
}

export function GalleryTransitions({ children }: { children: ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const previousPath = useRef(pathname);
  const [roomEntry, setRoomEntry] = useState({ pathname, settled: true });
  if (roomEntry.pathname !== pathname) {
    setRoomEntry({ pathname, settled: false });
  }
  const curtainRef = useRef<HTMLDivElement>(null);
  const animationsRef = useRef<ReturnType<typeof waapi.animate>[]>([]);
  const busyRef = useRef(false);
  const directionRef = useRef(1);
  const timeoutRef = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);

  const clear = () => {
    animationsRef.current.forEach((animation) => animation.revert());
    animationsRef.current = [];
    busyRef.current = false;
    delete document.documentElement.dataset.galleryRoutePending;
    clearTimeout(timeoutRef.current);
    const curtain = curtainRef.current;
    if (curtain) {
      curtain.replaceChildren();
      curtain.style.removeProperty("opacity");
      curtain.style.removeProperty("pointer-events");
    }
  };

  useEffect(() => {
    if (previousPath.current === pathname) return;
    const previousRoute = previousPath.current;
    previousPath.current = pathname;
    clearTimeout(timeoutRef.current);
    let active = true;
    const finish = () => {
      if (!active) return;
      clear();
      setRoomEntry((entry) => entry.pathname === pathname ? { pathname, settled: true } : entry);
    };
    const curtain = curtainRef.current;
    if (!curtain) { finish(); return; }
    let frame = 0;
    // Restore the gallery's camera before its content enters the viewport.
    frame = requestAnimationFrame(() => {
      frame = requestAnimationFrame(() => {
        if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
          finish();
          return;
        }
        const incoming = document.querySelector<HTMLElement>("main .route-motion");
        if (!incoming) { finish(); return; }
        const direction = busyRef.current ? directionRef.current : pathname === "/" || (pathname === "/series" && previousRoute.startsWith("/series/")) ? -1 : 1;
        const distance = busyRef.current ? document.documentElement.clientWidth : 32;
        const duration = busyRef.current ? 820 : 420;
        excludeHeader(curtain);
        delete document.documentElement.dataset.galleryRoutePending;
        if (busyRef.current) {
          animationsRef.current.push(waapi.animate(curtain, {
            // Animate transform directly: WAAPI x uses CSS variables and stays on the main thread.
            transform: ["translate3d(0, 0, 0)", `translate3d(${-direction * distance}px, 0, 0)`],
            duration, ease: "inOutSine",
          }));
        }
        animationsRef.current.push(waapi.animate(incoming, {
          transform: [`translate3d(${direction * distance}px, 0, 0)`, "translate3d(0, 0, 0)"],
          duration, ease: "inOutSine", onComplete: finish,
        }));
      });
    });
    return () => {
      active = false;
      cancelAnimationFrame(frame);
    };
  }, [pathname]);

  useEffect(() => {
    // Warm the rooms reachable from the current navigation.
    const destinations = pathname === "/" ? ["/origin", "/series", "/inquire"]
      : pathname.startsWith("/series/") ? ["/", "/series"] : ["/"];
    destinations.forEach((destination) => router.prefetch(destination));
  }, [pathname, router]);

  useEffect(() => () => clear(), []);

  const navigate: Navigate = (href, scroll, beforeNavigate) => {
    if (busyRef.current || href === pathname) return;
    beforeNavigate?.();
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches || !curtainRef.current) {
      router.push(href, { scroll });
      return;
    }
    const curtain = curtainRef.current;
    const source = document.querySelector<HTMLElement>("main .gallery-room") ?? document.querySelector<HTMLElement>("main.gallery-subpage");
    if (!source) { router.push(href, { scroll }); return; }
    const bounds = source.getBoundingClientRect();
    // Retain a non-interactive visual copy while Next.js changes the route.
    const snapshot = source.cloneNode(true) as HTMLElement;
    const header = snapshot.querySelector<HTMLElement>("header");
    if (header) header.style.visibility = "hidden";
    snapshot.querySelectorAll(".gallery-edge-nav, .gallery-hall-label, .gallery-entrance, .skip-link, .series-directory-anchor").forEach((element) => element.remove());
    snapshot.removeAttribute("id");
    snapshot.querySelectorAll("[id]").forEach((element) => element.removeAttribute("id"));
    Object.assign(snapshot.style, {
      position: "absolute", top: `${bounds.top}px`, left: "0", width: `${bounds.width}px`, height: `${bounds.height}px`, margin: "0",
    });
    if (source.classList.contains("gallery-room")) {
      const wall = document.createElement("section");
      wall.className = "gallery-journey";
      if (source.closest(".gallery-journey")?.hasAttribute("data-enhanced")) wall.dataset.enhanced = "true";
      wall.append(snapshot);
      curtain.replaceChildren(wall);
    } else {
      curtain.replaceChildren(snapshot);
    }
    // cloneNode does not copy scroll offsets; keep the outgoing room at its visible position.
    const sourceRooms = source.querySelectorAll<HTMLElement>(".horizontal-room");
    snapshot.querySelectorAll<HTMLElement>(".horizontal-room").forEach((room, index) => {
      room.scrollLeft = sourceRooms[index]?.scrollLeft ?? 0;
    });
    excludeHeader(curtain);
    curtain.style.opacity = "1";
    curtain.style.pointerEvents = "auto";
    busyRef.current = true;
    document.documentElement.dataset.galleryRoutePending = "true";
    directionRef.current = href === "/" || (href === "/series" && pathname.startsWith("/series/")) ? -1 : 1;
    timeoutRef.current = setTimeout(clear, 8000);
    router.push(href, { scroll });
  };

  return (
    <NavigationContext.Provider value={navigate}>
      <div className="gallery-shared-wall origin-wall" aria-hidden="true"><div className="wall-light" /></div>
      <div className="gallery-pages">
        <RoomSettledContext.Provider value={roomEntry.pathname === pathname && roomEntry.settled}>
          {children}
        </RoomSettledContext.Provider>
      </div>
      <div ref={curtainRef} className="gallery-route-curtain gallery-site" aria-hidden="true" inert />
    </NavigationContext.Provider>
  );
}

export function GalleryLink({ href, scroll = true, beforeNavigate, children, ...props }: {
  href: Destination;
  scroll?: boolean;
  beforeNavigate?: () => void;
  children: ReactNode;
  className?: string;
  style?: CSSProperties;
  "aria-label"?: string;
}) {
  const navigate = useContext(NavigationContext);
  const pathname = usePathname();
  return <Link href={href} scroll={scroll} {...props} onNavigate={(event) => {
    if (!navigate || href.split("#", 1)[0] === pathname) { beforeNavigate?.(); return; }
    event.preventDefault();
    navigate(href, scroll, beforeNavigate);
  }}>{children}</Link>;
}
