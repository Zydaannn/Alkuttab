"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import {
  ArrowLeft,
  BookOpen,
  ClipboardCheck,
  Gamepad2,
  Layers,
  Lock,
  PenLine,
  Zap,
  type LucideIcon,
} from "lucide-react";
import AppShell from "@/components/AppShell";
import EnergyBadge from "@/components/EnergyBadge";
import GuideModal from "@/components/GuideModal";
import MufrodatTab from "@/components/chapter/MufrodatTab";
import PatternsTab from "@/components/chapter/PatternsTab";
import QuizTab from "@/components/chapter/QuizTab";
import type { ChapterData } from "@/data/chapters";
import { markGuideSeen } from "@/lib/student";
import { useStudent } from "@/lib/useStudent";

export type ChapterTabId = "mufrodat" | "pola" | "kuis" | "papan-khat" | "game";

interface TabDef {
  id: ChapterTabId;
  arabic: string;
  label: string;
  icon: LucideIcon;
  placeholder?: boolean;
}

const CHAPTER_TABS: TabDef[] = [
  { id: "mufrodat", arabic: "المُفْرَدَاتُ", label: "Mufrodat", icon: BookOpen },
  { id: "pola", arabic: "التَّرَاكِيبُ", label: "Pola Kalimat", icon: Layers },
  { id: "kuis", arabic: "التَّدْرِيبَاتُ", label: "Kuis", icon: ClipboardCheck },
  { id: "papan-khat", arabic: "لَوْحَةُ الخَطِّ", label: "Papan Khat", icon: PenLine, placeholder: true },
  { id: "game", arabic: "جِسْرُ الكَلَامِ", label: "Game", icon: Gamepad2, placeholder: true },
];

const VALID_TABS = new Set<ChapterTabId>([
  "mufrodat",
  "pola",
  "kuis",
  "papan-khat",
  "game",
]);

function parseTab(raw: string | null): ChapterTabId {
  if (raw && VALID_TABS.has(raw as ChapterTabId)) {
    return raw as ChapterTabId;
  }
  return "mufrodat";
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

  // Sinkronkan tab saat query URL berubah (misal klik menu "Latihan")
  useEffect(() => {
    setActiveTab(tabFromUrl);
  }, [tabFromUrl]);

  // Arahkan ke halaman depan jika siswa belum mengisi nama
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
      activeSection={activeTab === "kuis" ? "latihan" : "beranda"}
      onOpenGuide={() => setGuideOpen(true)}
      topRight={<EnergyBadge value={student.energy} />}
    >
      {/* Breadcrumb kembali ke daftar bab */}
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
      <header className="rise flex flex-wrap items-end justify-between gap-4">
        <div>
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
        </div>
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
            Materi, latihan tulis, dan kuis untuk bab ini sedang dipersiapkan. Silakan pelajari bab
            yang sudah aktif terlebih dahulu.
          </p>
          <Link href="/belajar" className="btn-terracotta mt-7">
            Kembali ke Ruang Belajar
          </Link>
        </section>
      ) : (
        <>
          {/* Navigasi Tab Internal Bab */}
          <div
            role="tablist"
            aria-label="Bagian materi bab"
            className="-mx-5 mt-8 flex gap-2 overflow-x-auto px-5 pb-2 sm:mx-0 sm:flex-wrap sm:px-0"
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
                  className={`flex min-h-14 shrink-0 flex-col items-center justify-center rounded-xl border px-4 py-2 transition-all ${
                    selected
                      ? "border-lapis bg-lapis text-parchment shadow-sm"
                      : tab.placeholder
                        ? "border-rule/80 bg-ivory/65 text-ink-soft hover:border-brass/70 hover:text-lapis"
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
                    className={`mt-0.5 inline-flex items-center gap-1 text-[0.7rem] font-semibold ${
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

          {/* Panel Konten Tab */}
          <div
            id={`chapter-panel-${activeTab}`}
            role="tabpanel"
            aria-labelledby={`chapter-tab-${activeTab}`}
            className="mt-6"
          >
            {activeTab === "mufrodat" && <MufrodatTab items={chapter.mufrodat} />}

            {activeTab === "pola" && <PatternsTab patterns={chapter.patterns} />}

            {activeTab === "kuis" && (
              <QuizTab chapterId={chapter.id} questions={chapter.quiz} />
            )}

            {activeTab === "papan-khat" && (
              <section className="paper px-6 py-12 text-center sm:px-10 sm:py-16">
                <span
                  className="mx-auto grid h-16 w-16 place-items-center rounded-full text-lapis"
                  style={{
                    background: "radial-gradient(circle at 35% 30%, #fffaf0, #f1e2c4)",
                    boxShadow:
                      "0 0 0 1px rgb(201 150 59 / 0.55), 0 0 0 5px #faf5eb, 0 0 0 6px rgb(201 150 59 / 0.28)",
                  }}
                >
                  <PenLine className="h-7 w-7" strokeWidth={1.6} />
                </span>
                <p
                  lang="ar"
                  dir="rtl"
                  className="mt-5 font-calligraphy text-3xl font-bold leading-loose text-lapis"
                >
                  لَوْحَةُ الخَطِّ
                </p>
                <h2 className="mt-1 text-xl font-bold text-lapis">Papan Khat Interaktif</h2>
                <p className="mx-auto mt-2 max-w-[48ch] text-sm leading-relaxed text-ink-soft">
                  Ruang latihan menebalkan huruf dan menyalin kosakata Arab langsung dengan jari
                  akan segera dibuka pada tahap berikutnya.
                </p>
                <span className="mt-5 inline-flex items-center gap-1.5 rounded-full border border-brass/60 bg-brass/12 px-3.5 py-1 text-xs font-semibold text-brass-deep">
                  Segera Hadir · Tahap 3
                </span>
              </section>
            )}

            {activeTab === "game" && (
              <section className="paper px-6 py-12 text-center sm:px-10 sm:py-16">
                <span
                  className="mx-auto grid h-16 w-16 place-items-center rounded-full text-lapis"
                  style={{
                    background: "radial-gradient(circle at 35% 30%, #fffaf0, #f1e2c4)",
                    boxShadow:
                      "0 0 0 1px rgb(201 150 59 / 0.55), 0 0 0 5px #faf5eb, 0 0 0 6px rgb(201 150 59 / 0.28)",
                  }}
                >
                  <Gamepad2 className="h-7 w-7" strokeWidth={1.6} />
                </span>
                <p
                  lang="ar"
                  dir="rtl"
                  className="mt-5 font-calligraphy text-3xl font-bold leading-loose text-lapis"
                >
                  جِسْرُ الكَلَامِ
                </p>
                <h2 className="mt-1 text-xl font-bold text-lapis">
                  Duel Jembatan Kata (Jisr Al-Kalam)
                </h2>
                <p className="mx-auto mt-2 max-w-[50ch] text-sm leading-relaxed text-ink-soft">
                  Arena permainan tim sekelas akan segera dibuka. Kumpulkan Energi dari tab Kuis
                  sebagai bekal membangun jembatan timmu nanti.
                </p>
                <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-brass bg-brass/15 px-4 py-1.5 text-xs font-bold text-lapis-deep">
                    <Zap className="h-3.5 w-3.5 text-brass-deep" fill="currentColor" />
                    Energi kamu saat ini: {student.energy}
                  </span>
                  <button
                    type="button"
                    onClick={() => selectTab("kuis")}
                    className="btn-paper"
                  >
                    Panen Energi di Kuis
                  </button>
                </div>
              </section>
            )}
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
