"use client";

import { useState } from "react";
import {
  BookOpen,
  Compass,
  FileQuestion,
  Lock,
  LogOut,
  ShieldCheck,
  Sparkles,
  Swords,
  Volume2,
  Zap,
} from "lucide-react";
import { CHAPTERS, ChapterData } from "@/data/chapters";
import { StudentProfile } from "@/lib/student";
import { AlkuttabLogo } from "./AlkuttabLogo";

type NavSection = "beranda" | "materi" | "kuis" | "game";

interface StudentDashboardProps {
  student: StudentProfile;
  onLogout: () => void;
  onOpenTeacherPin: () => void;
}

const NAV_ITEMS: { id: NavSection; label: string; icon: typeof Compass }[] = [
  { id: "beranda", label: "Beranda", icon: Compass },
  { id: "materi", label: "Materi", icon: BookOpen },
  { id: "kuis", label: "Kuis", icon: FileQuestion },
  { id: "game", label: "Game", icon: Swords },
];

export function StudentDashboard({
  student,
  onLogout,
  onOpenTeacherPin,
}: StudentDashboardProps) {
  const [activeNav, setActiveNav] = useState<NavSection>("beranda");
  const [notice, setNotice] = useState<string | null>(null);

  const handleOpenChapter = (chapter: ChapterData) => {
    if (chapter.status !== "active") {
      setNotice(
        `Bab ${chapter.number}: ${chapter.titleLatin} berstatus Segera Hadir.`
      );
      return;
    }
    setNotice(
      `Data Bab 1 (${chapter.titleLatin}) sudah siap: ${chapter.mufrodat.length} mufrodat, ${chapter.patterns.length} pola kalimat, dan ${chapter.quiz.length} soal Kitabah. Halaman interaktif Materi & Papan Khat akan dibangun di Tahap 2!`
    );
  };

  return (
    <div className="min-h-screen bg-[#FAF6F0] pb-24 md:flex md:pb-0">
      {/* Sidebar Kiri — Khusus Desktop (tampilan Host/Proyektor & laptop) */}
      <aside className="hidden w-64 shrink-0 flex-col justify-between border-r border-[#E8E2D5] bg-white p-5 md:flex">
        <div className="space-y-8">
          <AlkuttabLogo />

          <nav className="space-y-1.5" aria-label="Navigasi Utama">
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              const isActive = activeNav === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    setActiveNav(item.id);
                    if (item.id !== "beranda") {
                      setNotice(
                        `Menu ${item.label} sudah siap slotnya dan akan diisi penuh pada tahap berikutnya.`
                      );
                    } else {
                      setNotice(null);
                    }
                  }}
                  className={`flex min-h-11 w-full items-center gap-3 rounded-2xl px-4 py-2.5 text-sm font-semibold transition ${
                    isActive
                      ? "bg-[#159A8C] text-white shadow-sm"
                      : "text-[#1F2937]/75 hover:bg-[#FAF6F0] hover:text-[#0F5C52]"
                  }`}
                >
                  <Icon className="h-5 w-5" />
                  {item.label}
                </button>
              );
            })}
          </nav>
        </div>

        <div className="space-y-2 border-t border-[#E8E2D5] pt-4">
          <button
            type="button"
            onClick={onOpenTeacherPin}
            className="flex min-h-11 w-full items-center gap-2.5 rounded-2xl border border-[#E8E2D5] bg-[#FAF6F0] px-4 py-2.5 text-xs font-bold text-[#0F5C52] transition hover:border-[#159A8C]"
          >
            <ShieldCheck className="h-4 w-4 text-[#159A8C]" />
            Masuk Guru
          </button>
          <button
            type="button"
            onClick={onLogout}
            className="flex min-h-11 w-full items-center gap-2.5 rounded-2xl px-4 py-2.5 text-xs font-semibold text-[#1F2937]/65 transition hover:bg-[#F46A5B]/10 hover:text-[#B91C1C]"
          >
            <LogOut className="h-4 w-4" />
            Ganti Nama Siswa
          </button>
        </div>
      </aside>

      {/* Konten Utama */}
      <main className="mx-auto w-full max-w-4xl flex-1 px-4 pt-5 md:px-8 md:py-8">
        {/* Top Bar Mobile */}
        <header className="mb-5 flex items-center justify-between pr-12 md:hidden">
          <AlkuttabLogo />
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onOpenTeacherPin}
              className="flex min-h-11 items-center gap-1.5 rounded-xl border border-[#E8E2D5] bg-white px-3 text-xs font-bold text-[#0F5C52] shadow-xs"
            >
              <ShieldCheck className="h-4 w-4 text-[#159A8C]" />
              Guru
            </button>
            <button
              type="button"
              onClick={onLogout}
              aria-label="Ganti Nama Siswa"
              className="flex h-11 w-11 items-center justify-center rounded-xl border border-[#E8E2D5] bg-white text-[#1F2937]/70 shadow-xs"
            >
              <LogOut className="h-4 w-4" />
            </button>
          </div>
        </header>

        {/* Hero Banner Modern Oasis */}
        <section className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-[#159A8C] to-[#0F5C52] p-6 text-white shadow-md">
          <div className="relative z-10 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-white/80">
                Assalamu&apos;alaikum, Ahlan wa Sahlan!
              </p>
              <h1 className="mt-1 text-2xl font-extrabold tracking-tight">
                {student.name}
              </h1>
              <p className="mt-1 text-sm text-white/85">
                Siap mengasah <em>Maharah Kitabah</em> dan mengumpulkan Energi
                hari ini?
              </p>
            </div>

            {/* Badge Energi */}
            <div className="inline-flex items-center gap-3 self-start rounded-2xl bg-white/15 px-4 py-3 ring-1 ring-white/25 backdrop-blur-xs sm:self-center">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#FBBF24] text-[#1F2937] shadow-xs">
                <Zap className="h-5 w-5 fill-current" />
              </div>
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-wider text-white/80">
                  Energi Kamu
                </p>
                <p className="text-xl font-extrabold leading-tight">
                  {student.energy}
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* Notifikasi Status Tahap */}
        {notice && (
          <div className="mt-4 flex items-start gap-3 rounded-2xl border border-[#159A8C]/30 bg-white p-4 text-sm text-[#1F2937] shadow-xs">
            <Sparkles className="mt-0.5 h-5 w-5 shrink-0 text-[#159A8C]" />
            <p className="leading-relaxed">{notice}</p>
          </div>
        )}

        {/* Daftar Bab Modular dari /data/chapters/ */}
        <section className="mt-6">
          <div className="mb-4 flex items-center justify-between">
            <div>
              <h2 className="text-lg font-extrabold text-[#1F2937]">
                Daftar Bab Pembelajaran
              </h2>
              <p className="text-xs text-[#1F2937]/65">
                Materi disusun modular untuk Kelas 8
              </p>
            </div>
            <span className="rounded-full border border-[#E8E2D5] bg-white px-3 py-1 text-xs font-bold text-[#0F5C52]">
              {CHAPTERS.filter((c) => c.status === "active").length} /{" "}
              {CHAPTERS.length} Aktif
            </span>
          </div>

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {CHAPTERS.map((chapter) => {
              const isActive = chapter.status === "active";
              return (
                <article
                  key={chapter.id}
                  className={`flex flex-col justify-between rounded-3xl border bg-white p-5 transition ${
                    isActive
                      ? "border-[#159A8C]/40 shadow-sm hover:-translate-y-0.5 hover:shadow-md"
                      : "border-[#E8E2D5] opacity-80"
                  }`}
                >
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <span
                        className={`rounded-full px-3 py-1 text-xs font-bold ${
                          isActive
                            ? "bg-[#159A8C]/12 text-[#0F5C52]"
                            : "bg-[#FAF6F0] text-[#1F2937]/60"
                        }`}
                      >
                        Bab {chapter.number}
                      </span>
                      {isActive ? (
                        <span className="inline-flex items-center gap-1 rounded-full bg-[#FBBF24]/25 px-2.5 py-1 text-[11px] font-bold text-[#92400E]">
                          Aktif
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 rounded-full bg-[#E8E2D5]/70 px-2.5 py-1 text-[11px] font-semibold text-[#1F2937]/65">
                          <Lock className="h-3 w-3" />
                          Segera Hadir
                        </span>
                      )}
                    </div>

                    <p
                      dir="rtl"
                      lang="ar"
                      className="font-arabic mt-4 text-right text-3xl font-bold leading-loose text-[#0F5C52]"
                    >
                      {chapter.titleArabic}
                    </p>

                    <h3 className="mt-1 text-base font-extrabold text-[#1F2937]">
                      {chapter.titleLatin}{" "}
                      <span className="font-medium text-[#1F2937]/60">
                        ({chapter.meaning})
                      </span>
                    </h3>

                    <p className="mt-2 text-xs leading-relaxed text-[#1F2937]/70">
                      {chapter.description}
                    </p>

                    {isActive && (
                      <div className="mt-3 flex flex-wrap gap-2 text-[11px] font-semibold text-[#0F5C52]">
                        <span className="inline-flex items-center gap-1 rounded-lg bg-[#FAF6F0] px-2.5 py-1">
                          <Volume2 className="h-3.5 w-3.5 text-[#159A8C]" />
                          {chapter.mufrodat.length} Mufrodat
                        </span>
                        <span className="rounded-lg bg-[#FAF6F0] px-2.5 py-1">
                          {chapter.patterns.length} Pola Kalimat
                        </span>
                        <span className="rounded-lg bg-[#FAF6F0] px-2.5 py-1">
                          {chapter.quiz.length} Soal Kuis
                        </span>
                      </div>
                    )}
                  </div>

                  <button
                    type="button"
                    disabled={!isActive}
                    onClick={() => handleOpenChapter(chapter)}
                    className={`mt-5 min-h-11 w-full rounded-2xl px-4 py-2.5 text-sm font-bold transition ${
                      isActive
                        ? "bg-[#159A8C] text-white shadow-xs hover:bg-[#0F5C52] active:scale-[0.99]"
                        : "cursor-not-allowed border border-[#E8E2D5] bg-[#FAF6F0] text-[#1F2937]/45"
                    }`}
                  >
                    {isActive ? "Mulai Belajar Bab 1" : "Terkunci"}
                  </button>
                </article>
              );
            })}
          </div>
        </section>
      </main>

      {/* Bottom Navigation Bar — Mobile-First (area sentuh >= 44x44px) */}
      <nav
        aria-label="Navigasi Bawah"
        className="fixed inset-x-0 bottom-0 z-30 border-t border-[#E8E2D5] bg-white/95 px-2 py-1.5 backdrop-blur-md md:hidden"
      >
        <div className="mx-auto grid max-w-md grid-cols-4 gap-1">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const isActive = activeNav === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  setActiveNav(item.id);
                  if (item.id !== "beranda") {
                    setNotice(
                      `Menu ${item.label} siap diisi penuh pada tahap berikutnya.`
                    );
                  } else {
                    setNotice(null);
                  }
                }}
                className={`flex min-h-12 flex-col items-center justify-center gap-0.5 rounded-2xl px-2 py-1 text-[11px] font-bold transition ${
                  isActive
                    ? "bg-[#159A8C]/12 text-[#0F5C52]"
                    : "text-[#1F2937]/60 hover:text-[#0F5C52]"
                }`}
              >
                <Icon className="h-5 w-5" />
                <span>{item.label}</span>
              </button>
            );
          })}
        </div>
      </nav>
    </div>
  );
}
