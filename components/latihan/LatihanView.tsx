"use client";

import { useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { ClipboardCheck, PenLine, type LucideIcon } from "lucide-react";
import AppShell from "@/components/AppShell";
import EnergyBadge from "@/components/EnergyBadge";
import GuideModal from "@/components/GuideModal";
import QuizTab from "@/components/chapter/QuizTab";
import KhatBoard from "@/components/latihan/KhatBoard";
import { CHAPTERS } from "@/data/chapters";
import { markGuideSeen } from "@/lib/student";
import { useStudent } from "@/lib/useStudent";

type LatihanTabId = "kuis" | "papan-khat";

interface TabDef {
  id: LatihanTabId;
  arabic: string;
  label: string;
  icon: LucideIcon;
}

const LATIHAN_TABS: TabDef[] = [
  { id: "kuis", arabic: "التَّدْرِيبَاتُ", label: "Kuis", icon: ClipboardCheck },
  { id: "papan-khat", arabic: "لَوْحَةُ الخَطِّ", label: "Papan Khat", icon: PenLine },
];

function parseTab(raw: string | null): LatihanTabId {
  return raw === "papan-khat" ? "papan-khat" : "kuis";
}

export default function LatihanView() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { student, loaded } = useStudent();

  const activeChapters = CHAPTERS.filter((c) => c.status === "active");
  const [selectedSlug, setSelectedSlug] = useState(
    activeChapters[0]?.slug ?? CHAPTERS[0]?.slug ?? "hiwayati"
  );
  const tabFromUrl = parseTab(searchParams.get("tab"));
  const [activeTab, setActiveTab] = useState<LatihanTabId>(tabFromUrl);
  const [guideOpen, setGuideOpen] = useState(false);

  useEffect(() => {
    setActiveTab(tabFromUrl);
  }, [tabFromUrl]);

  useEffect(() => {
    if (loaded && !student) {
      router.replace("/");
    }
  }, [loaded, student, router]);

  const selectTab = (next: LatihanTabId) => {
    setActiveTab(next);
    const params = new URLSearchParams(searchParams.toString());
    if (next === "kuis") {
      params.delete("tab");
    } else {
      params.set("tab", next);
    }
    const qs = params.toString();
    router.replace(qs ? `/latihan?${qs}` : "/latihan", { scroll: false });
  };

  if (!loaded || !student) {
    return <div className="min-h-svh" aria-busy="true" />;
  }

  const chapter =
    activeChapters.find((c) => c.slug === selectedSlug) ??
    activeChapters[0] ??
    CHAPTERS[0];

  return (
    <AppShell
      activeSection="latihan"
      onOpenGuide={() => setGuideOpen(true)}
      topRight={<EnergyBadge value={student.energy} />}
    >
      <header className="rise">
        <div className="flex flex-wrap items-baseline justify-between gap-3">
          <div>
            <h1 className="text-3xl font-bold leading-tight text-lapis sm:text-4xl">
              Latihan Kitabah
            </h1>
            <p className="mt-1.5 max-w-[58ch] text-sm leading-relaxed text-ink-soft sm:text-base">
              Asah kemampuan menulis Arab lewat kuis 5 indikator dan papan tulis khat.
            </p>
          </div>
          {chapter && (
            <span
              lang="ar"
              dir="rtl"
              className="rounded-xl border border-rule bg-ivory px-4 py-1 font-calligraphy text-2xl font-bold leading-loose text-lapis"
            >
              {chapter.titleArabic}
            </span>
          )}
        </div>
        <div aria-hidden className="mt-4 h-px w-24 bg-brass" />
      </header>

      {/* Pemilih bab otomatis tampil bila nanti ada lebih dari 1 bab aktif */}
      {activeChapters.length > 1 && (
        <div className="mt-6 flex flex-wrap gap-2" aria-label="Pilih bab latihan">
          {activeChapters.map((ch) => {
            const current = ch.slug === chapter?.slug;
            return (
              <button
                key={ch.id}
                type="button"
                onClick={() => setSelectedSlug(ch.slug)}
                className={`min-h-11 rounded-full border px-4 transition-colors ${
                  current
                    ? "border-lapis bg-lapis text-parchment"
                    : "border-rule bg-ivory text-lapis hover:border-brass"
                }`}
              >
                <span lang="ar" dir="rtl" className="text-2xl font-bold leading-loose">
                  {ch.titleArabic}
                </span>
              </button>
            );
          })}
        </div>
      )}

      {/* 2 Tab Khusus Latihan: Kuis & Papan Khat */}
      <div
        role="tablist"
        aria-label="Jenis latihan"
        className="mt-8 grid grid-cols-2 gap-3 sm:inline-flex"
      >
        {LATIHAN_TABS.map((tab) => {
          const Icon = tab.icon;
          const selected = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              id={`latihan-tab-${tab.id}`}
              role="tab"
              type="button"
              aria-selected={selected}
              aria-controls={`latihan-panel-${tab.id}`}
              onClick={() => selectTab(tab.id)}
              className={`flex min-h-14 flex-col items-center justify-center rounded-xl border px-5 py-2 transition-all sm:min-w-44 ${
                selected
                  ? "border-lapis bg-lapis text-parchment shadow-sm"
                  : "border-rule bg-ivory text-lapis hover:border-brass"
              }`}
            >
              <span
                lang="ar"
                dir="rtl"
                className="font-calligraphy text-2xl font-bold leading-loose"
              >
                {tab.arabic}
              </span>
              <span
                className={`-mt-1 inline-flex items-center gap-1.5 text-xs font-semibold ${
                  selected ? "text-brass" : "text-ink-soft"
                }`}
              >
                <Icon className="h-3.5 w-3.5" strokeWidth={1.9} />
                {tab.label}
              </span>
            </button>
          );
        })}
      </div>

      <div
        id={`latihan-panel-${activeTab}`}
        role="tabpanel"
        aria-labelledby={`latihan-tab-${activeTab}`}
        className="mt-6"
      >
        {activeTab === "kuis" && chapter && (
          <QuizTab chapterId={chapter.id} questions={chapter.quiz} />
        )}

        {activeTab === "papan-khat" && chapter && <KhatBoard words={chapter.mufrodat} />}
      </div>

      <GuideModal
        open={guideOpen}
        onClose={() => {
          markGuideSeen();
          setGuideOpen(false);
        }}
      />
    </AppShell>
  );
}
