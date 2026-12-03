"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Layers,
  Lock,
  type LucideIcon,
} from "lucide-react";
import AppShell from "@/components/AppShell";
import EnergyBadge from "@/components/EnergyBadge";
import GuideModal from "@/components/GuideModal";
import MufrodatTab from "@/components/chapter/MufrodatTab";
import PatternsTab from "@/components/chapter/PatternsTab";
import type { ChapterData } from "@/data/chapters";
import { markGuideSeen } from "@/lib/student";
import { useChapterMaterials } from "@/lib/useChapterMaterials";
import { useStudent } from "@/lib/useStudent";

export type ChapterTabId = "mufrodat" | "pola";

interface TabDef {
  id: ChapterTabId;
  arabic: string;
  label: string;
  icon: LucideIcon;
}

const CHAPTER_TABS: TabDef[] = [
  { id: "mufrodat", arabic: "المُفْرَدَاتُ", label: "Mufrodat", icon: BookOpen },
  { id: "pola", arabic: "التَّرَاكِيبُ", label: "Pola Kalimat", icon: Layers },
];

function parseTab(raw: string | null): ChapterTabId {
  return raw === "pola" ? "pola" : "mufrodat";
}

interface Props {
  chapter: ChapterData;
}

export default function ChapterView({ chapter }: Props) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { student, loaded } = useStudent();

  const tabFromUrl = parseTab(searchParams.get("tab"));
  const [activeTab, setActiveTab] = useState<ChapterTabId>(tabFromUrl);
  const [guideOpen, setGuideOpen] = useState(false);

  // Materi bawaan langsung tampil; materi tambahan guru bergabung realtime di belakangnya.
  const { merged } = useChapterMaterials(chapter.slug, student?.classCode);

  useEffect(() => {
    setActiveTab(tabFromUrl);
  }, [tabFromUrl]);

  useEffect(() => {
    if (loaded && !student) {
      router.replace("/");
    }
  }, [loaded, student, router]);

  const selectTab = (next: ChapterTabId) => {
    setActiveTab(next);
    const params = new URLSearchParams(searchParams.toString());
    if (next === "mufrodat") {
      params.delete("tab");
    } else {
      params.set("tab", next);
    }
    const qs = params.toString();
    router.replace(qs ? `/bab/${chapter.slug}?${qs}` : `/bab/${chapter.slug}`, {
      scroll: false,
    });
  };

  if (!loaded || !student) {
    return <div className="min-h-svh" aria-busy="true" />;
  }

  const isLocked = chapter.status !== "active";

  return (
    <AppShell
      activeSection="beranda"
      onOpenGuide={() => setGuideOpen(true)}
      topRight={<EnergyBadge value={student.energy} />}
    >
      <div className="mb-5">
        <Link
          href="/belajar"
          className="inline-flex min-h-11 items-center gap-1.5 text-sm font-semibold text-ink-soft transition-colors hover:text-lapis"
        >
          <ArrowLeft className="h-4 w-4" strokeWidth={2} />
          Daftar Bab
        </Link>
      </div>

      {/* Header Bab Editorial */}
      <header className="rise">
        <h1
          lang="ar"
          dir="rtl"
          className="font-calligraphy text-4xl font-bold leading-loose text-lapis sm:text-5xl"
        >
          {chapter.titleArabic}
        </h1>
        <p className="mt-1 max-w-[60ch] text-sm leading-relaxed text-ink-soft sm:text-base">
          {chapter.description}
        </p>
        <div aria-hidden className="mt-4 h-px w-24 bg-brass" />
      </header>

      {isLocked ? (
        <section className="paper mt-8 px-6 py-12 text-center sm:px-10">
          <span
            className="mx-auto grid h-16 w-16 place-items-center rounded-full text-brass-deep"
            style={{
              background: "radial-gradient(circle at 35% 30%, #fffaf0, #f1e2c4)",
              boxShadow:
                "0 0 0 1px rgb(201 150 59 / 0.55), 0 0 0 5px #faf5eb, 0 0 0 6px rgb(201 150 59 / 0.28)",
            }}
          >
            <Lock className="h-7 w-7" strokeWidth={1.6} />
          </span>
          <h2 className="mt-5 text-xl font-bold text-lapis">Bab Ini Segera Hadir</h2>
          <p className="mx-auto mt-2 max-w-[44ch] text-sm leading-relaxed text-ink-soft">
            Materi untuk bab ini sedang dipersiapkan. Silakan pelajari bab yang sudah aktif
            terlebih dahulu.
          </p>
          <Link href="/belajar" className="btn-terracotta mt-7">
            Kembali ke Beranda
          </Link>
        </section>
      ) : (
        <>
          {/* 2 Tab Internal Murni Materi: Mufrodat & Pola Kalimat */}
          <div
            role="tablist"
            aria-label="Materi bab"
            className="mt-8 grid grid-cols-2 gap-3 sm:inline-flex"
          >
            {CHAPTER_TABS.map((tab) => {
              const Icon = tab.icon;
              const selected = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  id={`chapter-tab-${tab.id}`}
                  role="tab"
                  type="button"
                  aria-selected={selected}
                  aria-controls={`chapter-panel-${tab.id}`}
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
            id={`chapter-panel-${activeTab}`}
            role="tabpanel"
            aria-labelledby={`chapter-tab-${activeTab}`}
            className="mt-6"
          >
            {activeTab === "mufrodat" && <MufrodatTab items={merged.mufrodat} />}
            {activeTab === "pola" && <PatternsTab patterns={merged.patterns} />}
          </div>

          {/* Tautan lembut ke halaman Latihan setelah selesai membaca materi */}
          <div className="mt-10 flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-rule bg-ivory/75 px-5 py-4 sm:px-6">
            <p className="text-sm text-ink-soft">
              Sudah memahami kosakata dan pola kalimatnya? Uji pemahamanmu di menu{" "}
              <strong className="font-semibold text-lapis">Latihan</strong>.
            </p>
            <Link
              href={`/latihan?bab=${chapter.slug}`}
              className="btn-paper shrink-0"
            >
              Buka Latihan
              <ArrowRight className="h-4 w-4" strokeWidth={2} />
            </Link>
          </div>
        </>
      )}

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
