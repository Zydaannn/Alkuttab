"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Download, LogOut, Radio, Swords, Table2, BookPlus, type LucideIcon } from "lucide-react";
import AppShell, { type NavItem } from "@/components/AppShell";
import { isTeacherAuthenticated, setTeacherAuthenticated } from "@/lib/student";
import { Home, GraduationCap } from "lucide-react";

const GURU_NAV: NavItem[] = [
  { label: "Beranda", href: "/", icon: Home },
  { label: "Ruang Guru", href: "/guru", icon: GraduationCap },
];

interface Tab {
  id: string;
  label: string;
  icon: LucideIcon;
  title: string;
  text: string;
  action?: string;
  note: string;
}

const TABS: Tab[] = [
  {
    id: "live",
    label: "Pantauan Live",
    icon: Radio,
    title: "Belum ada siswa yang terpantau",
    text: "Daftar siswa aktif, progres materi, skor kuis lima indikator, dan jumlah Energi akan muncul di sini.",
    note: "Tersambung saat Firebase aktif (Tahap 5).",
  },
  {
    id: "jisr",
    label: "Jisr Al-Kalam",
    icon: Swords,
    title: "Belum ada ruang permainan",
    text: "Buat kode ruang, pantau empat tim, atur timer, dan tampilkan peta jembatan di proyektor.",
    action: "Buat Kode Ruang",
    note: "Aktif bersama permainan realtime (Tahap 5).",
  },
  {
    id: "rekap",
    label: "Rekap Nilai",
    icon: Table2,
    title: "Belum ada nilai untuk direkap",
    text: "Progres dan skor kelas bisa diekspor ke berkas .csv setelah siswa mengerjakan kuis.",
    action: "Ekspor .csv",
    note: "Menunggu data kuis siswa.",
  },
  {
    id: "materi",
    label: "Kelola Materi",
    icon: BookPlus,
    title: "Segera Hadir",
    text: "Tempat menambah dan mengatur bab baru tanpa menyentuh kode.",
    note: "Belum tersedia pada prototipe 3 Desember.",
  },
];

const TEAMS = [
  { name: "Lapis", color: "#1B355C" },
  { name: "Terakota", color: "#D8633C" },
  { name: "Emas", color: "#C9963B" },
  { name: "Plum", color: "#6B2D4F" },
];

export default function GuruPage() {
  const router = useRouter();
  const [ok, setOk] = useState(false);
  const [tab, setTab] = useState(TABS[0].id);

  useEffect(() => {
    if (!isTeacherAuthenticated()) {
      router.replace("/");
      return;
    }
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setOk(true);
  }, [router]);

  if (!ok) return <div className="min-h-svh" aria-busy="true" />;

  const current = TABS.find((t) => t.id === tab) ?? TABS[0];
  const Icon = current.icon;

  const logout = () => {
    setTeacherAuthenticated(false);
    router.replace("/");
  };

  return (
    <AppShell
      nav={GURU_NAV}
      topRight={
        <button type="button" onClick={logout} className="btn-paper">
          <LogOut className="h-4 w-4" strokeWidth={1.9} />
          Keluar
        </button>
      }
    >
      <div className="rise">
        <h1 className="text-3xl font-bold leading-tight text-lapis sm:text-4xl">Ruang Guru</h1>
        <p className="mt-2 max-w-[56ch] text-ink-soft">
          Pantau kelas, jalankan permainan, dan rekap nilai dari satu tempat.
        </p>
        <div aria-hidden className="mt-5 h-px w-24 bg-brass" />
      </div>

      <div
        role="tablist"
        aria-label="Bagian Ruang Guru"
        className="rise -mx-5 mt-8 flex gap-1 overflow-x-auto px-5 sm:mx-0 sm:px-0"
        style={{ animationDelay: "100ms" }}
      >
        {TABS.map((t) => {
          const active = t.id === tab;
          return (
            <button
              key={t.id}
              role="tab"
              type="button"
              aria-selected={active}
              aria-controls="guru-panel"
              id={`tab-${t.id}`}
              onClick={() => setTab(t.id)}
              className={`min-h-11 shrink-0 rounded-t-lg border border-b-0 px-4 text-sm font-semibold transition-colors ${
                active
                  ? "border-rule bg-ivory text-lapis"
                  : "border-transparent text-ink-soft hover:text-lapis"
              }`}
            >
              {t.label}
            </button>
          );
        })}
      </div>

      <section
        id="guru-panel"
        role="tabpanel"
        aria-labelledby={`tab-${current.id}`}
        className="rise paper -mt-px rounded-tl-none px-6 py-10 sm:px-10 sm:py-14"
        style={{ animationDelay: "160ms" }}
      >
        <div className="mx-auto flex max-w-lg flex-col items-center text-center">
          <span
            className="grid h-16 w-16 place-items-center rounded-full text-lapis"
            style={{
              background: "radial-gradient(circle at 35% 30%, #fffaf0, #f1e2c4)",
              boxShadow: "0 0 0 1px rgb(201 150 59 / 0.55), 0 0 0 5px #faf5eb, 0 0 0 6px rgb(201 150 59 / 0.28)",
            }}
          >
            <Icon className="h-7 w-7" strokeWidth={1.5} />
          </span>
          <h2 className="mt-6 text-xl font-bold text-lapis">{current.title}</h2>
          <p className="mt-2 text-ink-soft">{current.text}</p>

          {current.id === "jisr" && (
            <ul className="mt-6 flex flex-wrap justify-center gap-2" aria-label="Warna empat tim">
              {TEAMS.map((t) => (
                <li
                  key={t.name}
                  className="inline-flex items-center gap-2 rounded-full border border-rule bg-parchment px-3 py-1.5 text-sm font-medium text-ink"
                >
                  <span aria-hidden className="h-3 w-3 rounded-full" style={{ background: t.color }} />
                  {t.name}
                </li>
              ))}
            </ul>
          )}

          {current.action && (
            <button
              type="button"
              disabled
              className="mt-7 inline-flex min-h-11 items-center gap-2 rounded-lg border border-rule bg-parchment px-5 text-sm font-semibold text-ink-soft opacity-70"
            >
              {current.id === "rekap" && <Download className="h-4 w-4" />}
              {current.action}
            </button>
          )}
          <p className="mt-4 text-xs font-medium text-brass-deep">{current.note}</p>
        </div>
      </section>
    </AppShell>
  );
}
