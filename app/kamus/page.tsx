"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, Search, Square, Volume2, X } from "lucide-react";
import AppShell from "@/components/AppShell";
import EnergyBadge from "@/components/EnergyBadge";
import GuideModal from "@/components/GuideModal";
import { CHAPTERS, type MufrodatItem } from "@/data/chapters";
import { GENERAL_VOCABULARY, type GeneralVocabCategory } from "@/data/general-vocabulary";
import { normalizeArabic } from "@/lib/arabic";
import { markGuideSeen } from "@/lib/student";
import { useSingleAudio } from "@/lib/useSingleAudio";
import { useStudent } from "@/lib/useStudent";

type KamusFilterId = "semua" | "bab-1" | "bab-2" | "bab-3" | "umum";

interface DictionaryEntry extends MufrodatItem {
  categoryKey: Exclude<KamusFilterId, "semua">;
  badgeLabel: string;
  subcategory?: GeneralVocabCategory;
}

const CHAPTER_ENTRIES: DictionaryEntry[] = CHAPTERS.flatMap((chapter) => {
  const categoryKey =
    chapter.number === 1 ? "bab-1" : chapter.number === 2 ? "bab-2" : "bab-3";
  return chapter.mufrodat.map((item) => ({
    ...item,
    categoryKey,
    badgeLabel: `Bab ${chapter.number}`,
  }));
});

const GENERAL_ENTRIES: DictionaryEntry[] = GENERAL_VOCABULARY.map((item) => ({
  ...item,
  categoryKey: "umum",
  badgeLabel: "Umum",
  subcategory: item.subcategory,
}));

const ALL_ENTRIES: DictionaryEntry[] = [...CHAPTER_ENTRIES, ...GENERAL_ENTRIES];

const FILTER_TABS: { id: KamusFilterId; label: string }[] = [
  { id: "semua", label: "Semua" },
  { id: "bab-1", label: "Bab 1 (Hobi)" },
  { id: "bab-2", label: "Bab 2 (Jam)" },
  { id: "bab-3", label: "Bab 3 (Keseharian)" },
  { id: "umum", label: "Kosakata Umum (+30)" },
];

const GENERAL_SUBCATEGORIES: GeneralVocabCategory[] = [
  "Sekolah",
  "Orang & Rumah",
  "Kata Sifat",
];

function SoundWave() {
  return (
    <span aria-hidden className="inline-flex h-4 items-end gap-[2.5px]">
      <span className="h-2.5 w-[2.5px] animate-pulse rounded-full bg-brass" />
      <span
        className="h-4 w-[2.5px] animate-pulse rounded-full bg-parchment"
        style={{ animationDelay: "140ms" }}
      />
      <span
        className="h-2 w-[2.5px] animate-pulse rounded-full bg-brass"
        style={{ animationDelay: "280ms" }}
      />
    </span>
  );
}

export default function KamusPage() {
  const router = useRouter();
  const { student, loaded } = useStudent();
  const { playingId, errorId, toggle } = useSingleAudio();
  const [query, setQuery] = useState("");
  const [activeFilter, setActiveFilter] = useState<KamusFilterId>("semua");
  const [activeSubcategory, setActiveSubcategory] = useState<GeneralVocabCategory | "semua">(
    "semua"
  );
  const [guideOpen, setGuideOpen] = useState(false);

  useEffect(() => {
    if (loaded && !student) {
      router.replace("/");
    }
  }, [loaded, student, router]);

  const filtered = useMemo(() => {
    const q = query.trim();
    const qLower = q.toLowerCase();
    const qArabic = q ? normalizeArabic(q) : "";

    return ALL_ENTRIES.filter((entry) => {
      if (activeFilter !== "semua" && entry.categoryKey !== activeFilter) {
        return false;
      }
      if (
        activeFilter === "umum" &&
        activeSubcategory !== "semua" &&
        entry.subcategory !== activeSubcategory
      ) {
        return false;
      }
      if (!q) return true;
      if (entry.meaning.toLowerCase().includes(qLower)) return true;
      if (entry.transliteration.toLowerCase().includes(qLower)) return true;
      if (entry.subcategory?.toLowerCase().includes(qLower)) return true;
      if (qArabic && normalizeArabic(entry.arabic).includes(qArabic)) return true;
      return false;
    });
  }, [query, activeFilter, activeSubcategory]);

  if (!loaded || !student) {
    return <div className="min-h-svh" aria-busy="true" />;
  }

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

      <header className="rise">
        <div className="flex flex-wrap items-baseline gap-x-4 gap-y-1">
          <h1
            lang="ar"
            dir="rtl"
            className="font-calligraphy text-4xl font-bold leading-loose text-lapis sm:text-5xl"
          >
            المُعْجَمُ
          </h1>
          <span className="text-lg font-bold text-terracotta-deep">Kamus Saku</span>
        </div>
        <p className="mt-1 max-w-[60ch] text-sm leading-relaxed text-ink-soft sm:text-base">
          Kamus pegangan lintas bab dan kosakata umum. Pilih kategori atau cari dengan arti
          Indonesia maupun huruf Arab, lalu dengarkan pelafalannya.
        </p>
        <div aria-hidden className="mt-4 h-px w-24 bg-brass" />
      </header>

      {/* Filter Kategori Berbentuk Pill (rapi di layar HP 360px–430px) */}
      <div className="mt-6">
        <div
          role="tablist"
          aria-label="Filter kategori Kamus Saku"
          className="flex flex-wrap gap-2"
        >
          {FILTER_TABS.map((tab) => {
            const selected = activeFilter === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={selected}
                onClick={() => {
                  setActiveFilter(tab.id);
                  if (tab.id !== "umum") setActiveSubcategory("semua");
                }}
                className={`min-h-10 rounded-full border px-3.5 py-1.5 text-xs font-semibold transition-colors sm:text-sm ${
                  selected
                    ? "border-lapis bg-lapis text-parchment shadow-xs"
                    : "border-rule bg-ivory text-lapis hover:border-brass hover:bg-parchment-deep/50"
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        {/* Sub-filter khusus Kosakata Umum */}
        {activeFilter === "umum" && (
          <div
            aria-label="Subkategori Kosakata Umum"
            className="mt-3 flex flex-wrap items-center gap-1.5"
          >
            <button
              type="button"
              onClick={() => setActiveSubcategory("semua")}
              className={`min-h-9 rounded-full border px-3 text-xs font-semibold transition-colors ${
                activeSubcategory === "semua"
                  ? "border-brass bg-brass/20 text-lapis-deep"
                  : "border-rule bg-parchment text-ink-soft hover:border-brass hover:text-lapis"
              }`}
            >
              Semua Umum
            </button>
            {GENERAL_SUBCATEGORIES.map((sub) => {
              const selected = activeSubcategory === sub;
              return (
                <button
                  key={sub}
                  type="button"
                  onClick={() => setActiveSubcategory(sub)}
                  className={`min-h-9 rounded-full border px-3 text-xs font-semibold transition-colors ${
                    selected
                      ? "border-brass bg-brass/20 text-lapis-deep"
                      : "border-rule bg-parchment text-ink-soft hover:border-brass hover:text-lapis"
                  }`}
                >
                  {sub}
                </button>
              );
            })}
          </div>
        )}
      </div>

      {/* Kotak Pencarian Cepat */}
      <div className="mt-4">
        <label htmlFor="kamus-search" className="sr-only">
          Cari kosakata Arab atau arti Indonesia
        </label>
        <div className="relative">
          <Search
            aria-hidden
            className="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-ink-soft"
            strokeWidth={1.8}
          />
          <input
            id="kamus-search"
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Cari arti Indonesia (mis. sarapan) atau kata Arab (mis. الساعة)..."
            className="h-13 w-full rounded-xl border border-rule bg-ivory pl-12 pr-12 text-sm text-ink shadow-[0_1px_0_rgb(255_255_255)_inset,0_1px_2px_rgb(30_27_24/0.06)] outline-none transition-colors focus:border-lapis focus:ring-2 focus:ring-lapis/20 sm:text-base"
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery("")}
              aria-label="Hapus pencarian"
              className="absolute right-1.5 top-1/2 grid h-11 w-11 -translate-y-1/2 place-items-center rounded-lg text-ink-soft hover:text-lapis"
            >
              <X className="h-4 w-4" />
            </button>
          )}
        </div>

        <div className="mt-3 flex items-center justify-between text-xs font-semibold text-ink-soft">
          <span>
            Menampilkan <strong className="text-lapis tabular-nums">{filtered.length}</strong>{" "}
            dari {ALL_ENTRIES.length} kosakata
          </span>
        </div>
      </div>

      {/* Daftar Hasil Kamus */}
      {filtered.length === 0 ? (
        <div className="paper mt-6 px-6 py-12 text-center">
          <p className="font-bold text-lapis">Kosakata tidak ditemukan</p>
          <p className="mt-1 text-sm text-ink-soft">
            Coba kata kunci lain dalam bahasa Indonesia atau huruf Arab tanpa harakat.
          </p>
          <button
            type="button"
            onClick={() => {
              setQuery("");
              setActiveFilter("semua");
              setActiveSubcategory("semua");
            }}
            className="btn-paper mt-5"
          >
            Tampilkan semua kosakata
          </button>
        </div>
      ) : (
        <ul className="mt-5 grid gap-3.5 sm:grid-cols-2">
          {filtered.map((item) => {
            const isPlaying = playingId === item.id;
            const hasError = errorId === item.id;

            return (
              <li
                key={`${item.categoryKey}-${item.id}`}
                className={`paper p-4 transition-[border-color,box-shadow] duration-200 sm:p-5 ${
                  isPlaying
                    ? "border-brass ring-2 ring-brass/30 shadow-[var(--shadow-paper-lift)]"
                    : "hover:border-brass/70"
                }`}
              >
                <div className="flex items-center justify-between gap-3">
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => toggle(item.id, item.audioPath)}
                        aria-pressed={isPlaying}
                        aria-label={
                          isPlaying
                            ? `Hentikan audio ${item.meaning}`
                            : `Putar audio ${item.meaning}`
                        }
                        className={`inline-flex h-11 min-w-11 shrink-0 items-center justify-center gap-2 rounded-full border px-3.5 text-xs font-semibold transition-colors ${
                          isPlaying
                            ? "border-lapis bg-lapis text-parchment"
                            : "border-rule bg-parchment text-lapis hover:border-brass"
                        }`}
                      >
                        {isPlaying ? (
                          <>
                            <SoundWave />
                            <Square className="h-3 w-3 fill-current" />
                          </>
                        ) : (
                          <>
                            <Volume2 className="h-4 w-4" strokeWidth={1.9} />
                            <span>Dengar</span>
                          </>
                        )}
                      </button>

                      <span className="rounded-full border border-rule bg-parchment px-2.5 py-0.5 text-[0.7rem] font-semibold text-brass-deep">
                        {item.badgeLabel}
                      </span>

                      {item.subcategory && (
                        <span className="rounded-full border border-plum/30 bg-plum/10 px-2.5 py-0.5 text-[0.7rem] font-semibold text-plum">
                          {item.subcategory}
                        </span>
                      )}
                    </div>

                    <p className="mt-3 text-base font-bold text-ink">{item.meaning}</p>
                    <p className="mt-0.5 text-xs text-ink-soft">{item.transliteration}</p>
                  </div>

                  <p
                    lang="ar"
                    dir="rtl"
                    className="shrink-0 text-3xl font-bold leading-loose text-lapis"
                  >
                    {item.arabic}
                  </p>
                </div>

                {hasError && (
                  <p
                    role="alert"
                    className="mt-3 rounded-lg bg-terracotta/10 px-3 py-1.5 text-xs font-medium text-terracotta-deep"
                  >
                    Audio belum tersedia. Pastikan suara perangkat aktif lalu coba lagi.
                  </p>
                )}
              </li>
            );
          })}
        </ul>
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
