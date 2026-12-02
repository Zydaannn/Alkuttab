"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import {
  AlertTriangle,
  BookPlus,
  Check,
  GraduationCap,
  LogOut,
  PenLine,
  Radio,
  Swords,
  Table2,
  Trash2,
  Wifi,
  WifiOff,
  X,
  type LucideIcon,
} from "lucide-react";
import AppShell, { type NavItem } from "@/components/AppShell";
import GradeRecapTab from "@/components/guru/GradeRecapTab";
import JisrHostTab from "@/components/guru/JisrHostTab";
import KhatGradingTab from "@/components/guru/KhatGradingTab";
import LiveMonitorTab from "@/components/guru/LiveMonitorTab";
import {
  clearAllTestDataInFirebase,
  subscribeStudents,
  subscribeSubmissions,
  type RemoteKhatSubmission,
  type RemoteStudentRecord,
} from "@/lib/realtime";
import {
  clearLocalCanvasSubmissions,
  getCanvasSubmissions,
  isTeacherAuthenticated,
  setTeacherAuthenticated,
} from "@/lib/student";

const GURU_NAV: NavItem[] = [
  { label: "Ruang Guru", href: "/guru", icon: GraduationCap },
];

type GuruTabId = "live" | "khat" | "jisr" | "rekap" | "materi";

interface TabDef {
  id: GuruTabId;
  label: string;
  icon: LucideIcon;
}

const TABS: TabDef[] = [
  { id: "live", label: "Pantauan Live", icon: Radio },
  { id: "khat", label: "Penilaian Khat", icon: PenLine },
  { id: "jisr", label: "Jisr Al-Kalam", icon: Swords },
  { id: "rekap", label: "Rekap Nilai", icon: Table2 },
  { id: "materi", label: "Kelola Materi", icon: BookPlus },
];

export default function GuruPage() {
  const router = useRouter();
  const [ok, setOk] = useState(false);
  const [tab, setTab] = useState<GuruTabId>("live");

  const [students, setStudents] = useState<RemoteStudentRecord[]>([]);
  const [remoteSubmissions, setRemoteSubmissions] = useState<RemoteKhatSubmission[]>([]);
  const [studentsConnected, setStudentsConnected] = useState(false);
  const [submissionsConnected, setSubmissionsConnected] = useState(false);
  const [localVersion, setLocalVersion] = useState(0);
  const [jisrResetKey, setJisrResetKey] = useState(0);

  // Modal 2 langkah untuk "Bersihkan Data Uji Coba"
  const [cleanupStep, setCleanupStep] = useState<0 | 1 | 2>(0);
  const [cleanupKeyword, setCleanupKeyword] = useState("");
  const [cleaning, setCleaning] = useState(false);
  const [cleanupNotice, setCleanupNotice] = useState<string | null>(null);

  useEffect(() => {
    if (!isTeacherAuthenticated()) {
      router.replace("/");
      return;
    }
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setOk(true);
  }, [router]);

  useEffect(() => {
    if (!ok) return;
    const unsubStudents = subscribeStudents((list, connected) => {
      setStudents(list);
      setStudentsConnected(connected);
    });
    const unsubSubmissions = subscribeSubmissions((list, connected) => {
      setRemoteSubmissions(list);
      setSubmissionsConnected(connected);
    });
    return () => {
      unsubStudents();
      unsubSubmissions();
    };
  }, [ok]);

  const mergedSubmissions = useMemo<RemoteKhatSubmission[]>(() => {
    const map = new Map<string, RemoteKhatSubmission>();

    for (const local of getCanvasSubmissions()) {
      map.set(local.id, {
        id: local.id,
        studentId: local.studentId ?? "local",
        studentName: local.studentName,
        mode: local.mode ?? (local.wordTarget === "Tulis Bebas" ? "bebas" : "contoh"),
        wordTarget: local.wordTarget || "Tulis Bebas",
        note: local.note,
        imageDataUrl: local.imageDataUrl,
        createdAt: local.createdAt,
        grade: local.grade ?? "",
        feedback: local.feedback ?? "",
        gradedAt: local.gradedAt,
        energyAwarded: typeof local.energyAwarded === "number" ? local.energyAwarded : 0,
      });
    }

    for (const remote of remoteSubmissions) {
      map.set(remote.id, remote);
    }

    return Array.from(map.values()).sort(
      (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    );
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [remoteSubmissions, localVersion]);

  if (!ok) return <div className="min-h-svh" aria-busy="true" />;

  const ungradedCount = mergedSubmissions.filter(
    (s) => !s.grade && !s.feedback
  ).length;
  const isLive = studentsConnected || submissionsConnected;

  const logout = () => {
    setTeacherAuthenticated(false);
    router.replace("/");
  };

  const closeCleanupModal = () => {
    if (cleaning) return;
    setCleanupStep(0);
    setCleanupKeyword("");
  };

  const handleConfirmCleanup = async () => {
    if (cleaning || cleanupKeyword.trim().toUpperCase() !== "HAPUS") return;
    setCleaning(true);
    setCleanupNotice(null);
    try {
      const okRemote = await clearAllTestDataInFirebase();
      clearLocalCanvasSubmissions();
      if (typeof window !== "undefined") {
        window.sessionStorage.removeItem("alkuttab_teacher_room_code");
      }
      setLocalVersion((v) => v + 1);
      setJisrResetKey((k) => k + 1);
      setCleanupStep(0);
      setCleanupKeyword("");
      setCleanupNotice(
        okRemote
          ? "Seluruh data uji coba di Firebase dan perangkat ini berhasil dibersihkan. Siap untuk sesi kelas baru!"
          : "Data lokal dibersihkan, namun penghapusan di Firebase gagal (periksa koneksi internet)."
      );
    } finally {
      setCleaning(false);
    }
  };

  return (
    <AppShell
      nav={GURU_NAV}
      logoHref="/guru"
      topRight={
        <div className="flex items-center gap-2">
          <span
            className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-semibold sm:px-3 ${
              isLive
                ? "border-brass bg-lapis text-parchment"
                : "border-rule bg-ivory text-ink-soft"
            }`}
          >
            {isLive ? (
              <Wifi className="h-3.5 w-3.5 text-brass" strokeWidth={2.2} />
            ) : (
              <WifiOff className="h-3.5 w-3.5" strokeWidth={2} />
            )}
            <span className="sm:hidden">{isLive ? "Live" : "Offline"}</span>
            <span className="hidden sm:inline">
              {isLive ? "Tersambung Live" : "Offline · Lokal"}
            </span>
          </span>

          <button type="button" onClick={logout} className="btn-paper !px-3 sm:!px-4">
            <LogOut className="h-4 w-4" strokeWidth={1.9} />
            Keluar
          </button>
        </div>
      }
    >
      <div className="rise flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold leading-tight text-lapis sm:text-4xl">
            Ruang Guru
          </h1>
          <p className="mt-2 max-w-[56ch] text-ink-soft">
            Pantau kelas, nilai tulisan Papan Khat, jalankan Jisr Al-Kalam, dan rekap
            nilai dari satu tempat.
          </p>
          <div aria-hidden className="mt-5 h-px w-24 bg-brass" />
        </div>

        <button
          type="button"
          onClick={() => {
            setCleanupNotice(null);
            setCleanupKeyword("");
            setCleanupStep(1);
          }}
          className="inline-flex min-h-11 items-center gap-2 rounded-xl border border-terracotta/45 bg-terracotta/10 px-4 text-xs font-semibold text-terracotta-deep transition-colors hover:border-terracotta hover:bg-terracotta/15 sm:text-sm"
        >
          <Trash2 className="h-4 w-4" strokeWidth={2} />
          Bersihkan Data Uji Coba
        </button>
      </div>

      {cleanupNotice && (
        <div
          role="status"
          aria-live="polite"
          className="mt-5 flex items-center justify-between gap-3 rounded-xl border border-brass bg-lapis px-4 py-3 text-xs font-semibold text-parchment shadow-[var(--shadow-paper)] sm:text-sm"
        >
          <span className="inline-flex items-center gap-2">
            <Check className="h-4 w-4 shrink-0 text-brass" strokeWidth={2.5} />
            {cleanupNotice}
          </span>
          <button
            type="button"
            onClick={() => setCleanupNotice(null)}
            aria-label="Tutup pemberitahuan"
            className="grid h-8 w-8 shrink-0 place-items-center rounded-full text-parchment/80 hover:bg-lapis-deep"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      )}

      <div
        role="tablist"
        aria-label="Bagian Ruang Guru"
        className="rise -mx-4 mt-8 flex gap-1 overflow-x-auto px-4 sm:mx-0 sm:px-0"
        style={{ animationDelay: "100ms" }}
      >
        {TABS.map((t) => {
          const active = t.id === tab;
          const Icon = t.icon;
          return (
            <button
              key={t.id}
              role="tab"
              type="button"
              aria-selected={active}
              aria-controls="guru-panel"
              id={`tab-${t.id}`}
              onClick={() => setTab(t.id)}
              className={`inline-flex min-h-11 shrink-0 items-center gap-2 rounded-t-lg border border-b-0 px-4 text-sm font-semibold transition-colors ${
                active
                  ? "border-rule bg-ivory text-lapis"
                  : "border-transparent text-ink-soft hover:text-lapis"
              }`}
            >
              <Icon
                className={`h-4 w-4 ${active ? "text-terracotta" : "text-ink-soft"}`}
                strokeWidth={1.9}
              />
              <span>{t.label}</span>
              {t.id === "khat" && ungradedCount > 0 && (
                <span className="rounded-full bg-terracotta px-2 py-0.5 text-[0.68rem] font-bold text-ivory tabular-nums">
                  {ungradedCount}
                </span>
              )}
            </button>
          );
        })}
      </div>

      <section
        id="guru-panel"
        role="tabpanel"
        aria-labelledby={`tab-${tab}`}
        className="rise paper -mt-px rounded-tl-none px-5 py-7 sm:px-8 sm:py-9"
        style={{ animationDelay: "160ms" }}
      >
        {tab === "live" && (
          <LiveMonitorTab
            students={students}
            submissionCount={mergedSubmissions.length}
          />
        )}

        {tab === "khat" && (
          <KhatGradingTab
            submissions={mergedSubmissions}
            onLocalGraded={() => setLocalVersion((v) => v + 1)}
          />
        )}

        {tab === "jisr" && <JisrHostTab key={jisrResetKey} />}

        {tab === "rekap" && (
          <GradeRecapTab
            students={students}
            submissions={mergedSubmissions}
          />
        )}

        {tab === "materi" && (
          <div className="mx-auto flex max-w-lg flex-col items-center py-8 text-center">
            <span
              className="grid h-16 w-16 place-items-center rounded-full text-lapis"
              style={{
                background: "radial-gradient(circle at 35% 30%, #fffaf0, #f1e2c4)",
                boxShadow:
                  "0 0 0 1px rgb(201 150 59 / 0.55), 0 0 0 5px #faf5eb, 0 0 0 6px rgb(201 150 59 / 0.28)",
              }}
            >
              <BookPlus className="h-7 w-7" strokeWidth={1.5} />
            </span>
            <h2 className="mt-6 text-xl font-bold text-lapis">Segera Hadir</h2>
            <p className="mt-2 text-ink-soft">
              Tempat menambah dan mengatur bab baru tanpa menyentuh kode.
            </p>
            <p className="mt-4 text-xs font-medium text-brass-deep">
              Belum tersedia pada prototipe saat ini. Penambahan bab langsung melalui
              arsitektur modular di <code>/data/chapters/</code>.
            </p>
          </div>
        )}
      </section>

      {/* Modal Konfirmasi 2 Langkah: Bersihkan Data Uji Coba */}
      {cleanupStep > 0 && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="cleanup-modal-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-lapis-deep/65 px-4 backdrop-blur-xs"
          onClick={closeCleanupModal}
        >
          <div
            className="paper relative w-full max-w-md p-6 shadow-[var(--shadow-paper-lift)]"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              disabled={cleaning}
              onClick={closeCleanupModal}
              aria-label="Tutup dialog"
              className="absolute right-3 top-3 grid h-10 w-10 place-items-center rounded-full text-ink-soft hover:bg-parchment-deep"
            >
              <X className="h-5 w-5" />
            </button>

            <div className="flex items-start gap-3 pr-8">
              <span className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-terracotta/15 text-terracotta-deep">
                <AlertTriangle className="h-5 w-5" strokeWidth={2} />
              </span>
              <div>
                <p className="text-[0.7rem] font-bold uppercase tracking-wider text-terracotta-deep">
                  Langkah {cleanupStep} dari 2
                </p>
                <h2 id="cleanup-modal-title" className="mt-0.5 text-lg font-bold text-lapis">
                  {cleanupStep === 1
                    ? "Bersihkan Semua Data Uji Coba?"
                    : "Konfirmasi Penghapusan Permanen"}
                </h2>
              </div>
            </div>

            {cleanupStep === 1 ? (
              <>
                <p className="mt-4 text-sm leading-relaxed text-ink-soft">
                  Tindakan ini akan menghapus seluruh data berikut di Firebase secara
                  permanen agar sesi kelas dimulai dari kondisi bersih:
                </p>
                <ul className="mt-3 space-y-1.5 rounded-xl border border-rule bg-parchment/70 px-4 py-3 text-xs font-semibold text-lapis">
                  <li>• Daftar siswa &amp; skor kuis (<code>students</code>)</li>
                  <li>• Seluruh kiriman &amp; nilai Papan Khat (<code>submissions</code> &amp; <code>studentSubmissions</code>)</li>
                  <li>• Seluruh ruang permainan Jisr Al-Kalam (<code>rooms</code>)</li>
                </ul>
                <p className="mt-3 text-xs font-medium text-terracotta-deep">
                  Pastikan Anda sudah mengekspor Rekap Nilai <code>.csv</code> bila masih
                  diperlukan. Data yang dihapus tidak dapat dikembalikan.
                </p>

                <div className="mt-6 flex flex-wrap justify-end gap-2.5">
                  <button type="button" onClick={closeCleanupModal} className="btn-paper">
                    Batal
                  </button>
                  <button
                    type="button"
                    onClick={() => setCleanupStep(2)}
                    className="btn-terracotta !min-h-11 !px-5 text-sm"
                  >
                    Lanjut ke Langkah 2
                  </button>
                </div>
              </>
            ) : (
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  void handleConfirmCleanup();
                }}
                className="mt-4"
              >
                <label
                  htmlFor="cleanup-confirm-input"
                  className="block text-sm font-medium text-ink"
                >
                  Ketik kata <strong className="font-bold text-terracotta-deep">HAPUS</strong>{" "}
                  di bawah ini untuk menghapus seluruh data secara permanen:
                </label>
                <input
                  id="cleanup-confirm-input"
                  type="text"
                  autoComplete="off"
                  autoFocus
                  value={cleanupKeyword}
                  onChange={(e) => setCleanupKeyword(e.target.value)}
                  placeholder="Ketik HAPUS"
                  className="mt-3 h-12 w-full rounded-xl border border-rule bg-parchment px-4 text-center font-mono text-base font-bold tracking-[0.2em] text-lapis uppercase outline-none focus:border-terracotta focus:ring-2 focus:ring-terracotta/20"
                />

                <div className="mt-6 flex flex-wrap justify-end gap-2.5">
                  <button
                    type="button"
                    disabled={cleaning}
                    onClick={() => {
                      setCleanupKeyword("");
                      setCleanupStep(1);
                    }}
                    className="btn-paper"
                  >
                    Kembali
                  </button>
                  <button
                    type="submit"
                    disabled={cleaning || cleanupKeyword.trim().toUpperCase() !== "HAPUS"}
                    className="btn-terracotta !min-h-11 !px-5 text-sm"
                  >
                    {cleaning ? "Membersihkan…" : "Hapus Semua Data"}
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}
    </AppShell>
  );
}
