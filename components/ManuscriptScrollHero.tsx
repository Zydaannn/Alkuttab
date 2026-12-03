"use client";

import { useEffect, useRef } from "react";
import { useAssetsStatus } from "@/lib/useAssetsStatus";

const FALLBACK_SRC = "/hero-kitab.jpg";
const frameSrc = (i: number) => `/sequence/frame-${String(i).padStart(3, "0")}.webp`;

interface ManuscriptScrollHeroProps {
  /** Jumlah frame sequence yang terdeteksi dari server agar tidak ada jeda fallback. */
  initialSequenceCount?: number;
}

/**
 * Babak 2 — Full Scroll Animasi 3D Manuskrip.
 * - Jika /public/sequence/frame-001.webp dst. tersedia, kanvas memutar urutan
 *   frame secara halus mengikuti pergerakan scroll pengguna.
 * - Jika belum tersedia, menampilkan gambar statis /hero-kitab.jpg dengan
 *   parallax/scale halus tanpa error 404.
 * - Warna latar studio krem diselaraskan dengan tepi frame video + radial edge
 *   mask halus agar menyatu 100% tanpa garis kotak.
 */
export default function ManuscriptScrollHero({
  initialSequenceCount,
}: ManuscriptScrollHeroProps) {
  const assets = useAssetsStatus();
  const sequenceCount =
    typeof initialSequenceCount === "number"
      ? initialSequenceCount
      : assets.ready
        ? assets.sequenceCount
        : 0;
  const useSequence = sequenceCount > 1;

  const trackRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const framesRef = useRef<HTMLImageElement[]>([]);
  const progressRef = useRef(0);
  const lastFrameRef = useRef(-1);

  const drawFrame = (p: number, force = false) => {
    const canvas = canvasRef.current;
    const imgs = framesRef.current;
    if (!canvas || !imgs.length) return;

    let idx = Math.min(imgs.length - 1, Math.max(0, Math.round(p * (imgs.length - 1))));
    while (idx > 0 && !imgs[idx]?.complete) idx--;
    const im = imgs[idx];
    if (!im?.complete || !im.naturalWidth) return;
    if (!force && idx === lastFrameRef.current) return;

    lastFrameRef.current = idx;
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

  // Preload urutan frame .webp secara bertahap (frame 1 dahulu, lalu batch 4) agar ramah Wi-Fi kelas
  useEffect(() => {
    if (!useSequence) return;
    let alive = true;
    const imgs: HTMLImageElement[] = Array.from({ length: sequenceCount }, () => new Image());
    framesRef.current = imgs;
    lastFrameRef.current = -1;

    const BATCH_SIZE = 4;
    let nextIndex = 1; // 0-based; index 0 = frame-001.webp

    const loadBatch = () => {
      if (!alive || nextIndex >= sequenceCount) return;
      const end = Math.min(sequenceCount, nextIndex + BATCH_SIZE);
      let remaining = end - nextIndex;

      const onOneDone = () => {
        remaining -= 1;
        if (remaining === 0 && alive) {
          drawFrame(progressRef.current, false);
          window.setTimeout(loadBatch, 24);
        }
      };

      for (let i = nextIndex; i < end; i++) {
        const im = imgs[i];
        im.decoding = "async";
        im.onload = onOneDone;
        im.onerror = onOneDone;
        im.src = frameSrc(i + 1);
      }
      nextIndex = end;
    };

    const first = imgs[0];
    first.decoding = "async";
    first.onload = () => {
      if (!alive) return;
      drawFrame(progressRef.current, true);
      loadBatch();
    };
    first.onerror = () => {
      if (alive) loadBatch();
    };
    first.src = frameSrc(1);

    return () => {
      alive = false;
      framesRef.current = [];
    };
  }, [useSequence, sequenceCount]);

  // Sinkronisasi scroll -> progres kanvas / parallax
  useEffect(() => {
    const track = trackRef.current;
    if (!track) return;
    let raf = 0;

    const update = (force = false) => {
      raf = 0;
      const rect = track.getBoundingClientRect();
      const range = rect.height - window.innerHeight;
      const p = range > 0 ? Math.min(1, Math.max(0, -rect.top / range)) : 0;
      progressRef.current = p;
      track.style.setProperty("--p", p.toFixed(4));
      if (useSequence) drawFrame(p, force);
    };

    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(() => update(false));
    };

    const sizeCanvas = () => {
      const canvas = canvasRef.current;
      if (!canvas) return;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const r = canvas.getBoundingClientRect();
      canvas.width = Math.max(1, Math.round(r.width * dpr));
      canvas.height = Math.max(1, Math.round(r.height * dpr));
      update(true);
    };

    sizeCanvas();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", sizeCanvas);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", sizeCanvas);
      if (raf) cancelAnimationFrame(raf);
    };
  }, [useSequence]);

  const sequenceMask =
    "radial-gradient(ellipse 48% 46% at 50% 51%, #000 58%, rgb(0 0 0 / 0.78) 74%, rgb(0 0 0 / 0.25) 89%, transparent 99%)";
  const fallbackMask =
    "radial-gradient(ellipse 50% 50% at 50% 50%, #000 70%, rgb(0 0 0 / 0.55) 86%, transparent 99%)";

  return (
    <section
      ref={trackRef}
      aria-label="Animasi manuskrip Alkuttab"
      className="relative rounded-t-[2rem] sm:rounded-t-[3rem]"
      style={{
        height: useSequence ? "340svh" : "165svh",
        ["--p" as string]: 0,
        background: useSequence
          ? "linear-gradient(180deg, #faf5eb 0%, #f3e4ce 8%, #efe0c8 50%, #f2e3cc 90%, #faf5eb 100%)"
          : undefined,
      }}
    >
      <div className="sticky top-0 flex h-svh items-center justify-center overflow-hidden">
        {useSequence ? (
          /* Pencahayaan studio hangat menyamai gradasi kiri-bawah ke kanan-atas frame video */
          <div
            aria-hidden
            className="pointer-events-none absolute inset-0"
            style={{
              background:
                "radial-gradient(ellipse 85% 75% at 22% 82%, rgb(252 241 226 / 0.72), transparent 65%), radial-gradient(ellipse 75% 70% at 84% 18%, rgb(225 205 178 / 0.55), transparent 65%)",
            }}
          />
        ) : (
          <div
            aria-hidden
            className="ornament-lattice pointer-events-none absolute inset-0"
            style={{
              maskImage: "radial-gradient(ellipse 80% 70% at 50% 45%, #000 20%, transparent 90%)",
              WebkitMaskImage:
                "radial-gradient(ellipse 80% 70% at 50% 45%, #000 20%, transparent 90%)",
            }}
          />
        )}

        {useSequence ? (
          <div
            className="relative aspect-video w-[min(100vw,1220px)] max-h-[88svh] origin-center"
            style={{
              transform: "scale(var(--book-entry-scale, 1))",
              willChange: "transform",
              WebkitMaskImage: sequenceMask,
              maskImage: sequenceMask,
            }}
          >
            <canvas
              ref={canvasRef}
              role="img"
              aria-label="Kitab manuskrip terbuka dengan pena kaligrafi"
              className="h-full w-full"
            />
          </div>
        ) : (
          <div
            className="relative aspect-square w-[min(108vw,74svh)] sm:w-[min(86vw,70svh)]"
            style={{
              transform:
                "translate3d(0, calc(var(--p) * -3.5%), 0) scale(calc(var(--book-entry-scale, 1) + var(--p) * 0.09))",
              willChange: "transform",
              WebkitMaskImage: fallbackMask,
              maskImage: fallbackMask,
              mixBlendMode: "multiply",
            }}
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={FALLBACK_SRC}
              alt="Kitab manuskrip terbuka dengan pena kaligrafi"
              className="h-full w-full object-contain"
              draggable={false}
              fetchPriority="high"
            />
          </div>
        )}
      </div>
    </section>
  );
}
