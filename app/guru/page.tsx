"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import {
  BookPlus,
  GraduationCap,
  LogOut,
  PenLine,
  Radio,
  Swords,
  Table2,
  Wifi,
  WifiOff,
  type LucideIcon,
} from "lucide-react";
import AppShell, { type NavItem } from "@/components/AppShell";
import GradeRecapTab from "@/components/guru/GradeRecapTab";
import JisrHostTab from "@/components/guru/JisrHostTab";
import KhatGradingTab from "@/components/guru/KhatGradingTab";
import LiveMonitorTab from "@/components/guru/LiveMonitorTab";
import {
  subscribeStudents,
  subscribeSubmissions,
  type RemoteKhatSubmission,
  type RemoteStudentRecord,
} from "@/lib/realtime";
import {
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
        wordTarget: local.wordTarget || "Tulis Bebas",
        note: local.note,
        imageDataUrl: local.imageDataUrl,
        createdAt: local.createdAt,
        grade: local.grade ?? "",
        feedback: local.feedback ?? "",
        gradedAt: local.gradedAt,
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

  return (
    <AppShell
      nav={GURU_NAV}
      logoHref="/guru"
      topRight={
        <div className="flex items-center gap-2">
          <span
            className={`hidden items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-semibold sm:inline-flex ${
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
            {isLive ? "Tersambung Live" : "Offline · Lokal"}
          </span>

          <button type="button" onClick={logout} className="btn-paper">
            <LogOut className="h-4 w-4" strokeWidth={1.9} />
            Keluar
          </button>
        </div>
      }
    >
      <div className="rise flex flex-wrap items-end justify-between gap-3">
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
      </div>

      <div
        role="tablist"
        aria-label="Bagian Ruang Guru"
        className="rise -mx-5 mt-8 flex gap-1 overflow-x-auto px-5 sm:mx-0 sm:px-0"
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

        {tab === "jisr" && <JisrHostTab />}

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
    </AppShell>
  );
}
