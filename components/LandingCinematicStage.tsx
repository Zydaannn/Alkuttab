"use client";

import { useEffect, useRef, type ReactNode } from "react";
import LandingHero from "@/components/LandingHero";
import ManuscriptScrollHero from "@/components/ManuscriptScrollHero";

const DESKTOP_MIN_WIDTH = 768;

interface LandingCinematicStageProps {
  sequenceCount: number;
  children: ReactNode;
}

/**
 * Orkestrator "Sticky Sink + Curtain Reveal" untuk halaman beranda.
 * - Lapisan 1 (Hero): sticky top-0 z-0 dengan multi-layer parallax + depth veil.
 * - Lapisan 2 (Buku + Gerbang Masuk): relative z-10 naik menimpa Hero dengan sudut
 *   melengkung, border emas tipis, bayangan ke atas, serta scale masuk 0.97 -> 1.
 * - Aktif di Desktop & HP (tanpa blur di HP), 60fps via rAF + ref.style langsung,
 *   dan otomatis statis saat prefers-reduced-motion: reduce aktif.
 */
export default function LandingCinematicStage({
  sequenceCount,
  children,
}: LandingCinematicStageProps) {
  const heroRef = useRef<HTMLElement>(null);
  const farLayerRef = useRef<HTMLDivElement>(null);
  const midLayerRef = useRef<HTMLDivElement>(null);
  const contentLayerRef = useRef<HTMLDivElement>(null);
  const veilLayerRef = useRef<HTMLDivElement>(null);
  const curtainRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const heroEl = heroRef.current;
    const farEl = farLayerRef.current;
    const midEl = midLayerRef.current;
    const contentEl = contentLayerRef.current;
    const veilEl = veilLayerRef.current;
    const curtainEl = curtainRef.current;
    if (!heroEl || !farEl || !midEl || !contentEl || !veilEl || !curtainEl) return;

    const reducedMotionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    let scrollBound = false;
    let rafId = 0;
    let heroHeight = heroEl.offsetHeight || window.innerHeight || 1;
    let isDesktop = window.innerWidth >= DESKTOP_MIN_WIDTH;
    let lastProgress = -1;
    let lastIsDesktop = isDesktop;

    const resetStyles = () => {
      if (rafId) {
        cancelAnimationFrame(rafId);
        rafId = 0;
      }
      farEl.style.transform = "";
      farEl.style.willChange = "";
      midEl.style.transform = "";
      midEl.style.willChange = "";
      contentEl.style.transform = "";
      contentEl.style.opacity = "";
      contentEl.style.filter = "";
      contentEl.style.willChange = "";
      veilEl.style.opacity = "0";
      veilEl.style.willChange = "";
      curtainEl.style.setProperty("--book-entry-scale", "1");
      lastProgress = -1;
    };

    const applyFrame = () => {
      rafId = 0;
      const scrollY = Math.max(0, window.scrollY);
      const raw = heroHeight > 0 ? scrollY / heroHeight : 0;
      const progress = Math.min(1, Math.max(0, Math.round(raw * 1000) / 1000));

      if (progress === lastProgress && isDesktop === lastIsDesktop) return;
      lastProgress = progress;
      lastIsDesktop = isDesktop;

      // Lapisan Latar Jauh: bergerak berlawanan (-70px) + scale(1 -> 1.08)
      const farY = -progress * 70;
      const farScale = 1 + progress * 0.08;
      farEl.style.transform = `translate3d(0, ${farY.toFixed(2)}px, 0) scale(${farScale.toFixed(4)})`;

      // Lapisan Tengah (Bingkai Manuskrip): bergerak +35px
      const midY = progress * 35;
      midEl.style.transform = `translate3d(0, ${midY.toFixed(2)}px, 0)`;

      // Lapisan Konten Utama: tenggelam mundur (+72px, scale 1 -> 0.86, opacity 1 -> 0.15)
      const contentY = progress * 72;
      const contentScale = 1 - progress * 0.14;
      const contentOpacity = 1 - progress * 0.85;
      contentEl.style.transform = `translate3d(0, ${contentY.toFixed(2)}px, 0) scale(${contentScale.toFixed(4)})`;
      contentEl.style.opacity = contentOpacity.toFixed(3);
      contentEl.style.filter =
        isDesktop && progress > 0.005 ? `blur(${(progress * 3).toFixed(2)}px)` : "";

      // Tirai Bayangan Tenggelam (Depth Veil): opacity 0 -> 0.28
      veilEl.style.opacity = (progress * 0.28).toFixed(3);

      // Efek masuk halus kontainer awal buku (scale 0.97 -> 1 saat naik menimpa Hero)
      const bookScale = 0.97 + progress * 0.03;
      curtainEl.style.setProperty("--book-entry-scale", bookScale.toFixed(4));
    };

    const onScroll = () => {
      if (!rafId) {
        rafId = requestAnimationFrame(applyFrame);
      }
    };

    const syncMetricsAndMode = () => {
      heroHeight = heroEl.offsetHeight || window.innerHeight || 1;
      isDesktop = window.innerWidth >= DESKTOP_MIN_WIDTH;
      const shouldAnimate = !reducedMotionQuery.matches;

      if (shouldAnimate && !scrollBound) {
        farEl.style.willChange = "transform";
        midEl.style.willChange = "transform";
        contentEl.style.willChange = isDesktop
          ? "transform, opacity, filter"
          : "transform, opacity";
        veilEl.style.willChange = "opacity";
        window.addEventListener("scroll", onScroll, { passive: true });
        scrollBound = true;
        applyFrame();
      } else if (!shouldAnimate && scrollBound) {
        window.removeEventListener("scroll", onScroll);
        scrollBound = false;
        resetStyles();
      } else if (shouldAnimate && scrollBound) {
        contentEl.style.willChange = isDesktop
          ? "transform, opacity, filter"
          : "transform, opacity";
        applyFrame();
      } else {
        resetStyles();
      }
    };

    syncMetricsAndMode();
    window.addEventListener("resize", syncMetricsAndMode, { passive: true });
    reducedMotionQuery.addEventListener("change", syncMetricsAndMode);

    return () => {
      if (scrollBound) {
        window.removeEventListener("scroll", onScroll);
      }
      window.removeEventListener("resize", syncMetricsAndMode);
      reducedMotionQuery.removeEventListener("change", syncMetricsAndMode);
      resetStyles();
    };
  }, []);

  return (
    <>
      {/* Lapisan 1 — Hero Alkuttab yang "Tenggelam" (sticky top-0 z-0) */}
      <LandingHero
        heroRef={heroRef}
        farLayerRef={farLayerRef}
        midLayerRef={midLayerRef}
        contentLayerRef={contentLayerRef}
        veilLayerRef={veilLayerRef}
      />

      {/* Lapisan 2 — Panggung Buku & Konten Lanjutan yang "Naik Menimpa" (relative z-10) */}
      <div
        ref={curtainRef}
        id="manuskrip"
        className="relative z-10 rounded-t-[2rem] border-t border-[#C9963B]/35 bg-[#FAF5EB] shadow-[0_-24px_64px_rgba(27,53,92,0.18)] sm:rounded-t-[3rem]"
      >
        <ManuscriptScrollHero initialSequenceCount={sequenceCount} />
        {children}
      </div>
    </>
  );
}
