"use client";

import { Download, Table2, Zap } from "lucide-react";
import type {
  RemoteKhatSubmission,
  RemoteStudentRecord,
} from "@/lib/realtime";

interface Props {
  students: RemoteStudentRecord[];
  submissions: RemoteKhatSubmission[];
}

interface RecapRow {
  studentId: string;
  name: string;
  quizScore: number;
  correctCount: number;
  totalQuestions: number;
  khatGrade: string;
  khatFeedback: string;
  energy: number;
  lastActive: number;
}

function escapeCsvCell(value: string | number): string {
  const str = String(value ?? "");
  if (/[",\r\n]/.test(str)) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

export default function GradeRecapTab({ students, submissions }: Props) {
  // Bangun peta kiriman Khat per siswa (prioritas yang sudah dinilai, lalu terbaru)
  const khatByStudent = new Map<string, RemoteKhatSubmission>();
  for (const sub of submissions) {
    const key = sub.studentId || sub.studentName.trim().toLowerCase();
    const existing = khatByStudent.get(key);
    if (!existing) {
      khatByStudent.set(key, sub);
      continue;
    }
    const existingHasGrade = Boolean(existing.grade || existing.feedback);
    const nextHasGrade = Boolean(sub.grade || sub.feedback);
    if (!existingHasGrade && nextHasGrade) {
      khatByStudent.set(key, sub);
    }
  }

  const rows: RecapRow[] = students.map((s) => {
    const sub =
      khatByStudent.get(s.studentId) ??
      khatByStudent.get(s.name.trim().toLowerCase());
    return {
      studentId: s.studentId,
      name: s.name,
      quizScore: s.quizScore,
      correctCount: s.correctCount,
      totalQuestions: s.totalQuestions,
      khatGrade: sub?.grade || (sub ? "Menunggu nilai" : "-"),
      khatFeedback: sub?.feedback || "",
      energy: s.energy,
      lastActive: s.lastActive,
    };
  });

  const handleExportCsv = () => {
    if (rows.length === 0) return;

    const header = [
      "No",
      "Nama Siswa",
      "Skor Kuis (%)",
      "Soal Benar",
      "Nilai Papan Khat",
      "Ulasan Papan Khat",
      "Energi",
      "Terakhir Aktif",
    ];

    const lines = [
      header.map(escapeCsvCell).join(","),
      ...rows.map((r, idx) =>
        [
          idx + 1,
          r.name,
          r.quizScore,
          `${r.correctCount}/${r.totalQuestions}`,
          r.khatGrade,
          r.khatFeedback,
          r.energy,
          r.lastActive
            ? new Date(r.lastActive).toLocaleString("id-ID")
            : "-",
        ]
          .map(escapeCsvCell)
          .join(",")
      ),
    ];

    const csvContent = "\uFEFF" + lines.join("\r\n");
    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const today = new Date().toISOString().slice(0, 10);

    const link = document.createElement("a");
    link.href = url;
    link.download = `rekap-nilai-alkuttab-${today}.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  if (rows.length === 0) {
    return (
      <div className="mx-auto flex max-w-lg flex-col items-center py-8 text-center">
        <span
          className="grid h-14 w-14 place-items-center rounded-full text-lapis"
          style={{
            background: "radial-gradient(circle at 35% 30%, #fffaf0, #f1e2c4)",
            boxShadow:
              "0 0 0 1px rgb(201 150 59 / 0.55), 0 0 0 5px #faf5eb, 0 0 0 6px rgb(201 150 59 / 0.28)",
          }}
        >
          <Table2 className="h-6 w-6" strokeWidth={1.6} />
        </span>
        <h2 className="mt-5 text-lg font-bold text-lapis">
          Belum ada nilai untuk direkap
        </h2>
        <p className="mt-1.5 text-sm text-ink-soft">
          Progres dan skor kelas bisa diekspor ke berkas <code>.csv</code> setelah
          siswa masuk dan mengerjakan latihan.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-bold text-lapis">Rekap Nilai Kelas</h2>
          <p className="text-xs text-ink-soft">
            Ringkasan nilai kuis, Papan Khat, dan sisa Energi seluruh siswa ({rows.length}{" "}
            siswa).
          </p>
        </div>

        <button
          type="button"
          onClick={handleExportCsv}
          className="btn-terracotta !min-h-11 !px-5 text-sm"
        >
          <Download className="h-4 w-4" strokeWidth={2} />
          Ekspor .csv
        </button>
      </div>

      {/* Kartu HP */}
      <ul className="grid gap-3 md:hidden" aria-label="Rekap nilai siswa">
        {rows.map((r, idx) => (
          <li
            key={r.studentId}
            className="rounded-xl border border-rule bg-parchment/55 p-4"
          >
            <div className="flex items-center justify-between gap-2">
              <p className="font-bold text-lapis">
                {idx + 1}. {r.name}
              </p>
              <span className="inline-flex items-center gap-1 rounded-full border border-brass/60 bg-brass/15 px-2.5 py-0.5 text-xs font-bold text-lapis-deep tabular-nums">
                <Zap className="h-3 w-3 text-brass-deep" fill="currentColor" />
                {r.energy}
              </span>
            </div>
            <div className="mt-2.5 grid grid-cols-2 gap-2 text-xs">
              <div className="rounded-lg border border-rule/80 bg-ivory px-3 py-2">
                <p className="text-ink-soft">Skor Kuis</p>
                <p className="mt-0.5 font-bold text-lapis tabular-nums">
                  {r.quizScore}% ({r.correctCount}/{r.totalQuestions})
                </p>
              </div>
              <div className="rounded-lg border border-rule/80 bg-ivory px-3 py-2">
                <p className="text-ink-soft">Papan Khat</p>
                <p className="mt-0.5 font-bold text-lapis">{r.khatGrade}</p>
              </div>
            </div>
          </li>
        ))}
      </ul>

      {/* Tabel Desktop */}
      <div className="hidden overflow-x-auto rounded-xl border border-rule md:block">
        <table className="w-full border-collapse text-left text-sm">
          <thead className="border-b border-rule bg-parchment/90 text-xs font-semibold uppercase tracking-wide text-ink-soft">
            <tr>
              <th className="px-4 py-3">No</th>
              <th className="px-4 py-3">Nama Siswa</th>
              <th className="px-4 py-3">Skor Kuis</th>
              <th className="px-4 py-3">Nilai Papan Khat</th>
              <th className="px-4 py-3 text-right">Energi</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-rule/70 bg-ivory">
            {rows.map((r, idx) => (
              <tr key={r.studentId} className="hover:bg-parchment/40">
                <td className="px-4 py-3 tabular-nums text-ink-soft">{idx + 1}</td>
                <td className="px-4 py-3 font-semibold text-lapis">{r.name}</td>
                <td className="px-4 py-3 tabular-nums text-ink">
                  <span className="font-bold text-lapis">{r.quizScore}%</span>{" "}
                  <span className="text-xs text-ink-soft">
                    ({r.correctCount}/{r.totalQuestions})
                  </span>
                </td>
                <td className="px-4 py-3">
                  <span
                    className={`inline-flex rounded-full border px-2.5 py-0.5 text-xs font-semibold ${
                      r.khatGrade !== "-" && r.khatGrade !== "Menunggu nilai"
                        ? "border-brass bg-lapis text-parchment"
                        : "border-rule bg-parchment text-ink-soft"
                    }`}
                  >
                    {r.khatGrade}
                  </span>
                </td>
                <td className="px-4 py-3 text-right font-bold text-lapis tabular-nums">
                  {r.energy}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
