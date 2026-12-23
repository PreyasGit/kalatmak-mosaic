"use client";

import { createTimeline } from "animejs";
import { useEffect, useRef } from "react";
import { useRoomSettled } from "../components/gallery-transitions";

export function InquireRoom() {
  const roomSettled = useRoomSettled();
  const projectorRef = useRef<HTMLDivElement>(null);
  const inscriptionRef = useRef<HTMLDivElement>(null);
  const copyRef = useRef<HTMLDivElement>(null);
  const dustRef = useRef<HTMLCanvasElement>(null);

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
    const canvas = dustRef.current;
    const inscription = inscriptionRef.current;
    const wall = canvas?.parentElement;
    if (!wall || !canvas || !inscription) return;

    const context = canvas.getContext("2d");
    if (!context) return;

    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    let width = 0;
    let height = 0;
    let zone = { cx: 0, cy: 0, rx: 180, ry: 150 };
    let frame = 0;
    let lastTime = 0;

    // Dust motes parameterized in beam coordinates (t along projector->wall, s across beam width).
    type Mote = {
      t: number;
      s: number;
      radius: number;
      alpha: number;
      speedT: number;
      driftS: number;
      swayFreq: number;
      phase: number;
      soft: number;
    };

    const motes: Mote[] = Array.from({ length: 130 }, (_, index) => {
      const seed = (index + 1) * 1.61803398875;
      const frac = (multiplier: number) => ((Math.sin(seed * multiplier) + 1) * 0.5);
      const tier = index < 75 ? 0 : index < 110 ? 1 : 2;
      return {
        t: 0.08 + frac(11.3) * 0.96,
        s: (frac(23.7) - 0.5) * 1.75,
        radius: tier === 0 ? 0.25 + frac(31.1) * 0.28 : tier === 1 ? 0.52 + frac(41.9) * 0.32 : 0.9 + frac(53.3) * 0.55,
        alpha: tier === 0 ? 0.38 + frac(61.7) * 0.3 : tier === 1 ? 0.18 + frac(71.3) * 0.16 : 0.07 + frac(83.9) * 0.07,
        speedT: (tier === 0 ? 0.01 : tier === 1 ? 0.017 : 0.024) * (0.75 + frac(97.1) * 0.5),
        driftS: (frac(103.3) - 0.5) * (tier === 0 ? 0.012 : 0.02),
        swayFreq: 0.35 + frac(113.7) * 0.55,
        phase: frac(127.9) * Math.PI * 2,
        soft: tier === 0 ? 0.04 : tier === 1 ? 0.35 : 1.0,
      };
    });

    const measure = () => {
      const wallBounds = wall.getBoundingClientRect();
      const textBounds = inscription.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = Math.max(1, wallBounds.width);
      height = Math.max(1, wallBounds.height);
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      context.setTransform(dpr, 0, 0, dpr, 0, 0);

      const textWidth = Math.max(140, textBounds.width);
      const textHeight = Math.max(120, textBounds.height);
      zone = {
        cx: textBounds.left - wallBounds.left + textWidth * 0.5,
        cy: textBounds.top - wallBounds.top + textHeight * 0.54,
        rx: textWidth * 0.96,
        ry: textHeight * 1.05,
      };
    };

    const rays = [
      // Softer, wider ambient shafts
      { offsetX: -0.22, offsetY: -0.2, width: 0.2, length: 1.55, alpha: 0.011, midStop: 0.42, midAlpha: 0.28, phase: 0.4 },
      { offsetX: -0.02, offsetY: -0.06, width: 0.25, length: 1.7, alpha: 0.015, midStop: 0.42, midAlpha: 0.28, phase: 1.9 },
      { offsetX: 0.14, offsetY: 0.08, width: 0.18, length: 1.48, alpha: 0.01, midStop: 0.42, midAlpha: 0.28, phase: 3.3 },
      // Narrower, slightly crisper streaks for realistic variation
      { offsetX: -0.11, offsetY: -0.13, width: 0.055, length: 1.62, alpha: 0.017, midStop: 0.62, midAlpha: 0.44, phase: 2.5 },
      { offsetX: 0.06, offsetY: -0.01, width: 0.045, length: 1.66, alpha: 0.016, midStop: 0.64, midAlpha: 0.46, phase: 4.1 },
      { offsetX: -0.16, offsetY: 0.12, width: 0.065, length: 1.44, alpha: 0.012, midStop: 0.58, midAlpha: 0.4, phase: 5.2 },
    ];

    const draw = (time: number) => {
      const dt = lastTime ? Math.min((time - lastTime) / 1000, 0.05) : 0;
      lastTime = time;
      const elapsed = time / 1000;

      context.clearRect(0, 0, width, height);

      // Feathered + crisper volumetric rays entering from below-right toward the projected text.
      const sourceX = Math.min(width + 40, zone.cx + zone.rx * 0.72);
      const sourceY = height + 40;
      for (const ray of rays) {
        const targetX = zone.cx + ray.offsetX * zone.rx;
        const targetY = zone.cy + ray.offsetY * zone.ry;
        const dx = targetX - sourceX;
        const dy = targetY - sourceY;
        const angle = Math.atan2(dy, dx);
        const radius = Math.hypot(dx, dy) * ray.length * 0.56;
        const thickness = zone.ry * ray.width;
        const breath = motion.matches ? 1 : 0.92 + 0.08 * Math.sin(elapsed * 0.42 + ray.phase);
        const rayAlpha = ray.alpha * breath;

        context.save();
        context.translate((sourceX + targetX) * 0.5, (sourceY + targetY) * 0.5);
        context.rotate(angle);
        context.scale(1, thickness / Math.max(1, radius));
        const rayGradient = context.createRadialGradient(0, 0, 0, 0, 0, radius);
        rayGradient.addColorStop(0, `rgba(255, 245, 222, ${rayAlpha})`);
        rayGradient.addColorStop(ray.midStop, `rgba(248, 228, 188, ${rayAlpha * ray.midAlpha})`);
        rayGradient.addColorStop(1, "rgba(248, 228, 188, 0)");
        context.fillStyle = rayGradient;
        context.beginPath();
        context.arc(0, 0, radius, 0, Math.PI * 2);
        context.fill();
        context.restore();
      }

      const axisX = zone.cx - sourceX;
      const axisY = zone.cy - sourceY;
      const axisLen = Math.max(1, Math.hypot(axisX, axisY));
      const perpX = -axisY / axisLen;
      const perpY = axisX / axisLen;
      const coneScale = Math.max(zone.rx, zone.ry);

      for (const mote of motes) {
        if (!motion.matches && dt > 0) {
          mote.t += mote.speedT * dt;
          mote.s += (mote.driftS + Math.sin(elapsed * mote.swayFreq + mote.phase) * 0.018) * dt;
          if (mote.t > 1.06) mote.t = 0.06;
          if (mote.s < -0.95) mote.s = 0.95;
          if (mote.s > 0.95) mote.s = -0.95;
        }

        // Strict beam-corridor mask: dust is only illuminated inside the cone between projector and text.
        const lateralGlow = Math.exp(-mote.s * mote.s * 3.4);
        const startFade = Math.min(1, Math.max(0, (mote.t - 0.06) / 0.16));
        const endFade = Math.min(1, Math.max(0, (1.06 - mote.t) / 0.18));
        const beamGlow = lateralGlow * startFade * endFade;
        const flicker = 0.85 + 0.15 * Math.sin(elapsed * (mote.swayFreq * 1.7) + mote.phase);
        const alpha = mote.alpha * beamGlow * flicker;
        if (alpha < 0.008) continue;

        const beamHalfWidth = (0.16 + 0.34 * mote.t) * coneScale;
        const x = sourceX + axisX * mote.t + perpX * mote.s * beamHalfWidth;
        const y = sourceY + axisY * mote.t + perpY * mote.s * beamHalfWidth;
        const outer = mote.radius * (1 + mote.soft * 1.35);
        const gradient = context.createRadialGradient(x, y, 0, x, y, outer);
        gradient.addColorStop(0, `rgba(255, 247, 226, ${alpha})`);
        gradient.addColorStop(0.45, `rgba(248, 228, 188, ${alpha * 0.45})`);
        gradient.addColorStop(1, "rgba(248, 228, 188, 0)");
        context.fillStyle = gradient;
        context.beginPath();
        context.arc(x, y, outer, 0, Math.PI * 2);
        context.fill();
      }

      if (!motion.matches && !document.hidden) {
        frame = requestAnimationFrame(draw);
      } else {
        frame = 0;
      }
    };

    const start = () => {
      cancelAnimationFrame(frame);
      lastTime = 0;
      if (motion.matches) draw(0);
      else if (!document.hidden) frame = requestAnimationFrame(draw);
    };

    const onVisibility = () => {
      if (document.hidden) {
        cancelAnimationFrame(frame);
        frame = 0;
        lastTime = 0;
      } else {
        start();
      }
    };

    const observer = new ResizeObserver(() => {
      measure();
      if (motion.matches) draw(0);
    });
    measure();
    observer.observe(wall);
    observer.observe(inscription);
    start();
    motion.addEventListener("change", start);
    document.addEventListener("visibilitychange", onVisibility);

    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
      motion.removeEventListener("change", start);
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, []);

  useEffect(() => {
    const projector = projectorRef.current;
    const copy = copyRef.current;
    const dust = dustRef.current;
    if (!roomSettled || !projector || !copy || !dust) return;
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
      .add(dust, {
        opacity: { from: 0, to: 1, duration: 190, ease: "out(2)" },
        filter: [
          { from: "brightness(1.22)", to: "brightness(1.22)", duration: 290 },
          { to: "brightness(.86)", duration: 220, ease: "inOutSine" },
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
          <div ref={inscriptionRef} className="inquire-inscription">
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
      <canvas ref={dustRef} className="inquire-dust" aria-hidden="true" />
    </section>
  );
}
