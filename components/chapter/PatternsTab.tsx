"use client";

import { useEffect, useState } from "react";
import { ChevronDown, GitBranch, X } from "lucide-react";
import type { SentencePattern, TarkibRoleTone } from "@/data/chapters";
import { playTap } from "@/lib/sfx";
import TeacherBadge from "./TeacherBadge";

interface Props {
  patterns: SentencePattern[];
}

const TONE_STYLES: Record<
  TarkibRoleTone,
  {
    topBar: string;
    activeRing: string;
    activeRoleBg: string;
    panelBg: string;
    panelBorder: string;
    badgeCls: string;
    dot: string;
  }
> = {
  lapis: {
    topBar: "bg-lapis",
    activeRing: "border-lapis ring-2 ring-lapis/25 shadow-[var(--shadow-paper-lift)]",
    activeRoleBg: "bg-lapis text-parchment",
    panelBg: "bg-[#EEF2F7]",
    panelBorder: "border-lapis/35",
    badgeCls: "bg-lapis text-parchment",
    dot: "#1B355C",
  },
  brass: {
    topBar: "bg-brass",
    activeRing: "border-brass ring-2 ring-brass/35 shadow-[var(--shadow-paper-lift)]",
    activeRoleBg: "bg-brass text-lapis-deep",
    panelBg: "bg-[#FBF3E0]",
    panelBorder: "border-brass/55",
    badgeCls: "bg-brass text-lapis-deep",
    dot: "#C9963B",
  },
  terracotta: {
    topBar: "bg-terracotta",
    activeRing: "border-terracotta ring-2 ring-terracotta/25 shadow-[var(--shadow-paper-lift)]",
    activeRoleBg: "bg-terracotta text-ivory",
    panelBg: "bg-[#F9EAE3]",
    panelBorder: "border-terracotta/45",
    badgeCls: "bg-terracotta text-ivory",
    dot: "#D8633C",
  },
  plum: {
    topBar: "bg-plum",
    activeRing: "border-plum ring-2 ring-plum/25 shadow-[var(--shadow-paper-lift)]",
    activeRoleBg: "bg-plum text-parchment",
    panelBg: "bg-[#F5EBF0]",
    panelBorder: "border-plum/40",
    badgeCls: "bg-plum text-parchment",
    dot: "#6B2D4F",
  },
};

const LEGEND: { tone: TarkibRoleTone; label: string }[] = [
  { tone: "lapis", label: "Fi'il / Mubtada'" },
  { tone: "brass", label: "Fa'il / Khabar" },
  { tone: "terracotta", label: "Maf'ul / Na'at / Pelengkap" },
  { tone: "plum", label: "Huruf Jar / 'Athaf / Pengubah" },
];

export default function PatternsTab({ patterns }: Props) {
  const teacherCount = patterns.filter((p) => p.source === "teacher").length;
  const builtinCount = patterns.length - teacherCount;
  const [openId, setOpenId] = useState<string | null>(patterns[0]?.id ?? null);
  const [selectedWordIdx, setSelectedWordIdx] = useState<number | null>(null);

  useEffect(() => {
    if (selectedWordIdx === null) return;
    const handleOutsidePointerDown = (ev: PointerEvent) => {
      const target = ev.target as HTMLElement | null;
      if (target?.closest("[data-tarkib-keep-open='true']")) return;
      setSelectedWordIdx(null);
    };
    document.addEventListener("pointerdown", handleOutsidePointerDown);
    return () => {
      document.removeEventListener("pointerdown", handleOutsidePointerDown);
    };
  }, [selectedWordIdx]);

  const handleToggleLevel = (id: string) => {
    playTap();
    setSelectedWordIdx(null);
    setOpenId((prev) => (prev === id ? null : id));
  };

  const handleTapWord = (idx: number) => {
    playTap();
    setSelectedWordIdx((prev) => (prev === idx ? null : idx));
  };

  return (
    <section aria-label="10 Tingkat Logika Kalimat (At-Tarakib)" className="space-y-4">
      {/* Pita Editorial Atas: Lencana 10 Tingkat + Kaligrafi التَّرَاكِيبُ */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2.5">
          <span
            className="inline-flex items-center gap-2 rounded-full border border-brass/80 px-4 py-1.5 text-xs font-bold text-ivory shadow-xs sm:text-sm"
            style={{
              background: "linear-gradient(180deg, #cfa14b 0%, #ad8030 100%)",
            }}
          >
            <GitBranch className="h-4 w-4 shrink-0" strokeWidth={2} />
            {builtinCount} Tingkat Logika Kalimat
          </span>
          {teacherCount > 0 && (
            <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-brass-deep">
              <TeacherBadge />
              +{teacherCount} pola tambahan
            </span>
          )}
        </div>

        <h2
          lang="ar"
          dir="rtl"
          className="font-calligraphy text-3xl font-bold leading-loose text-lapis sm:text-4xl"
        >
          التَّرَاكِيبُ
        </h2>
      </div>

      {/* Legenda warna peran gramatikal (ringkas & anti-hijau) */}
      <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 rounded-xl border border-rule/80 bg-ivory/75 px-3.5 py-2.5 text-[0.72rem] font-semibold text-ink-soft sm:text-xs">
        {LEGEND.map((item) => (
          <span key={item.tone} className="inline-flex items-center gap-1.5">
            <span
              aria-hidden
              className="h-2.5 w-2.5 shrink-0 rounded-full"
              style={{ background: TONE_STYLES[item.tone].dot }}
            />
            {item.label}
          </span>
        ))}
      </div>

      {/* 10 Kartu Akordeon Editorial */}
      <div className="space-y-3">
        {patterns.map((pattern) => {
          const isOpen = openId === pattern.id;
          const activeToken =
            isOpen && selectedWordIdx !== null ? pattern.tokens[selectedWordIdx] ?? null : null;
          const activeStyle = activeToken ? TONE_STYLES[activeToken.tone] : null;

          return (
            <article
              key={pattern.id}
              className={`relative overflow-hidden rounded-2xl transition-all duration-300 ${
                isOpen
                  ? "border-2 border-brass/75 bg-ivory shadow-[var(--shadow-paper-lift)] ring-1 ring-inset ring-brass/30"
                  : "paper hover:border-brass/70"
              }`}
            >
              {/* Ornamen geometris Islami ultra-samar di tepi kiri & kanan kartu yang terbuka */}
              {isOpen && (
                <div
                  aria-hidden
                  className="ornament-lattice pointer-events-none absolute inset-0"
                  style={{
                    maskImage:
                      "linear-gradient(90deg, #000 0%, transparent 18%, transparent 82%, #000 100%)",
                    WebkitMaskImage:
                      "linear-gradient(90deg, #000 0%, transparent 18%, transparent 82%, #000 100%)",
                  }}
                />
              )}

              {/* Kepala Akordeon */}
              <button
                type="button"
                aria-expanded={isOpen}
                aria-controls={`tarkib-panel-${pattern.id}`}
                onClick={() => handleToggleLevel(pattern.id)}
                className={`relative flex w-full flex-col gap-2.5 px-4 py-4 text-left transition-colors sm:flex-row sm:items-center sm:justify-between sm:px-6 sm:py-4.5 ${
                  isOpen ? "border-b border-rule/75 bg-parchment/35" : "hover:bg-parchment/35"
                }`}
              >
                <div className="flex min-w-0 flex-wrap items-center gap-2.5">
                  {pattern.source === "teacher" ? (
                    <TeacherBadge />
                  ) : (
                    <span
                      className="inline-flex shrink-0 items-center rounded-full border border-brass/70 px-3 py-0.5 text-xs font-bold text-ivory"
                      style={{
                        background: "linear-gradient(180deg, #cca04d 0%, #aa7e2e 100%)",
                      }}
                    >
                      Level {pattern.level}
                    </span>
                  )}
                  <h3 className="text-sm font-bold leading-snug text-lapis sm:text-base">
                    {pattern.title}
                  </h3>
                </div>

                <div className="flex w-full items-center justify-between gap-3 sm:w-auto sm:justify-end">
                  {!isOpen && (
                    <p
                      lang="ar"
                      dir="rtl"
                      className="flex-1 text-right text-2xl font-bold leading-loose text-lapis sm:flex-none sm:text-[1.65rem]"
                    >
                      {pattern.sentenceArabic}
                    </p>
                  )}
                  <span
                    aria-hidden
                    className={`grid h-9 w-9 shrink-0 place-items-center rounded-full border transition-transform duration-200 ${
                      isOpen
                        ? "rotate-180 border-brass/60 bg-ivory text-lapis"
                        : "border-rule bg-parchment/70 text-ink-soft"
                    }`}
                  >
                    <ChevronDown className="h-4 w-4" strokeWidth={2.2} />
                  </span>
                </div>
              </button>

              {/* Isi Kartu Terbuka */}
              {isOpen && (
                <div
                  id={`tarkib-panel-${pattern.id}`}
                  onClick={() => {
                    if (selectedWordIdx !== null) setSelectedWordIdx(null);
                  }}
                  className="relative px-4 pb-5 pt-5 sm:px-7 sm:pb-7 sm:pt-6"
                >
                  {/* Kalimat Arab Utama + Terjemahan */}
                  <div className="text-center">
                    <p
                      lang="ar"
                      dir="rtl"
                      className="text-3xl font-bold leading-loose text-lapis sm:text-4xl"
                    >
                      {pattern.sentenceArabic}
                    </p>
                    <p className="mt-1 text-sm italic text-ink-soft sm:text-base">
                      {pattern.sentenceMeaning}
                    </p>
                    <p className="mt-3 text-xs font-medium text-ink-soft/85">
                      Ketuk setiap kata untuk membaca penjelasannya
                    </p>
                  </div>

                  {/* Barisan Kepingan Kartu Kata (RTL: kanan ke kiri) */}
                  <div
                    dir="rtl"
                    role="group"
                    aria-label={`Bedah kata ${pattern.title}`}
                    className="mt-4 flex flex-wrap items-stretch justify-center gap-2.5 sm:gap-3"
                  >
                    {pattern.tokens.map((token, idx) => {
                      const style = TONE_STYLES[token.tone];
                      const selected = selectedWordIdx === idx;

                      return (
                        <button
                          key={`${pattern.id}-tok-${idx}`}
                          type="button"
                          data-tarkib-keep-open="true"
                          aria-pressed={selected}
                          onClick={(e) => {
                            e.stopPropagation();
                            handleTapWord(idx);
                          }}
                          className={`group flex min-w-[6.25rem] flex-col overflow-hidden rounded-xl border bg-ivory text-center transition-all duration-200 sm:min-w-[7.25rem] ${
                            selected
                              ? `-translate-y-0.5 ${style.activeRing}`
                              : "border-rule shadow-[var(--shadow-paper)] hover:-translate-y-0.5 hover:border-brass/80"
                          }`}
                        >
                          {/* Garis aksen warna di tepi atas kartu kata */}
                          <span aria-hidden className={`h-1.5 w-full ${style.topBar}`} />

                          <span
                            lang="ar"
                            dir="rtl"
                            className="px-3.5 pb-1 pt-2 text-2xl font-bold leading-loose text-lapis sm:px-4 sm:text-[1.7rem]"
                          >
                            {token.arabic}
                          </span>

                          <span
                            dir="ltr"
                            className={`mt-auto w-full border-t px-2.5 py-1.5 text-[0.72rem] font-bold transition-colors sm:text-xs ${
                              selected
                                ? `${style.activeRoleBg} border-transparent`
                                : "border-rule/70 bg-parchment/75 text-ink-soft group-hover:text-lapis"
                            }`}
                          >
                            {token.role}
                          </span>
                        </button>
                      );
                    })}
                  </div>

                  {/* Panel Penjelasan Lega tepat di bawah barisan kata (tidak menutupi kalimat utama) */}
                  {activeToken && activeStyle && (
                    <div
                      role="region"
                      aria-live="polite"
                      aria-label={`Penjelasan kata ${activeToken.arabic}`}
                      data-tarkib-keep-open="true"
                      onClick={(e) => e.stopPropagation()}
                      className={`rise mt-4 rounded-2xl border p-4 shadow-xs transition-colors duration-200 sm:p-5 ${activeStyle.panelBg} ${activeStyle.panelBorder}`}
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div className="flex flex-wrap items-center gap-2.5">
                          <span
                            lang="ar"
                            dir="rtl"
                            className="text-2xl font-bold leading-loose text-lapis sm:text-3xl"
                          >
                            {activeToken.arabic}
                          </span>
                          <span
                            className={`inline-flex items-center rounded-full px-3 py-0.5 text-xs font-bold ${activeStyle.badgeCls}`}
                          >
                            {activeToken.role}
                          </span>
                        </div>

                        <button
                          type="button"
                          onClick={() => setSelectedWordIdx(null)}
                          aria-label="Tutup penjelasan kata"
                          className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-ivory/80 text-ink-soft transition-colors hover:bg-ivory hover:text-lapis"
                        >
                          <X className="h-4 w-4" strokeWidth={2.2} />
                        </button>
                      </div>

                      <p className="mt-2 max-w-[66ch] text-sm leading-relaxed text-ink sm:text-[0.95rem]">
                        {activeToken.explanation}
                      </p>
                    </div>
                  )}

                  {/* Kotak Konteks Penggunaan */}
                  <div className="mt-5 rounded-xl border border-rule bg-parchment/80 px-4 py-3.5 sm:px-5 sm:py-4">
                    <p className="text-xs font-bold text-lapis sm:text-sm">
                      Konteks Penggunaan
                    </p>
                    <p className="mt-1 text-xs leading-relaxed text-ink-soft sm:text-sm">
                      {pattern.usageContext}
                    </p>
                  </div>
                </div>
              )}
            </article>
          );
        })}
      </div>
    </section>
  );
}
