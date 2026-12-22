"use client";

import { useEffect, useRef, useState, type MouseEvent } from "react";

type CollectionEntry = { id: string; name: string };

export function SeriesIndex({ collections }: { collections: CollectionEntry[] }) {
  const disclosure = useRef<HTMLDetailsElement>(null);
  const trigger = useRef<HTMLElement>(null);

  const [currentId, setCurrentId] = useState<string | undefined>(collections[0]?.id);

  useEffect(() => {
    const room = disclosure.current?.closest("main")?.querySelector<HTMLElement>(".horizontal-room");
    const sections = room ? Array.from(room.querySelectorAll<HTMLElement>(".series-room")) : [];
    if (!room || !sections.length) return;

    let frame = 0;
    const updateCurrent = () => {
      frame = 0;
      const center = room.getBoundingClientRect().left + room.clientWidth / 2;
      const visible = sections.find((section) => section.getBoundingClientRect().right > center) ?? sections.at(-1);
      setCurrentId(visible?.id);
    };
    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(updateCurrent);
    };

    const resize = new ResizeObserver(schedule);
    resize.observe(room);
    room.addEventListener("scroll", schedule, { passive: true });
    schedule();
    return () => {
      cancelAnimationFrame(frame);
      resize.disconnect();
      room.removeEventListener("scroll", schedule);
    };
  }, []);

  function jumpToCover(event: MouseEvent<HTMLAnchorElement>, id: string) {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;

    const section = document.getElementById(id);
    const room = section?.closest<HTMLElement>(".horizontal-room");
    const cover = section?.querySelector<HTMLAnchorElement>(".series-room-cover");
    if (!section || !room || !cover) return;

    event.preventDefault();
    disclosure.current?.removeAttribute("open");
    cover.focus({ preventScroll: true });
    room.scrollTo({
      left: room.scrollLeft + section.getBoundingClientRect().left - room.getBoundingClientRect().left,
      behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth",
    });
  }

  return (
    <details ref={disclosure} className="series-index" onKeyDown={(event) => {
      if (event.key !== "Escape" || !disclosure.current?.open) return;
      event.preventDefault();
      disclosure.current.open = false;
      trigger.current?.focus();
    }}>
      <summary ref={trigger}>index</summary>
      <nav aria-label="Collection index" className="series-index-list">
        <ul>
          {collections.map(({ id, name }) => (
            <li key={id}>
              <a href={`#${id}`} aria-current={id === currentId ? "location" : undefined} onClick={(event) => jumpToCover(event, id)}>{name}</a>
            </li>
          ))}
        </ul>
      </nav>
    </details>
  );
}
