"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  AlertTriangle,
  BookPlus,
  Check,
  Copy,
  GraduationCap,
  LogOut,
  PenLine,
  Radio,
  School,
  Swords,
  Table2,
  Trash2,
  Wifi,
  WifiOff,
  X,
  type LucideIcon,
} from "lucide-react";
import AlkuttabLogo from "@/components/AlkuttabLogo";
import AppShell, { type NavItem } from "@/components/AppShell";
import ContentManagerTab from "@/components/guru/ContentManagerTab";
import GradeRecapTab from "@/components/guru/GradeRecapTab";
import JisrHostTab from "@/components/guru/JisrHostTab";
import KhatGradingTab from "@/components/guru/KhatGradingTab";
import LiveMonitorTab from "@/components/guru/LiveMonitorTab";
import TeacherGate from "@/components/guru/TeacherGate";
import {
  DEFAULT_TEACHER_CLASS,
  isDefaultClassCode,
  resolveClassCode,
  type TeacherClassSession,
} from "@/lib/classes";
import {
  collectClassQuizKeys,
  computeQuizProgress,
  type TeacherMaterials,
} from "@/lib/classMaterials";
import { copyTextToClipboard } from "@/lib/clipboard";
import {
  clearClassTestDataInFirebase,
  subscribeAllClassMaterials,
  subscribeStudents,
  subscribeSubmissions,
  type RemoteKhatSubmission,
  type RemoteStudentRecord,
} from "@/lib/realtime";
import {
  clearLocalCanvasSubmissions,
  getCanvasSubmissions,
  getTeacherClass,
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
  const [authChecked, setAuthChecked] = useState(false);
  const [teacherClass, setTeacherClassState] =
    useState<TeacherClassSession>(DEFAULT_TEACHER_CLASS);
  const [codeCopied, setCodeCopied] = useState(false);
  const [tab, setTab] = useState<GuruTabId>("live");

  const [students, setStudents] = useState<RemoteStudentRecord[]>([]);
  const [remoteSubmissions, setRemoteSubmissions] = useState<RemoteKhatSubmission[]>([]);
  const [classMaterialsBySlug, setClassMaterialsBySlug] = useState<
    Record<string, TeacherMaterials>
  >({});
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
    // Sesi lama (sebelum v3) tanpa data kelas otomatis dibaca sebagai kelas DEFAULT.
    if (isTeacherAuthenticated()) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setTeacherClassState(getTeacherClass());
      setOk(true);
    }
    setAuthChecked(true);
  }, []);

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

  const activeClassCode = teacherClass.code;

  useEffect(() => {
    if (!ok) return;
    const unsubMaterials = subscribeAllClassMaterials(activeClassCode, (bySlug) => {
      setClassMaterialsBySlug(bySlug);
    });
    return () => {
      unsubMaterials();
      setClassMaterialsBySlug({});
    };
  }, [ok, activeClassCode]);

  const mergedSubmissions = useMemo<RemoteKhatSubmission[]>(() => {
    const map = new Map<string, RemoteKhatSubmission>();

    for (const local of getCanvasSubmissions()) {
      map.set(local.id, {
        id: local.id,
        studentId: local.studentId ?? "local",
        studentName: local.studentName,
        classCode: resolveClassCode(local.classCode),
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

  // ── Total soal kuis aktif di kelas (bawaan + CMS guru) ──
  const validClassQuizKeys = useMemo(
    () => collectClassQuizKeys(classMaterialsBySlug),
    [classMaterialsBySlug]
  );

  // ── Isolasi per kelas: hanya siswa & kiriman milik kelas aktif yang tampil ──
  const classStudents = useMemo<RemoteStudentRecord[]>(
    () =>
      students
        .filter((s) => resolveClassCode(s.classCode) === activeClassCode)
        .map((s) => {
          const progress = computeQuizProgress(s.completedQuizKeys, validClassQuizKeys, {
            correctCount: s.correctCount,
            totalQuestions: s.totalQuestions,
          });
          return {
            ...s,
            correctCount: progress.correctCount,
            totalQuestions: progress.totalQuestions,
            quizScore: progress.quizScore,
          };
        }),
    [students, activeClassCode, validClassQuizKeys]
  );

  // Isolasi langsung via `sub.classCode` (kiriman lama tanpa `classCode` dinormalkan ke "DEFAULT").
  const classSubmissions = useMemo<RemoteKhatSubmission[]>(
    () =>
      mergedSubmissions.filter(
        (sub) => resolveClassCode(sub.classCode) === activeClassCode
      ),
    [mergedSubmissions, activeClassCode]
  );

  if (!authChecked) return <div className="min-h-svh" aria-busy="true" />;

  if (!ok) {
    return (
      <main className="relative mx-auto flex min-h-svh w-full max-w-md flex-col justify-center px-4 py-10">
        <div className="mb-6 flex justify-center">
          <AlkuttabLogo size="md" href="/" />
        </div>
        <div className="paper p-6 sm:p-7">
          <TeacherGate
            onSuccess={() => {
              setTeacherClassState(getTeacherClass());
              setOk(true);
            }}
          />
        </div>
        <Link
          href="/"
          className="mx-auto mt-5 inline-flex min-h-11 items-center px-3 text-sm font-semibold text-ink-soft hover:text-lapis"
        >
          Kembali ke Halaman Depan
        </Link>
      </main>
    );
  }

  const ungradedCount = classSubmissions.filter(
    (s) => !s.grade && !s.feedback
  ).length;
  const isLive = studentsConnected || submissionsConnected;

  const logout = () => {
    setTeacherAuthenticated(false);
    router.replace("/");
  };

  const handleCopyCode = async () => {
    const copied = await copyTextToClipboard(teacherClass.code);
    setCodeCopied(copied);
    if (copied) window.setTimeout(() => setCodeCopied(false), 2200);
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
      const roomCode =
        typeof window !== "undefined"
          ? window.sessionStorage.getItem("alkuttab_teacher_room_code")
          : null;
      const okRemote = await clearClassTestDataInFirebase({
        studentIds: classStudents.map((s) => s.studentId),
        submissionIds: classSubmissions.map((s) => s.id),
        roomCode,
      });
      clearLocalCanvasSubmissions(activeClassCode);
      if (typeof window !== "undefined") {
        window.sessionStorage.removeItem("alkuttab_teacher_room_code");
      }
      setLocalVersion((v) => v + 1);
      setJisrResetKey((k) => k + 1);
      setCleanupStep(0);
      setCleanupKeyword("");
      setCleanupNotice(
        okRemote
          ? "Data uji coba kelas ini di Firebase dan perangkat ini berhasil dibersihkan. Siap untuk sesi kelas baru!"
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
      hideClassBadge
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
            Pantau kelas, nilai tulisan Papan Khat, jalankan Jisr Al-Kalam, kelola materi
            tambahan, dan rekap nilai dari satu tempat.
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

      {/* Lencana Kode Kelas Aktif */}
      <section
        aria-label="Kode kelas aktif"
        className="rise mt-6 flex flex-wrap items-center justify-between gap-x-6 gap-y-3 rounded-2xl border border-brass/60 bg-ivory px-4 py-3.5 shadow-[var(--shadow-paper)] sm:px-5"
        style={{ animationDelay: "60ms" }}
      >
        <div className="flex min-w-0 items-center gap-3">
          <span className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-lapis text-brass">
            <School className="h-5 w-5" strokeWidth={1.8} />
          </span>
          <div className="min-w-0">
            <p className="text-[0.7rem] font-bold uppercase tracking-wider text-brass-deep">
              Kode Kelas Aktif
            </p>
            <p className="truncate text-base font-bold text-lapis">{teacherClass.name}</p>
            <p className="text-xs text-ink-soft">
              {teacherClass.teacherName
                ? `Guru: ${teacherClass.teacherName}`
                : isDefaultClassCode(teacherClass.code)
                  ? "Siswa cukup mengosongkan kolom Kode Kelas."
                  : "Bagikan kode ini ke siswa."}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <span
            className="rounded-xl border border-rule bg-parchment px-3.5 py-2 font-mono text-lg font-bold tracking-[0.25em] text-lapis select-all"
            aria-label={`Kode kelas ${teacherClass.code.split("").join(" ")}`}
          >
            {teacherClass.code}
          </span>
          <button type="button" onClick={handleCopyCode} className="btn-paper shrink-0 !px-3.5">
            {codeCopied ? (
              <>
                <Check className="h-4 w-4 text-brass-deep" strokeWidth={2.4} />
                Tersalin
              </>
            ) : (
              <>
                <Copy className="h-4 w-4" strokeWidth={1.9} />
                Salin Kode
              </>
            )}
          </button>
        </div>
      </section>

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
            students={classStudents}
            submissionCount={classSubmissions.length}
          />
        )}

        {tab === "khat" && (
          <KhatGradingTab
            submissions={classSubmissions}
            onLocalGraded={() => setLocalVersion((v) => v + 1)}
          />
        )}

        {tab === "jisr" && <JisrHostTab key={jisrResetKey} />}

        {tab === "rekap" && (
          <GradeRecapTab
            students={classStudents}
            submissions={classSubmissions}
            classTotalQuestions={validClassQuizKeys.size}
          />
        )}

        {tab === "materi" && <ContentManagerTab key={teacherClass.code} classCode={teacherClass.code} />}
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
                    ? "Bersihkan Data Uji Coba Kelas Ini?"
                    : "Konfirmasi Penghapusan Permanen"}
                </h2>
              </div>
            </div>

            {cleanupStep === 1 ? (
              <>
                <p className="mt-4 text-sm leading-relaxed text-ink-soft">
                  Tindakan ini hanya menghapus data milik{" "}
                  <strong className="font-semibold text-lapis">{teacherClass.name}</strong>{" "}
                  di Firebase secara permanen agar sesi kelas dimulai dari kondisi bersih. Kelas
                  lain dan materi CMS tidak ikut terhapus:
                </p>
                <ul className="mt-3 space-y-1.5 rounded-xl border border-rule bg-parchment/70 px-4 py-3 text-xs font-semibold text-lapis">
                  <li>• Daftar siswa &amp; skor kuis kelas ini (<code>students</code>)</li>
                  <li>• Kiriman &amp; nilai Papan Khat siswa kelas ini (<code>submissions</code> &amp; <code>studentSubmissions</code>)</li>
                  <li>• Ruang Jisr Al-Kalam yang sedang kamu host (<code>rooms</code>)</li>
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
