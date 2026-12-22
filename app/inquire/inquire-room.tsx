"use client";

import { createTimeline } from "animejs";
import { useEffect, useRef } from "react";
import { useRoomSettled } from "../components/gallery-transitions";

export function InquireRoom() {
  const roomSettled = useRoomSettled();
  const projectorRef = useRef<HTMLDivElement>(null);
  const copyRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const projector = projectorRef.current;
    const room = projector?.closest<HTMLElement>(".horizontal-room");
    if (!projector || !room) return;

    const alignPlaster = () => {
      const projectorBounds = projector.getBoundingClientRect();
      // Subtract the room's horizontal travel so the same pits line up at rest.
      const x = projectorBounds.left - room.getBoundingClientRect().left;
      projector.style.setProperty("--projection-plaster-position", `${-x}px ${-projectorBounds.top}px`);
    };
    const observer = new ResizeObserver(alignPlaster);
    alignPlaster();
    observer.observe(room);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const projector = projectorRef.current;
    const copy = copyRef.current;
    if (!roomSettled || !projector || !copy) return;
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const sequence = createTimeline({ autoplay: false });
    sequence
      .add(projector, {
        opacity: { from: 0, to: 1, duration: 145, ease: "out(2)" },
        filter: [
          { from: "brightness(1.16)", to: "brightness(1.16)", duration: 290 },
          { to: "brightness(.89)", duration: 220, ease: "inOutSine" },
          { to: "brightness(1)", duration: 305, ease: "inOutSine" },
        ],
      }, 0)
      .add(copy, {
        opacity: { from: 0, to: 1, duration: 85, ease: "out(2)" },
        filter: { from: "blur(2px)", to: "blur(.18px)", duration: 555, ease: "out(3)" },
      }, 18);

    const play = () => {
      if (motion.matches) sequence.complete();
      else sequence.play();
    };
    const restore = (event: PageTransitionEvent) => {
      if (event.persisted && !motion.matches) sequence.restart();
    };
    play();
    motion.addEventListener("change", play);
    window.addEventListener("pageshow", restore);
    return () => {
      sequence.revert();
      motion.removeEventListener("change", play);
      window.removeEventListener("pageshow", restore);
    };
  }, [roomSettled]);

  return (
    <section className="inquire-room" aria-labelledby="inquire-title">
      <div className="inquire-wall">
        <div ref={projectorRef} className="inquire-projector">
          <div className="inquire-inscription">
            <div ref={copyRef} className="inquire-projected-copy">
              <h1 id="inquire-title">inquire</h1>
              <p className="inquire-invitation">A work stayed with you?<br />Tell me about it.</p>
              <p className="inquire-artist">Preyas Mistry</p>
              <address className="inquire-contact">
                <a href="mailto:preyas.coffee@gmail.com">preyas.coffee@gmail.com</a>
                <a href="https://preyas-portfolio.vercel.app/">my another side</a>
                <a href="https://www.instagram.com/preyas.coffee/">@preyas.coffee</a>
              </address>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
