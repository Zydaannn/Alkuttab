"use client";

import { useEffect, useState } from "react";
import { Award, Check, PenLine, Plus, Radio, Users, X, Zap } from "lucide-react";
import {
  grantBonusEnergyToAllStudents,
  grantBonusEnergyToStudent,
  type RemoteStudentRecord,
} from "@/lib/realtime";

interface Props {
  students: RemoteStudentRecord[];
  submissionCount: number;
}

const ACTIVE_WINDOW_MS = 5 * 60 * 1000;

function formatLastActive(ts: number, now: number): {
  label: string;
  isActive: boolean;
} {
  if (!ts) return { label: "Baru saja", isActive: false };
  const diff = Math.max(0, now - ts);
  if (diff <= ACTIVE_WINDOW_MS) {
    return { label: "Aktif", isActive: true };
  }
  const minutes = Math.floor(diff / 60_000);
  if (minutes < 60) return { label: `${minutes} mnt lalu`, isActive: false };
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return { label: `${hours} jam lalu`, isActive: false };
  const days = Math.floor(hours / 24);
  return { label: `${days} hr lalu`, isActive: false };
}

export default function LiveMonitorTab({ students, submissionCount }: Props) {
  const [now, setNow] = useState(() => Date.now());
  const [busyStudentId, setBusyStudentId] = useState<string | null>(null);
  const [recentBoostedId, setRecentBoostedId] = useState<string | null>(null);
  const [classConfirmOpen, setClassConfirmOpen] = useState(false);
  const [classBoosting, setClassBoosting] = useState(false);
  const [boostNotice, setBoostNotice] = useState<string | null>(null);

  useEffect(() => {
    const id = window.setInterval(() => setNow(Date.now()), 30_000);
    return () => window.clearInterval(id);
  }, []);

  const handleGrantStudent = async (student: RemoteStudentRecord) => {
    if (busyStudentId || classBoosting) return;
    setBusyStudentId(student.studentId);
    setBoostNotice(null);
    try {
      const ok = await grantBonusEnergyToStudent(student.studentId, 5);
      if (ok) {
        setRecentBoostedId(student.studentId);
        setBoostNotice(`+5 Energi dikirim ke HP ${student.name}.`);
        window.setTimeout(() => {
          setRecentBoostedId((cur) => (cur === student.studentId ? null : cur));
        }, 2000);
      } else {
        setBoostNotice("Gagal mengirim bonus Energi. Periksa koneksi internet.");
      }
    } finally {
      setBusyStudentId(null);
    }
  };

  const handleGrantClass = async () => {
    if (classBoosting || students.length === 0) return;
    setClassBoosting(true);
    setBoostNotice(null);
    try {
      const ok = await grantBonusEnergyToAllStudents(
        students.map((s) => s.studentId),
        10
      );
      setClassConfirmOpen(false);
      setBoostNotice(
        ok
          ? `+10 Energi berhasil dikirim ke seluruh ${students.length} siswa terdaftar.`
          : "Gagal mengisi ulang Energi kelas. Periksa koneksi internet."
      );
    } finally {
      setClassBoosting(false);
    }
  };

  const activeCount = students.filter(
    (s) => s.lastActive > 0 && now - s.lastActive <= ACTIVE_WINDOW_MS
  ).length;

  const avgQuiz =
    students.length > 0
      ? Math.min(
          100,
          Math.max(
            0,
            Math.round(
              students.reduce((sum, s) => sum + Math.min(100, Math.max(0, s.quizScore)), 0) /
                students.length
            )
          )
        )
      : 0;

  return (
    <div className="space-y-6">
      {/* Ringkasan Angka Kelas */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 sm:gap-4">
        <div className="rounded-xl border border-rule bg-parchment/70 p-4">
          <div className="flex items-center justify-between text-xs font-semibold text-ink-soft">
            <span>Total Siswa</span>
            <Users className="h-4 w-4 text-lapis" strokeWidth={1.9} />
          </div>
          <p className="mt-2 text-2xl font-bold text-lapis tabular-nums sm:text-3xl">
            {students.length}
          </p>
        </div>

        <div className="rounded-xl border border-rule bg-parchment/70 p-4">
          <div className="flex items-center justify-between text-xs font-semibold text-ink-soft">
            <span>Aktif (5 mnt)</span>
            <Radio className="h-4 w-4 text-terracotta" strokeWidth={1.9} />
          </div>
          <p className="mt-2 text-2xl font-bold text-lapis tabular-nums sm:text-3xl">
            {activeCount}
          </p>
        </div>

        <div className="rounded-xl border border-rule bg-parchment/70 p-4">
          <div className="flex items-center justify-between text-xs font-semibold text-ink-soft">
            <span>Rata-rata Kuis</span>
            <Award className="h-4 w-4 text-brass-deep" strokeWidth={1.9} />
          </div>
          <p className="mt-2 text-2xl font-bold text-lapis tabular-nums sm:text-3xl">
            {avgQuiz}%
          </p>
        </div>

        <div className="rounded-xl border border-rule bg-parchment/70 p-4">
          <div className="flex items-center justify-between text-xs font-semibold text-ink-soft">
            <span>Kiriman Khat</span>
            <PenLine className="h-4 w-4 text-lapis" strokeWidth={1.9} />
          </div>
          <p className="mt-2 text-2xl font-bold text-lapis tabular-nums sm:text-3xl">
            {submissionCount}
          </p>
        </div>
      </div>

      {students.length > 0 && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-rule bg-parchment/60 px-4 py-3">
          <div>
            <p className="text-xs font-bold text-lapis sm:text-sm">
              Cadangan Energi Kelas
            </p>
            <p className="text-xs text-ink-soft">
              Tambahkan Energi darurat ke satu siswa (+5) atau seluruh kelas (+10) bila
              diperlukan di tengah pelajaran.
            </p>
          </div>
          <button
            type="button"
            disabled={classBoosting}
            onClick={() => setClassConfirmOpen(true)}
            className="btn-terracotta !min-h-10 shrink-0 !px-4 text-xs sm:text-sm"
          >
            <Zap className="h-4 w-4" fill="currentColor" strokeWidth={2} />
            Isi Ulang Kelas (+10 Energi)
          </button>
        </div>
      )}

      {boostNotice && (
        <div
          role="status"
          aria-live="polite"
          className="flex items-center justify-between gap-3 rounded-xl border border-brass bg-lapis px-4 py-2.5 text-xs font-semibold text-parchment shadow-xs sm:text-sm"
        >
          <span className="inline-flex items-center gap-2">
            <Check className="h-4 w-4 shrink-0 text-brass" strokeWidth={2.5} />
            {boostNotice}
          </span>
          <button
            type="button"
            onClick={() => setBoostNotice(null)}
            aria-label="Tutup pemberitahuan"
            className="grid h-8 w-8 shrink-0 place-items-center rounded-full text-parchment/80 hover:bg-lapis-deep"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      )}

      {students.length === 0 ? (
        <div className="mx-auto flex max-w-lg flex-col items-center py-8 text-center">
          <span
            className="grid h-14 w-14 place-items-center rounded-full text-lapis"
            style={{
              background: "radial-gradient(circle at 35% 30%, #fffaf0, #f1e2c4)",
              boxShadow:
                "0 0 0 1px rgb(201 150 59 / 0.55), 0 0 0 5px #faf5eb, 0 0 0 6px rgb(201 150 59 / 0.28)",
            }}
          >
            <Radio className="h-6 w-6" strokeWidth={1.6} />
          </span>
          <h2 className="mt-5 text-lg font-bold text-lapis">
            Menunggu siswa bergabung
          </h2>
          <p className="mt-1.5 text-sm text-ink-soft">
            Begitu siswa masuk dengan nama panggilan, menyelesaikan kuis, atau memakai
            Energi, datanya akan langsung muncul di sini secara realtime.
          </p>
        </div>
      ) : (
        <>
          {/* Tampilan Kartu di HP */}
          <ul className="grid gap-3 md:hidden" aria-label="Daftar siswa aktif">
            {students.map((s) => {
              const status = formatLastActive(s.lastActive, now);
              return (
                <li
                  key={s.studentId}
                  className="rounded-xl border border-rule bg-parchment/55 p-4"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <p className="font-bold text-lapis">{s.name}</p>
                      <p className="mt-0.5 text-xs text-ink-soft tabular-nums">
                        Kuis: <strong className="text-ink">{s.quizScore}%</strong> (
                        {s.correctCount}/{s.totalQuestions} soal)
                      </p>
                    </div>
                    <span
                      className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[0.7rem] font-semibold ${
                        status.isActive
                          ? "border-brass bg-lapis text-parchment"
                          : "border-rule bg-ivory text-ink-soft"
                      }`}
                    >
                      <span
                        aria-hidden
                        className={`h-1.5 w-1.5 rounded-full ${
                          status.isActive ? "bg-brass" : "bg-ink-soft/45"
                        }`}
                      />
                      {status.label}
                    </span>
                  </div>

                  <div className="mt-3 flex items-center justify-between gap-2 border-t border-rule/70 pt-2.5 text-xs">
                    <span className="inline-flex items-center gap-1 font-bold text-lapis tabular-nums">
                      <Zap
                        className="h-3.5 w-3.5 text-brass-deep"
                        fill="currentColor"
                      />
                      {s.energy} Energi
                    </span>
                    <button
                      type="button"
                      disabled={busyStudentId === s.studentId || classBoosting}
                      onClick={() => void handleGrantStudent(s)}
                      className="inline-flex min-h-9 items-center gap-1 rounded-full border border-brass/70 bg-ivory px-3 text-xs font-bold text-lapis transition-colors hover:border-lapis hover:bg-brass/15 disabled:opacity-60"
                    >
                      {recentBoostedId === s.studentId ? (
                        <>
                          <Check className="h-3.5 w-3.5 text-brass-deep" strokeWidth={2.5} />
                          +5 Terkirim
                        </>
                      ) : (
                        <>
                          <Plus className="h-3.5 w-3.5 text-brass-deep" strokeWidth={2.5} />
                          5 Energi
                        </>
                      )}
                    </button>
                  </div>
                </li>
              );
            })}
          </ul>

          {/* Tabel Bersih di Desktop */}
          <div className="hidden overflow-x-auto rounded-xl border border-rule md:block">
            <table className="w-full border-collapse text-left text-sm">
              <thead className="border-b border-rule bg-parchment/90 text-xs font-semibold uppercase tracking-wide text-ink-soft">
                <tr>
                  <th className="px-4 py-3">Nama Siswa</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3">Skor Kuis</th>
                  <th className="px-4 py-3 text-right">Energi</th>
                  <th className="px-4 py-3 text-right">Cadangan</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-rule/70 bg-ivory">
                {students.map((s) => {
                  const status = formatLastActive(s.lastActive, now);
                  return (
                    <tr key={s.studentId} className="hover:bg-parchment/40">
                      <td className="px-4 py-3 font-semibold text-lapis">{s.name}</td>
                      <td className="px-4 py-3">
                        <span
                          className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-semibold ${
                            status.isActive
                              ? "border-brass bg-lapis text-parchment"
                              : "border-rule bg-parchment text-ink-soft"
                          }`}
                        >
                          <span
                            aria-hidden
                            className={`h-1.5 w-1.5 rounded-full ${
                              status.isActive ? "bg-brass" : "bg-ink-soft/45"
                            }`}
                          />
                          {status.label}
                        </span>
                      </td>
                      <td className="px-4 py-3 tabular-nums text-ink">
                        <span className="font-bold text-lapis">{s.quizScore}%</span>{" "}
                        <span className="text-xs text-ink-soft">
                          ({s.correctCount}/{s.totalQuestions} soal)
                        </span>
                      </td>
                      <td className="px-4 py-3 text-right">
                        <span className="inline-flex items-center gap-1 rounded-full border border-brass/60 bg-brass/15 px-3 py-0.5 text-xs font-bold text-lapis-deep tabular-nums">
                          <Zap
                            className="h-3.5 w-3.5 text-brass-deep"
                            fill="currentColor"
                          />
                          {s.energy}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-right">
                        <button
                          type="button"
                          disabled={busyStudentId === s.studentId || classBoosting}
                          onClick={() => void handleGrantStudent(s)}
                          className="inline-flex min-h-9 items-center gap-1 rounded-full border border-brass/70 bg-parchment px-3 text-xs font-bold text-lapis transition-colors hover:border-lapis hover:bg-brass/20 disabled:opacity-60"
                        >
                          {recentBoostedId === s.studentId ? (
                            <>
                              <Check className="h-3.5 w-3.5 text-brass-deep" strokeWidth={2.5} />
                              Terkirim
                            </>
                          ) : (
                            <>
                              <Plus className="h-3.5 w-3.5 text-brass-deep" strokeWidth={2.5} />
                              5 Energi
                            </>
                          )}
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </>
      )}

      {/* Modal Konfirmasi Isi Ulang Kelas (+10 Energi) */}
      {classConfirmOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="class-boost-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-lapis-deep/60 px-4 backdrop-blur-xs"
          onClick={() => !classBoosting && setClassConfirmOpen(false)}
        >
          <div
            className="paper relative w-full max-w-md p-6 shadow-[var(--shadow-paper-lift)]"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              disabled={classBoosting}
              onClick={() => setClassConfirmOpen(false)}
              aria-label="Tutup konfirmasi"
              className="absolute right-3 top-3 grid h-10 w-10 place-items-center rounded-full text-ink-soft hover:bg-parchment-deep"
            >
              <X className="h-5 w-5" />
            </button>

            <div className="flex items-start gap-3 pr-8">
              <span className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-brass/25 text-lapis">
                <Zap className="h-5 w-5 text-brass-deep" fill="currentColor" />
              </span>
              <div>
                <h3 id="class-boost-title" className="text-lg font-bold text-lapis">
                  Isi Ulang Energi Seluruh Kelas?
                </h3>
                <p className="mt-1.5 text-sm leading-relaxed text-ink-soft">
                  Setiap siswa yang terdaftar ({students.length} siswa) akan langsung
                  menerima tambahan <strong className="text-lapis">+10 Energi</strong> di
                  HP masing-masing secara otomatis.
                </p>
              </div>
            </div>

            <div className="mt-6 flex flex-wrap justify-end gap-2.5">
              <button
                type="button"
                disabled={classBoosting}
                onClick={() => setClassConfirmOpen(false)}
                className="btn-paper"
              >
                Batal
              </button>
              <button
                type="button"
                disabled={classBoosting}
                onClick={() => void handleGrantClass()}
                className="btn-terracotta !min-h-11 !px-5 text-sm"
              >
                {classBoosting ? "Mengirim…" : "Ya, Kirim +10 Energi"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
