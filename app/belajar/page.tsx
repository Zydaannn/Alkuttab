"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowRight, BookMarked } from "lucide-react";
import AppShell from "@/components/AppShell";
import ChapterCard from "@/components/ChapterCard";
import EnergyBadge from "@/components/EnergyBadge";
import GuideModal from "@/components/GuideModal";
import { CHAPTERS } from "@/data/chapters";
import { GENERAL_VOCABULARY } from "@/data/general-vocabulary";
import { hasSeenGuide, markGuideSeen } from "@/lib/student";
import { useStudent } from "@/lib/useStudent";

const TOTAL_MUFRODAT =
  CHAPTERS.reduce((sum, ch) => sum + ch.mufrodat.length, 0) + GENERAL_VOCABULARY.length;

export default function BelajarPage() {
  const router = useRouter();
  const { student, loaded } = useStudent();
  const [guideOpen, setGuideOpen] = useState(false);

  useEffect(() => {
    if (!loaded) return;
    if (!student) {
      router.replace("/");
      return;
    }
    if (!hasSeenGuide()) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setGuideOpen(true);
    }
  }, [loaded, student, router]);

  const closeGuide = () => {
    markGuideSeen();
    setGuideOpen(false);
  };

  if (!loaded || !student) {
    return <div className="min-h-svh" aria-busy="true" />;
  }

  return (
    <AppShell
      activeSection="beranda"
      onOpenGuide={() => setGuideOpen(true)}
      topRight={<EnergyBadge value={student.energy} />}
    >
      <div className="rise">
        <h1 className="text-balance text-3xl font-bold leading-tight text-lapis sm:text-4xl">
          Halo, {student.name}.
          <span className="block font-semibold text-ink-soft">Bab mana hari ini?</span>
        </h1>
        <div aria-hidden className="mt-5 h-px w-24 bg-brass" />
      </div>

      {/* 3 Kartu Bab */}
      <ul
        className="rise mt-10 grid gap-4 md:grid-cols-3 md:items-stretch md:gap-5"
        style={{ animationDelay: "120ms" }}
      >
        {CHAPTERS.map((c) => (
          <li key={c.id} className="flex">
            <div className="w-full">
              <ChapterCard chapter={c} variant="book" />
            </div>
          </li>
        ))}
      </ul>

      {/* 1 Kartu Lebar: Kamus Saku (المُعْجَمُ) */}
      <div className="rise mt-5" style={{ animationDelay: "180ms" }}>
        <Link
          href="/kamus"
          className="paper group relative block overflow-hidden transition-[transform,box-shadow,border-color] duration-300 ease-[var(--ease-out-expo)] hover:-translate-y-0.5 hover:border-brass hover:shadow-[var(--shadow-paper-lift)] active:translate-y-0"
        >
          {/* Punggung buku emas kuningan di tepi kanan */}
          <span
            aria-hidden
            className="absolute inset-y-0 right-0 w-3 rounded-r-[13px]"
            style={{
              background:
                "linear-gradient(90deg, rgb(0 0 0 / 0.12), transparent 40%), #C9963B",
              boxShadow: "-1px 0 0 rgb(27 53 92 / 0.35) inset",
            }}
          />

          <div className="relative flex flex-col gap-5 px-6 py-6 pr-9 sm:flex-row sm:items-center sm:justify-between sm:px-7 sm:py-7 sm:pr-10">
            <div className="flex items-center gap-4">
              <span
                aria-hidden
                className="grid h-16 w-16 shrink-0 place-items-center rounded-full text-lapis"
                style={{
                  background:
                    "radial-gradient(circle at 35% 30%, #fffaf0 0%, #f4e7cd 70%, #ecdcbc 100%)",
                  boxShadow:
                    "0 0 0 1px rgb(201 150 59 / 0.55), 0 0 0 5px rgb(250 245 235), 0 0 0 6px rgb(201 150 59 / 0.28), 0 6px 12px -6px rgb(27 53 92 / 0.35)",
                }}
              >
                <BookMarked className="h-7 w-7" strokeWidth={1.55} />
              </span>

              <div>
                <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
                  <h2
                    lang="ar"
                    dir="rtl"
                    className="font-calligraphy text-3xl font-bold leading-loose text-lapis sm:text-4xl"
                  >
                    المُعْجَمُ
                  </h2>
                  <span className="text-sm font-bold text-terracotta-deep">
                    Kamus Saku
                  </span>
                </div>
                <p className="mt-0.5 max-w-[54ch] text-sm leading-relaxed text-ink-soft">
                  Kamus pegangan lintas bab dan kosakata umum lengkap dengan pencarian instan dan
                  audio pelafalan ({TOTAL_MUFRODAT} kata tersedia).
                </p>
              </div>
            </div>

            <span className="inline-flex min-h-11 shrink-0 items-center justify-center gap-2 self-start rounded-full bg-lapis px-5 text-xs font-semibold text-parchment transition-colors group-hover:bg-lapis-deep sm:self-center">
              Buka Kamus
              <ArrowRight className="h-4 w-4" strokeWidth={2.2} />
            </span>
          </div>
        </Link>
      </div>

      <GuideModal open={guideOpen} onClose={closeGuide} />
    </AppShell>
  );
}
