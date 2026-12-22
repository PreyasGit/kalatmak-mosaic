"use client";
import { useEffect, useRef, type ReactNode } from "react";

export function HorizontalRoom({ children }: { children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const room = ref.current;
    if (!room) return;
    const wheel = (event: WheelEvent) => {
      if (event.ctrlKey || Math.abs(event.deltaX) >= Math.abs(event.deltaY)) return;
      event.preventDefault();
      room.scrollLeft += event.deltaY * (event.deltaMode === 1 ? 16 : event.deltaMode === 2 ? room.clientWidth : 1);
    };
    room.addEventListener("wheel", wheel, { passive: false });
    return () => room.removeEventListener("wheel", wheel);
  }, []);
  return <div ref={ref} className="route-motion horizontal-room" tabIndex={0} role="region" aria-label="Explore horizontally">{children}</div>;
}
