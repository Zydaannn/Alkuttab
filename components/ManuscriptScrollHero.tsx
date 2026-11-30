"use client";

import { useEffect, useRef } from "react";
import { useAssetsStatus } from "@/lib/useAssetsStatus";

const FALLBACK_SRC = "/hero-kitab.jpg";
const frameSrc = (i: number) => `/sequence/frame-${String(i).padStart(3, "0")}.webp`;

/**
 * Hero manuskrip. Dua mode:
 *  - Sequence: bila /public/sequence/frame-001.webp dst. ada, kanvas memutar
 *    frame mengikuti scroll.
 *  - Fallback: gambar statis hero-kitab dengan parallax/scale halus.
 * Keduanya dilebur ke latar perkamen lewat radial edge blend.
 * Ketersediaan sequence ditanyakan lewat /api/assets-status agar tidak ada 404.
 */
export default function ManuscriptScrollHero() {
  const { sequenceCount, ready } = useAssetsStatus();
  const trackRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const framesRef = useRef<HTMLImageElement[]>([]);
  const useSequence = ready && sequenceCount > 1;

  // Preload sequence
  useEffect(() => {
    if (!useSequence) return;
    const imgs: HTMLImageElement[] = [];
    for (let i = 1; i <= sequenceCount; i++) {
      const im = new Image();
      im.decoding = "async";
      im.src = frameSrc(i);
      imgs.push(im);
    }
    framesRef.current = imgs;
    return () => {
      framesRef.current = [];
    };
  }, [useSequence, sequenceCount]);

  // Scroll progress → CSS var (+ canvas frame)
  useEffect(() => {
    const track = trackRef.current;
    if (!track) return;
    let raf = 0;
    let lastFrame = -1;

    const draw = (p: number) => {
      const canvas = canvasRef.current;
      const imgs = framesRef.current;
      if (!canvas || !imgs.length) return;
      let idx = Math.min(imgs.length - 1, Math.floor(p * imgs.length));
      // pakai frame terdekat yang sudah termuat
      while (idx > 0 && !imgs[idx].complete) idx--;
      const im = imgs[idx];
      if (!im?.complete || !im.naturalWidth || idx === lastFrame) return;
      lastFrame = idx;
      const ctx = canvas.getContext("2d");
      if (!ctx) return;
      const cw = canvas.width;
      const ch = canvas.height;
      const s = Math.min(cw / im.naturalWidth, ch / im.naturalHeight);
      const w = im.naturalWidth * s;
      const h = im.naturalHeight * s;
      ctx.clearRect(0, 0, cw, ch);
      ctx.drawImage(im, (cw - w) / 2, (ch - h) / 2, w, h);
    };

    const update = () => {
      raf = 0;
      const rect = track.getBoundingClientRect();
      const range = rect.height - window.innerHeight;
      const p = range > 0 ? Math.min(1, Math.max(0, -rect.top / range)) : 0;
      track.style.setProperty("--p", p.toFixed(4));
      draw(p);
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };

    const sizeCanvas = () => {
      const canvas = canvasRef.current;
      if (!canvas) return;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const r = canvas.getBoundingClientRect();
      canvas.width = Math.max(1, Math.round(r.width * dpr));
      canvas.height = Math.max(1, Math.round(r.height * dpr));
      lastFrame = -1;
      update();
    };

    update();
    sizeCanvas();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", sizeCanvas);
    const t = window.setInterval(() => (lastFrame = -1), 600); // redraw saat frame baru termuat
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", sizeCanvas);
      window.clearInterval(t);
      if (raf) cancelAnimationFrame(raf);
    };
  }, [useSequence]);

  const mask =
    "radial-gradient(ellipse 50% 50% at 50% 50%, #000 70%, rgb(0 0 0 / 0.55) 86%, transparent 99%)";

  return (
    <div
      ref={trackRef}
      className="relative"
      style={{ height: useSequence ? "320svh" : "165svh", ["--p" as string]: 0 }}
    >
      <div className="sticky top-0 flex h-svh items-center justify-center overflow-hidden">
        {/* ornamen geometris samar */}
        <div
          aria-hidden
          className="ornament-lattice absolute inset-0"
          style={{
            maskImage: "radial-gradient(ellipse 80% 70% at 50% 45%, #000 20%, transparent 90%)",
            WebkitMaskImage:
              "radial-gradient(ellipse 80% 70% at 50% 45%, #000 20%, transparent 90%)",
          }}
        />

        <div className="rise relative -mt-6 flex flex-col items-center sm:-mt-2">
          <div
            className="relative aspect-square w-[min(112vw,74svh)] sm:w-[min(88vw,70svh)]"
            style={{
              transform:
                "translate3d(0, calc(var(--p) * -3.5%), 0) scale(calc(1 + var(--p) * 0.09))",
              willChange: "transform",
              WebkitMaskImage: mask,
              maskImage: mask,
              mixBlendMode: "multiply",
            }}
          >
            {useSequence ? (
              <canvas
                ref={canvasRef}
                role="img"
                aria-label="Kitab manuskrip terbuka dengan pena kaligrafi"
                className="h-full w-full"
              />
            ) : (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={FALLBACK_SRC}
                alt="Kitab manuskrip terbuka dengan pena kaligrafi"
                className="h-full w-full object-contain"
                draggable={false}
                fetchPriority="high"
              />
            )}
          </div>

          <p
            className="absolute bottom-[7%] max-w-[22ch] text-balance text-center text-[0.95rem] leading-snug text-ink-soft sm:bottom-[4%] sm:text-base"
            style={{ opacity: "calc(1 - var(--p) * 2.4)" }}
          >
            Menulis Arab dengan tangan, selangkah demi selangkah.
          </p>
        </div>
      </div>
    </div>
  );
}
