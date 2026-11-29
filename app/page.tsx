"use client";

import { FormEvent, useEffect, useState } from "react";
import { ArrowRight, ShieldCheck, Sparkles, UserRound } from "lucide-react";
import { AlkuttabLogo } from "@/components/AlkuttabLogo";
import { OnboardingModal } from "@/components/OnboardingModal";
import { StudentDashboard } from "@/components/StudentDashboard";
import { TeacherPinModal } from "@/components/TeacherPinModal";
import {
  clearStudentProfile,
  getStudentProfile,
  saveStudentProfile,
  StudentProfile,
} from "@/lib/student";

export default function HomePage() {
  const [student, setStudent] = useState<StudentProfile | null>(null);
  const [hydrated, setHydrated] = useState(false);
  const [nameInput, setNameInput] = useState("");
  const [isTeacherModalOpen, setIsTeacherModalOpen] = useState(false);

  useEffect(() => {
    setStudent(getStudentProfile());
    setHydrated(true);
  }, []);

  const handleStudentSubmit = (e: FormEvent) => {
    e.preventDefault();
    const cleaned = nameInput.trim();
    if (!cleaned) return;
    const saved = saveStudentProfile(cleaned);
    setStudent(saved);
    setNameInput("");
  };

  const handleLogout = () => {
    clearStudentProfile();
    setStudent(null);
  };

  if (!hydrated) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#FAF6F0]">
        <AlkuttabLogo />
      </div>
    );
  }

  return (
    <>
      <OnboardingModal autoOpen />
      <TeacherPinModal
        isOpen={isTeacherModalOpen}
        onClose={() => setIsTeacherModalOpen(false)}
      />

      {student ? (
        <StudentDashboard
          student={student}
          onLogout={handleLogout}
          onOpenTeacherPin={() => setIsTeacherModalOpen(true)}
        />
      ) : (
        <main className="flex min-h-screen flex-col items-center justify-center bg-[#FAF6F0] px-4 py-10">
          <div className="w-full max-w-md space-y-6">
            {/* Header & Logo */}
            <div className="flex flex-col items-center text-center">
              <AlkuttabLogo />
              <div className="mt-4 inline-flex items-center gap-1.5 rounded-full border border-[#E8E2D5] bg-white px-3.5 py-1.5 text-xs font-bold text-[#0F5C52] shadow-2xs">
                <Sparkles className="h-3.5 w-3.5 text-[#FBBF24]" />
                Media Pembelajaran Maharah Kitabah Kelas 8
              </div>
              <p className="mt-3 max-w-sm text-sm leading-relaxed text-[#1F2937]/75">
                Belajar menulis bahasa Arab lebih seru dengan audio lokal, Papan
                Khat, kuis panen energi, dan game tim{" "}
                <strong className="text-[#0F5C52]">Jisr Al-Kalam</strong>.
              </p>
            </div>

            {/* Kartu Masuk Siswa */}
            <section className="rounded-3xl border border-[#E8E2D5] bg-white p-6 shadow-sm">
              <h1 className="text-lg font-extrabold text-[#1F2937]">
                Masuk sebagai Siswa
              </h1>
              <p className="mt-1 text-xs text-[#1F2937]/65">
                Tanpa email atau password — cukup tulis nama panggilanmu.
              </p>

              <form onSubmit={handleStudentSubmit} className="mt-5 space-y-4">
                <div>
                  <label
                    htmlFor="student-name"
                    className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-[#0F5C52]"
                  >
                    Nama Siswa
                  </label>
                  <div className="relative">
                    <UserRound className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#159A8C]" />
                    <input
                      id="student-name"
                      type="text"
                      maxLength={32}
                      placeholder="Contoh: Ahmad / Aisyah"
                      value={nameInput}
                      onChange={(e) => setNameInput(e.target.value)}
                      required
                      className="min-h-12 w-full rounded-2xl border border-[#E8E2D5] bg-[#FAF6F0] pl-10 pr-4 text-sm font-semibold text-[#1F2937] outline-none transition focus:border-[#159A8C] focus:bg-white focus:ring-2 focus:ring-[#159A8C]/20"
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={!nameInput.trim()}
                  className="flex min-h-12 w-full items-center justify-center gap-2 rounded-2xl bg-[#159A8C] px-5 py-3 text-sm font-bold text-white shadow-sm transition hover:bg-[#0F5C52] active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-55"
                >
                  Mulai Belajar
                  <ArrowRight className="h-4 w-4" />
                </button>
              </form>
            </section>

            {/* Tombol Terpisah Masuk Guru */}
            <div className="flex flex-col items-center gap-2">
              <button
                type="button"
                onClick={() => setIsTeacherModalOpen(true)}
                className="flex min-h-12 w-full items-center justify-center gap-2 rounded-2xl border border-[#E8E2D5] bg-white px-5 py-3 text-sm font-bold text-[#0F5C52] shadow-2xs transition hover:border-[#159A8C] hover:bg-[#FAF6F0]"
              >
                <ShieldCheck className="h-4 w-4 text-[#159A8C]" />
                Masuk Guru (PIN)
              </button>
              <p className="text-[11px] text-[#1F2937]/55">
                Khusus pengajar untuk pantauan kelas &amp; kontrol game.
              </p>
            </div>
          </div>
        </main>
      )}
    </>
  );
}
