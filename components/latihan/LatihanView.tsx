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
import { useChapterMaterials } from "@/lib/useChapterMaterials";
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
  const babFromUrl = searchParams.get("bab");
  const initialSlug =
    activeChapters.find((c) => c.slug === babFromUrl)?.slug ??
    activeChapters[0]?.slug ??
    CHAPTERS[0]?.slug ??
    "hiwayati";
  const [selectedSlug, setSelectedSlug] = useState(initialSlug);
  const tabFromUrl = parseTab(searchParams.get("tab"));
  const [activeTab, setActiveTab] = useState<LatihanTabId>(tabFromUrl);
  const [guideOpen, setGuideOpen] = useState(false);

  // Soal bawaan langsung tampil; soal tambahan guru bergabung realtime di belakangnya.
  const resolvedSlug =
    activeChapters.find((c) => c.slug === selectedSlug)?.slug ??
    activeChapters[0]?.slug ??
    CHAPTERS[0]?.slug ??
    "hiwayati";
  const { merged: mergedMaterials } = useChapterMaterials(resolvedSlug, student?.classCode);

  useEffect(() => {
    setActiveTab(tabFromUrl);
  }, [tabFromUrl]);

  useEffect(() => {
    if (babFromUrl && activeChapters.some((c) => c.slug === babFromUrl)) {
      setSelectedSlug(babFromUrl);
    }
  }, [babFromUrl, activeChapters]);

  const selectChapter = (slug: string) => {
    setSelectedSlug(slug);
    const params = new URLSearchParams(searchParams.toString());
    params.set("bab", slug);
    const qs = params.toString();
    router.replace(qs ? `/latihan?${qs}` : "/latihan", { scroll: false });
  };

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
      <header className="rise flex flex-wrap items-center justify-between gap-3">
        <div
          role="tablist"
          aria-label="Jenis latihan"
          className="grid w-full grid-cols-2 gap-2.5 sm:inline-flex sm:w-auto"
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
                className={`flex min-h-13 items-center justify-center gap-2.5 rounded-xl border px-4 py-1.5 transition-all sm:min-w-44 ${
                  selected
                    ? "border-lapis bg-lapis text-parchment shadow-sm"
                    : "border-rule bg-ivory text-lapis hover:border-brass"
                }`}
              >
                <Icon
                  className={`h-4 w-4 shrink-0 ${selected ? "text-brass" : "text-ink-soft"}`}
                  strokeWidth={1.9}
                />
                <span className="flex flex-col items-start leading-none">
                  <span
                    lang="ar"
                    dir="rtl"
                    className="font-calligraphy text-2xl font-bold leading-loose"
                  >
                    {tab.arabic}
                  </span>
                  <span
                    className={`-mt-2 text-[0.7rem] font-semibold ${
                      selected ? "text-brass" : "text-ink-soft"
                    }`}
                  >
                    {tab.label}
                  </span>
                </span>
              </button>
            );
          })}
        </div>

        {chapter && (
          <div className="hidden items-center gap-2.5 sm:flex">
            <span className="text-xs font-semibold text-ink-soft">Materi aktif</span>
            <span
              lang="ar"
              dir="rtl"
              className="rounded-xl border border-brass/50 bg-ivory px-3.5 py-0.5 font-calligraphy text-2xl font-bold leading-loose text-lapis"
            >
              {chapter.titleArabic}
            </span>
          </div>
        )}
      </header>

      {/* Pemilih bab latihan (Bab 1, Bab 2, Bab 3) */}
      {activeChapters.length > 1 && (
        <div
          role="group"
          aria-label="Pilih bab latihan"
          className="mt-4 flex flex-wrap items-center gap-2"
        >
          {activeChapters.map((ch) => {
            const current = ch.slug === chapter?.slug;
            return (
              <button
                key={ch.id}
                type="button"
                aria-pressed={current}
                onClick={() => selectChapter(ch.slug)}
                className={`inline-flex min-h-11 items-center gap-2 rounded-full border px-3.5 py-1 transition-colors ${
                  current
                    ? "border-lapis bg-lapis text-parchment shadow-xs"
                    : "border-rule bg-ivory text-lapis hover:border-brass"
                }`}
              >
                <span
                  className={`rounded-full px-2 py-0.5 text-[0.7rem] font-bold ${
                    current ? "bg-brass text-lapis-deep" : "bg-parchment text-brass-deep"
                  }`}
                >
                  Bab {ch.number}
                </span>
                <span lang="ar" dir="rtl" className="text-2xl font-bold leading-loose">
                  {ch.titleArabic}
                </span>
              </button>
            );
          })}
        </div>
      )}

      <div
        id={`latihan-panel-${activeTab}`}
        role="tabpanel"
        aria-labelledby={`latihan-tab-${activeTab}`}
        className="mt-5"
      >
        {activeTab === "kuis" && chapter && (
          <QuizTab key={chapter.id} chapterId={chapter.id} questions={mergedMaterials.quiz} />
        )}

        {activeTab === "papan-khat" && chapter && (
          <KhatBoard key={chapter.id} words={mergedMaterials.mufrodat} />
        )}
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
