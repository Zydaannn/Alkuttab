"use client";

import { FormEvent, useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  BookMarked,
  Download,
  Gamepad2,
  KeyRound,
  Loader2,
  Lock,
  LogOut,
  ShieldCheck,
  Users,
} from "lucide-react";
import { CHAPTERS } from "@/data/chapters";
import { AlkuttabLogo } from "@/components/AlkuttabLogo";
import {
  isTeacherAuthenticated,
  setTeacherAuthenticated,
} from "@/lib/student";

type TeacherTab = "pantauan" | "game" | "materi";

const TABS: { id: TeacherTab; label: string; icon: typeof Users }[] = [
  { id: "pantauan", label: "Pantauan", icon: Users },
  { id: "game", label: "Kontrol Game", icon: Gamepad2 },
  { id: "materi", label: "Kelola Materi", icon: BookMarked },
];

export default function RuangGuruPage() {
  const [authorized, setAuthorized] = useState(false);
  const [hydrated, setHydrated] = useState(false);
  const [activeTab, setActiveTab] = useState<TeacherTab>("pantauan");

  // State form PIN jika halaman /guru dibuka langsung
  const [pin, setPin] = useState("");
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    setAuthorized(isTeacherAuthenticated());
    setHydrated(true);
  }, []);

  const handleVerify = async (e: FormEvent) => {
    e.preventDefault();
    setError("");
    setIsLoading(true);
    try {
      const res = await fetch("/api/verify-pin", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ pin }),
      });
      const data = (await res.json()) as { ok?: boolean; message?: string };
      if (!res.ok || !data.ok) {
        setError(data.message || "PIN Guru salah.");
        setIsLoading(false);
        return;
      }
      setTeacherAuthenticated(true);
      setAuthorized(true);
      setPin("");
    } catch {
      setError("Gagal menghubungi server verifikasi PIN.");
    } finally {
      setIsLoading(false);
    }
  };

  const handleTeacherLogout = () => {
    setTeacherAuthenticated(false);
    setAuthorized(false);
  };

  if (!hydrated) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#FAF6F0]">
        <AlkuttabLogo />
      </div>
    );
  }

  if (!authorized) {
    return (
      <main className="flex min-h-screen flex-col items-center justify-center bg-[#FAF6F0] px-4 py-10">
        <div className="w-full max-w-sm rounded-3xl border border-[#E8E2D5] bg-white p-6 shadow-sm">
          <div className="flex items-center gap-2.5 text-[#0F5C52]">
            <ShieldCheck className="h-6 w-6 text-[#159A8C]" />
            <h1 className="text-lg font-extrabold">Akses Ruang Guru</h1>
          </div>
          <p className="mt-2 text-xs leading-relaxed text-[#1F2937]/70">
            Halaman ini dilindungi PIN Guru. Masukkan PIN untuk melanjutkan.
          </p>

          <form onSubmit={handleVerify} className="mt-5 space-y-4">
            <div className="relative">
              <KeyRound className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#159A8C]" />
              <input
                type="password"
                inputMode="numeric"
                placeholder="Masukkan PIN Guru..."
                value={pin}
                onChange={(e) => setPin(e.target.value)}
                required
                className="min-h-12 w-full rounded-2xl border border-[#E8E2D5] bg-[#FAF6F0] pl-10 pr-4 text-sm font-semibold tracking-widest outline-none focus:border-[#159A8C] focus:bg-white"
              />
            </div>

            {error && (
              <p className="rounded-xl bg-[#F46A5B]/10 px-3 py-2 text-xs font-semibold text-[#B91C1C]">
                {error}
              </p>
            )}

            <button
              type="submit"
              disabled={isLoading || !pin.trim()}
              className="flex min-h-12 w-full items-center justify-center gap-2 rounded-2xl bg-[#0F5C52] px-4 py-3 text-sm font-bold text-white transition hover:bg-[#159A8C] disabled:opacity-60"
            >
              {isLoading ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Memverifikasi...
                </>
              ) : (
                "Masuk Ruang Guru"
              )}
            </button>
          </form>

          <Link
            href="/"
            className="mt-4 flex min-h-11 items-center justify-center gap-1.5 text-xs font-semibold text-[#159A8C] hover:underline"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Kembali ke Halaman Siswa
          </Link>
        </div>
      </main>
    );
  }

  return (
    <div className="min-h-screen bg-[#FAF6F0]">
      {/* Header Ruang Guru */}
      <header className="border-b border-[#E8E2D5] bg-white">
        <div className="mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-3 px-4 py-4 md:px-8">
          <div className="flex items-center gap-4">
            <AlkuttabLogo compact />
            <div>
              <span className="inline-flex items-center gap-1 rounded-full bg-[#159A8C]/12 px-2.5 py-0.5 text-[11px] font-bold text-[#0F5C52]">
                <ShieldCheck className="h-3 w-3" />
                Ruang Guru
              </span>
              <h1 className="text-base font-extrabold text-[#1F2937] sm:text-lg">
                Dashboard Pengajar Alkuttab
              </h1>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <Link
              href="/"
              className="flex min-h-11 items-center gap-1.5 rounded-xl border border-[#E8E2D5] bg-[#FAF6F0] px-3.5 text-xs font-bold text-[#1F2937] transition hover:border-[#159A8C]"
            >
              <ArrowLeft className="h-4 w-4" />
              Halaman Siswa
            </Link>
            <button
              type="button"
              onClick={handleTeacherLogout}
              className="flex min-h-11 items-center gap-1.5 rounded-xl bg-[#F46A5B]/12 px-3.5 text-xs font-bold text-[#B91C1C] transition hover:bg-[#F46A5B]/20"
            >
              <LogOut className="h-4 w-4" />
              Keluar
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-5xl px-4 py-6 md:px-8">
        {/* Slot Tab Ruang Guru */}
        <div
          role="tablist"
          aria-label="Tab Ruang Guru"
          className="grid grid-cols-3 gap-2 rounded-2xl border border-[#E8E2D5] bg-white p-1.5 shadow-2xs"
        >
          {TABS.map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                role="tab"
                type="button"
                aria-selected={isActive}
                onClick={() => setActiveTab(tab.id)}
                className={`flex min-h-11 items-center justify-center gap-2 rounded-xl px-3 py-2 text-xs font-bold transition sm:text-sm ${
                  isActive
                    ? "bg-[#0F5C52] text-white shadow-xs"
                    : "text-[#1F2937]/70 hover:bg-[#FAF6F0] hover:text-[#0F5C52]"
                }`}
              >
                <Icon className="h-4 w-4 shrink-0" />
                <span className="truncate">{tab.label}</span>
              </button>
            );
          })}
        </div>

        {/* Konten Tab */}
        <div className="mt-6">
          {activeTab === "pantauan" && (
            <section className="rounded-3xl border border-[#E8E2D5] bg-white p-6 shadow-xs">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h2 className="text-lg font-extrabold text-[#1F2937]">
                    Pantauan Belajar Live
                  </h2>
                  <p className="text-xs text-[#1F2937]/65">
                    Daftar siswa aktif, progres materi, skor 5 indikator
                    Kitabah, dan jumlah Energi.
                  </p>
                </div>
                <button
                  type="button"
                  disabled
                  className="inline-flex min-h-11 cursor-not-allowed items-center gap-2 rounded-xl border border-[#E8E2D5] bg-[#FAF6F0] px-4 text-xs font-bold text-[#1F2937]/45"
                >
                  <Download className="h-4 w-4" />
                  Ekspor CSV (Tahap 5)
                </button>
              </div>

              <div className="mt-6 rounded-2xl border border-dashed border-[#159A8C]/40 bg-[#FAF6F0]/70 p-8 text-center">
                <Users className="mx-auto h-10 w-10 text-[#159A8C]" />
                <p className="mt-3 text-sm font-bold text-[#0F5C52]">
                  Siap Tersambung ke Firebase Realtime Database
                </p>
                <p className="mx-auto mt-1 max-w-md text-xs leading-relaxed text-[#1F2937]/70">
                  Integrasi pantauan live 35–40 siswa serentak akan diaktifkan
                  pada <strong>Tahap 5</strong>. Setiap siswa saat ini sudah
                  memiliki <code>studentId</code> unik otomatis di perangkatnya.
                </p>
              </div>
            </section>
          )}

          {activeTab === "game" && (
            <section className="rounded-3xl border border-[#E8E2D5] bg-white p-6 shadow-xs">
              <h2 className="text-lg font-extrabold text-[#1F2937]">
                Kontrol Game: Jisr Al-Kalam
              </h2>
              <p className="mt-1 text-xs text-[#1F2937]/65">
                Buat Kode Room, pantau 4 Tim (Hijau, Biru, Kuning, Merah), atur
                timer, dan tampilkan peta jembatan di layar proyektor.
              </p>

              <div className="mt-6 rounded-2xl border border-dashed border-[#F46A5B]/45 bg-[#FAF6F0]/70 p-8 text-center">
                <Gamepad2 className="mx-auto h-10 w-10 text-[#F46A5B]" />
                <p className="mt-3 text-sm font-bold text-[#1F2937]">
                  Arena Duel Jembatan Kata (Tahap 4 &amp; 5)
                </p>
                <p className="mx-auto mt-1 max-w-md text-xs leading-relaxed text-[#1F2937]/70">
                  Slot kontrol Host &amp; layar proyektor sudah disiapkan di
                  sini agar tidak mengubah tata letak Ruang Guru saat engine
                  game ditambahkan.
                </p>
              </div>
            </section>
          )}

          {activeTab === "materi" && (
            <section className="rounded-3xl border border-[#E8E2D5] bg-white p-6 shadow-xs">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h2 className="text-lg font-extrabold text-[#1F2937]">
                    Kelola Materi
                  </h2>
                  <p className="text-xs text-[#1F2937]/65">
                    Editor materi langsung dari browser berstatus{" "}
                    <strong>Segera Hadir</strong>.
                  </p>
                </div>
                <span className="inline-flex items-center gap-1.5 rounded-full bg-[#FBBF24]/25 px-3 py-1 text-xs font-bold text-[#92400E]">
                  <Lock className="h-3.5 w-3.5" />
                  Segera Hadir
                </span>
              </div>

              <div className="mt-5 grid gap-3 sm:grid-cols-3">
                {CHAPTERS.map((chapter) => (
                  <div
                    key={chapter.id}
                    className="rounded-2xl border border-[#E8E2D5] bg-[#FAF6F0]/70 p-4"
                  >
                    <div className="flex items-center justify-between text-xs font-bold">
                      <span className="text-[#0F5C52]">
                        Bab {chapter.number}
                      </span>
                      <span
                        className={
                          chapter.status === "active"
                            ? "text-[#159A8C]"
                            : "text-[#1F2937]/50"
                        }
                      >
                        {chapter.status === "active" ? "Aktif" : "Segera Hadir"}
                      </span>
                    </div>
                    <p
                      dir="rtl"
                      lang="ar"
                      className="font-arabic mt-2 text-right text-2xl font-bold leading-loose text-[#0F5C52]"
                    >
                      {chapter.titleArabic}
                    </p>
                    <p className="text-sm font-bold text-[#1F2937]">
                      {chapter.titleLatin}
                    </p>
                    <p className="mt-1 text-xs text-[#1F2937]/65">
                      {chapter.mufrodat.length} mufrodat • {chapter.quiz.length}{" "}
                      soal
                    </p>
                  </div>
                ))}
              </div>

              <p className="mt-4 text-xs text-[#1F2937]/65">
                Saat ini penambahan bab baru dikelola secara modular melalui
                folder <code>/data/chapters/</code> agar desain aplikasi tetap
                konsisten dan anti-rusak.
              </p>
            </section>
          )}
        </div>
      </main>
    </div>
  );
}
