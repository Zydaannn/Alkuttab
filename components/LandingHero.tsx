import type { RefObject } from "react";
import { ChevronDown } from "lucide-react";
import AlkuttabLogo from "@/components/AlkuttabLogo";

export interface LandingHeroRefs {
  heroRef: RefObject<HTMLElement | null>;
  farLayerRef: RefObject<HTMLDivElement | null>;
  midLayerRef: RefObject<HTMLDivElement | null>;
  contentLayerRef: RefObject<HTMLDivElement | null>;
  veilLayerRef: RefObject<HTMLDivElement | null>;
}

/**
 * Lapisan 1 — Hero Alkuttab yang "Tenggelam" (sticky top-0 z-0).
 * Seluruh gerakan multi-layer dikendalikan langsung via refs dalam satu rAF loop
 * oleh LandingCinematicStage (0 setState saat scroll).
 */
export default function LandingHero({
  heroRef,
  farLayerRef,
  midLayerRef,
  contentLayerRef,
  veilLayerRef,
}: LandingHeroRefs) {
  return (
    <section
      ref={heroRef}
      aria-label="Pembuka Alkuttab"
      className="sticky top-0 z-0 flex h-[100svh] min-h-[92svh] flex-col items-center justify-center overflow-clip px-6"
    >
      {/* Lapisan Latar Jauh — Ornamen Geometris Islam & Roset Emas/Lapis (opasitas 0.11–0.13) */}
      <div
        ref={farLayerRef}
        aria-hidden="true"
        className="pointer-events-none absolute -inset-x-8 -inset-y-24 origin-center"
        style={{
          maskImage: "radial-gradient(ellipse 82% 74% at 50% 50%, #000 22%, transparent 88%)",
          WebkitMaskImage:
            "radial-gradient(ellipse 82% 74% at 50% 50%, #000 22%, transparent 88%)",
        }}
      >
        {/* Kisi berulang bintang delapan (Rub el Hizb) */}
        <svg
          aria-hidden="true"
          focusable="false"
          className="h-full w-full opacity-[0.11]"
          xmlns="http://www.w3.org/2000/svg"
        >
          <defs>
            <pattern
              id="hero-cinematic-star-grid"
              width="120"
              height="120"
              patternUnits="userSpaceOnUse"
            >
              <rect
                x="32"
                y="32"
                width="56"
                height="56"
                fill="none"
                stroke="#1B355C"
                strokeWidth="1"
              />
              <rect
                x="32"
                y="32"
                width="56"
                height="56"
                transform="rotate(45 60 60)"
                fill="none"
                stroke="#1B355C"
                strokeWidth="1"
              />
              <circle cx="60" cy="60" r="14" fill="none" stroke="#C9963B" strokeWidth="1" />
              <circle cx="60" cy="60" r="2.4" fill="#C9963B" />
              <path
                d="M60 0 V20.4 M60 99.6 V120 M0 60 H20.4 M99.6 60 H120"
                fill="none"
                stroke="#1B355C"
                strokeWidth="0.75"
              />
              <path
                d="M0 0 L14 14 M120 0 L106 14 M0 120 L14 106 M120 120 L106 106"
                fill="none"
                stroke="#C9963B"
                strokeWidth="0.95"
              />
            </pattern>
          </defs>
          <rect width="100%" height="100%" fill="url(#hero-cinematic-star-grid)" />
        </svg>

        {/* Roset bintang delapan halus terpusat di belakang kaligrafi */}
        <svg
          aria-hidden="true"
          focusable="false"
          viewBox="0 0 420 420"
          className="absolute left-1/2 top-1/2 h-[min(84vw,520px)] w-[min(84vw,520px)] -translate-x-1/2 -translate-y-1/2 opacity-[0.13]"
          xmlns="http://www.w3.org/2000/svg"
        >
          <circle cx="210" cy="210" r="196" fill="none" stroke="#C9963B" strokeWidth="1.2" />
          <circle
            cx="210"
            cy="210"
            r="178"
            fill="none"
            stroke="#1B355C"
            strokeWidth="0.95"
            strokeDasharray="4 7"
          />
          <rect
            x="92"
            y="92"
            width="236"
            height="236"
            fill="none"
            stroke="#C9963B"
            strokeWidth="1.3"
          />
          <rect
            x="92"
            y="92"
            width="236"
            height="236"
            transform="rotate(45 210 210)"
            fill="none"
            stroke="#1B355C"
            strokeWidth="1.3"
          />
          <rect
            x="132"
            y="132"
            width="156"
            height="156"
            transform="rotate(22.5 210 210)"
            fill="none"
            stroke="#C9963B"
            strokeWidth="0.85"
          />
          <circle cx="210" cy="210" r="102" fill="none" stroke="#C9963B" strokeWidth="1" />
        </svg>
      </div>

      {/* Lapisan Tengah — Bingkai & Aksen Manuskrip Tipis */}
      <div
        ref={midLayerRef}
        aria-hidden="true"
        className="pointer-events-none absolute inset-4 z-[1] sm:inset-8 lg:inset-11"
      >
        <div className="relative h-full w-full rounded-[1.5rem] border border-[#C9963B]/28 sm:rounded-[2rem]">
          <div className="absolute inset-2 rounded-[1.15rem] border border-[#1B355C]/12 sm:inset-2.5 sm:rounded-[1.6rem]" />

          {/* Ornamen sudut geometris 4 penjuru */}
          <svg
            aria-hidden="true"
            focusable="false"
            viewBox="0 0 36 36"
            className="absolute -left-px -top-px h-7 w-7 text-[#C9963B]/55 sm:h-9 sm:w-9"
          >
            <path d="M2 24 V6 Q2 2 6 2 H24" fill="none" stroke="currentColor" strokeWidth="1.5" />
            <path d="M8 18 V10 Q8 8 10 8 H18" fill="none" stroke="#1B355C" strokeOpacity="0.35" strokeWidth="1" />
          </svg>
          <svg
            aria-hidden="true"
            focusable="false"
            viewBox="0 0 36 36"
            className="absolute -right-px -top-px h-7 w-7 -scale-x-100 text-[#C9963B]/55 sm:h-9 sm:w-9"
          >
            <path d="M2 24 V6 Q2 2 6 2 H24" fill="none" stroke="currentColor" strokeWidth="1.5" />
            <path d="M8 18 V10 Q8 8 10 8 H18" fill="none" stroke="#1B355C" strokeOpacity="0.35" strokeWidth="1" />
          </svg>
          <svg
            aria-hidden="true"
            focusable="false"
            viewBox="0 0 36 36"
            className="absolute -bottom-px -left-px h-7 w-7 -scale-y-100 text-[#C9963B]/55 sm:h-9 sm:w-9"
          >
            <path d="M2 24 V6 Q2 2 6 2 H24" fill="none" stroke="currentColor" strokeWidth="1.5" />
            <path d="M8 18 V10 Q8 8 10 8 H18" fill="none" stroke="#1B355C" strokeOpacity="0.35" strokeWidth="1" />
          </svg>
          <svg
            aria-hidden="true"
            focusable="false"
            viewBox="0 0 36 36"
            className="absolute -bottom-px -right-px h-7 w-7 -scale-x-100 -scale-y-100 text-[#C9963B]/55 sm:h-9 sm:w-9"
          >
            <path d="M2 24 V6 Q2 2 6 2 H24" fill="none" stroke="currentColor" strokeWidth="1.5" />
            <path d="M8 18 V10 Q8 8 10 8 H18" fill="none" stroke="#1B355C" strokeOpacity="0.35" strokeWidth="1" />
          </svg>

          {/* Aksen garis sumbu tengah atas */}
          <div className="absolute left-1/2 top-0 flex -translate-x-1/2 -translate-y-1/2 items-center gap-2 bg-parchment px-3">
            <span className="h-1.5 w-1.5 rotate-45 bg-[#C9963B]/65" />
          </div>
        </div>
      </div>

      {/* Lapisan Konten Utama Hero — tenggelam mundur ke dalam saat scroll */}
      <div
        ref={contentLayerRef}
        className="relative z-10 flex h-full w-full origin-center flex-col items-center justify-center"
      >
        <div className="rise flex flex-col items-center text-center">
          <AlkuttabLogo size="hero" href={null} />

          <div aria-hidden="true" className="mt-6 flex items-center gap-3">
            <span className="h-px w-10 bg-brass/75 sm:w-14" />
            <span className="h-1.5 w-1.5 rotate-45 bg-brass" />
            <span className="h-px w-10 bg-brass/75 sm:w-14" />
          </div>

          <p className="mt-4 max-w-[34ch] text-balance text-sm font-medium tracking-wide text-ink-soft sm:text-base">
            Media interaktif <span className="font-semibold text-lapis">Maharah Kitabah</span>{" "}
            untuk belajar menulis bahasa Arab
          </p>
        </div>

        <a
          href="#manuskrip"
          aria-label="Gulir ke bawah untuk membuka manuskrip"
          className="absolute bottom-8 inline-flex min-h-11 flex-col items-center justify-center gap-1.5 px-4 text-xs font-medium tracking-wide text-ink-soft transition-colors hover:text-lapis"
        >
          <span>Gulir ke bawah</span>
          <ChevronDown className="animate-scroll-cue h-4 w-4 text-brass-deep" strokeWidth={1.8} />
        </a>
      </div>

      {/* Tirai Bayangan Tenggelam (Depth Veil) — naik dari opacity 0 ke 0.28 mengikuti progress */}
      <div
        ref={veilLayerRef}
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-20"
        style={{
          opacity: 0,
          background:
            "linear-gradient(180deg, #122440 0%, #1B355C 48%, #1E1B18 100%)",
        }}
      />
    </section>
  );
}
