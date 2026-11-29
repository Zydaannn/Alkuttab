"use client";

import { useEffect, useState } from "react";
import {
  BookOpenCheck,
  HelpCircle,
  Play,
  Sparkles,
  Swords,
  X,
  Zap,
} from "lucide-react";
import { hasSeenGuide, markGuideSeen } from "@/lib/student";

const VIDEO_PATH = "/videos/panduan-alkuttab.mp4";

const FALLBACK_STEPS = [
  {
    step: "1",
    title: "Pelajari Materi & Mufrodat",
    description:
      "Baca kosakata berharakat, dengarkan pelafalan audio lokal, dan latih tulisanmu di Papan Khat.",
    icon: BookOpenCheck,
    bg: "bg-[#159A8C]/10 text-[#0F5C52]",
  },
  {
    step: "2",
    title: "Kerjakan Kuis & Panen Energi",
    description:
      "Jawab soal 5 indikator Maharah Kitabah untuk mengumpulkan koin Energi sebagai modal bermain.",
    icon: Zap,
    bg: "bg-[#FBBF24]/20 text-[#92400E]",
  },
  {
    step: "3",
    title: "Duel Tim di Jisr Al-Kalam",
    description:
      "Gunakan Energimu untuk membangun jembatan menuju Oasis bersama tim dan menangkan duel cepat!",
    icon: Swords,
    bg: "bg-[#F46A5B]/15 text-[#B91C1C]",
  },
];

interface OnboardingModalProps {
  autoOpen?: boolean;
}

export function OnboardingModal({ autoOpen = true }: OnboardingModalProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [hasVideo, setHasVideo] = useState(false);

  useEffect(() => {
    let active = true;

    if (autoOpen && !hasSeenGuide()) {
      setIsOpen(true);
    }

    // Cek otomatis apakah file video .mp4 Remotion sudah tersedia di /public/videos/
    fetch(VIDEO_PATH, { method: "HEAD" })
      .then((res) => {
        if (active && res.ok) {
          setHasVideo(true);
        }
      })
      .catch(() => {
        if (active) setHasVideo(false);
      });

    return () => {
      active = false;
    };
  }, [autoOpen]);

  const handleClose = () => {
    markGuideSeen();
    setIsOpen(false);
  };

  return (
    <>
      {/* Tombol Ikon ? (Panduan) — selalu dapat diakses kapan saja, minimal 44x44px */}
      <button
        type="button"
        onClick={() => setIsOpen(true)}
        aria-label="Buka Panduan Alkuttab"
        title="Panduan Alkuttab"
        className="fixed right-4 top-4 z-40 flex h-11 w-11 items-center justify-center rounded-full border border-[#E8E2D5] bg-white text-[#0F5C52] shadow-md transition hover:scale-105 hover:border-[#159A8C] hover:bg-[#FAF6F0] active:scale-95"
      >
        <HelpCircle className="h-5 w-5" />
      </button>

      {isOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="onboarding-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#0F5C52]/50 p-4 backdrop-blur-xs"
        >
          <div className="relative w-full max-w-lg overflow-hidden rounded-3xl border border-[#E8E2D5] bg-white shadow-2xl">
            {/* Header */}
            <div className="flex items-center justify-between bg-gradient-to-r from-[#159A8C] to-[#0F5C52] px-6 py-4 text-white">
              <div className="flex items-center gap-2.5">
                <Sparkles className="h-5 w-5 text-[#FBBF24]" />
                <h2 id="onboarding-title" className="text-lg font-bold">
                  Panduan Singkat Alkuttab
                </h2>
              </div>
              <button
                type="button"
                onClick={handleClose}
                aria-label="Tutup panduan"
                className="flex h-11 w-11 items-center justify-center rounded-full text-white/90 transition hover:bg-white/15"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {/* Konten: Video Remotion jika tersedia, atau Fallback 3 Langkah */}
            <div className="p-6">
              {hasVideo ? (
                <div className="space-y-4">
                  <div className="overflow-hidden rounded-2xl border border-[#E8E2D5] bg-black">
                    <video
                      src={VIDEO_PATH}
                      controls
                      autoPlay
                      playsInline
                      onError={() => setHasVideo(false)}
                      className="aspect-video w-full"
                    />
                  </div>
                  <div className="flex items-center justify-between gap-3">
                    <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[#1F2937]/70">
                      <Play className="h-3.5 w-3.5 text-[#159A8C]" />
                      Video Panduan Alkuttab
                    </span>
                    <button
                      type="button"
                      onClick={handleClose}
                      className="min-h-11 rounded-xl bg-[#159A8C] px-5 py-2.5 text-sm font-bold text-white transition hover:bg-[#0F5C52]"
                    >
                      Lewati &amp; Mulai
                    </button>
                  </div>
                </div>
              ) : (
                <div className="space-y-4">
                  <p className="text-sm text-[#1F2937]/80">
                    Selamat datang di{" "}
                    <span className="font-bold text-[#0F5C52]">Alkuttab</span>!
                    Ikuti 3 langkah seru berikut untuk belajar{" "}
                    <em>Maharah Kitabah</em>:
                  </p>

                  <div className="space-y-3">
                    {FALLBACK_STEPS.map((item) => {
                      const Icon = item.icon;
                      return (
                        <div
                          key={item.step}
                          className="flex items-start gap-3.5 rounded-2xl border border-[#E8E2D5] bg-[#FAF6F0]/70 p-3.5"
                        >
                          <div
                            className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${item.bg}`}
                          >
                            <Icon className="h-5 w-5" />
                          </div>
                          <div>
                            <h3 className="text-sm font-bold text-[#1F2937]">
                              {item.step}. {item.title}
                            </h3>
                            <p className="mt-0.5 text-xs leading-relaxed text-[#1F2937]/75">
                              {item.description}
                            </p>
                          </div>
                        </div>
                      );
                    })}
                  </div>

                  <button
                    type="button"
                    onClick={handleClose}
                    className="mt-2 min-h-12 w-full rounded-2xl bg-[#159A8C] px-5 py-3 text-sm font-bold text-white shadow-sm transition hover:bg-[#0F5C52] active:scale-[0.99]"
                  >
                    Siap Belajar!
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </>
  );
}
