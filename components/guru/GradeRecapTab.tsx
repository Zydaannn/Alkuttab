"use client";

import { useEffect, useMemo, useState } from "react";
import {
  Award,
  BookOpenCheck,
  ChevronDown,
  ChevronUp,
  Clock,
  Download,
  Info,
  PenLine,
  Radio,
  Table2,
  Users,
  Zap,
} from "lucide-react";
import type {
  RemoteKhatSubmission,
  RemoteStudentRecord,
} from "@/lib/realtime";

interface Props {
  students: RemoteStudentRecord[];
  submissions: RemoteKhatSubmission[];
  /** Total soal kuis aktif di kelas ini (soal bawaan + soal tambahan CMS guru). */
  classTotalQuestions?: number;
}

interface KhatSummary {
  total: number;
  contohCount: number;
  bebasCount: number;
  gradedCount: number;
  pendingCount: number;
  bestGradeLabel: string;
  bestGradeCsv: string;
  bestFeedback: string;
  hasGrade: boolean;
}

interface RecapRow {
  studentId: string;
  name: string;
  quizScore: number;
  correctCount: number;
  totalQuestions: number;
  khat: KhatSummary;
  energy: number;
  lastActive: number;
}

const ACTIVE_WINDOW_MS = 5 * 60 * 1000;

const ASSESSMENT_COMPONENTS = [
  {
    icon: BookOpenCheck,
    title: "Kuis 5 Indikator",
    description:
      "Progres soal benar dari latihan Maharah Kitabah (menyusun huruf, menyusun kalimat, dikte audio, menyalin kata, dan identifikasi pola).",
    accentCls: "border-lapis/25 bg-lapis/8 text-lapis",
  },
  {
    icon: PenLine,
    title: "Papan Khat",
    description:
      "Jumlah karya terkirim (Contoh Kata & Tulis Bebas) beserta predikat terbaik atau terakhir dari guru (Mumtaz, Jayyid Jiddan, Jayyid).",
    accentCls: "border-plum/30 bg-plum/10 text-plum",
  },
  {
    icon: Zap,
    title: "Keaktifan & Energi",
    description:
      "Total Energi terkini yang dihimpun siswa dari latihan Kuis, penilaian PR Tulis Bebas, dan cadangan Energi dari guru.",
    accentCls: "border-brass/50 bg-brass/15 text-brass-deep",
  },
] as const;

function formatLastActive(
  ts: number,
  now: number
): { label: string; isActive: boolean } {
  if (!ts) return { label: "Belum tercatat", isActive: false };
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

function getPredikatRank(grade: string): {
  tier: number;
  numeric: number;
  arabic: string;
} {
  const lower = grade.toLowerCase();
  const numMatch = grade.match(/\b(100|[1-9]?\d)\b/);
  const numeric = numMatch ? Number(numMatch[1]) : 0;

  if (lower.includes("mumtaz")) {
    return { tier: 3, numeric, arabic: "مُمْتَازٌ" };
  }
  if (lower.includes("jayyid jiddan")) {
    return { tier: 2, numeric, arabic: "جَيِّدٌ جِدًّا" };
  }
  if (lower.includes("jayyid")) {
    return { tier: 1, numeric, arabic: "جَيِّدٌ" };
  }
  return { tier: 0, numeric, arabic: "" };
}

function formatGradeForCsv(grade: string): string {
  const trimmed = grade.trim();
  if (!trimmed) return "-";
  const { arabic } = getPredikatRank(trimmed);
  if (arabic && !trimmed.includes(arabic)) {
    return `${trimmed} (${arabic})`;
  }
  return trimmed;
}

function summarizeStudentKhat(items: RemoteKhatSubmission[]): KhatSummary {
  if (items.length === 0) {
    return {
      total: 0,
      contohCount: 0,
      bebasCount: 0,
      gradedCount: 0,
      pendingCount: 0,
      bestGradeLabel: "Belum ada",
      bestGradeCsv: "-",
      bestFeedback: "",
      hasGrade: false,
    };
  }

  let contohCount = 0;
  let bebasCount = 0;
  const gradedItems: RemoteKhatSubmission[] = [];

  for (const item of items) {
    if (item.mode === "bebas") bebasCount += 1;
    else contohCount += 1;
    if (item.grade.trim()) {
      gradedItems.push(item);
    }
  }

  const gradedCount = gradedItems.length;
  const pendingCount = items.length - gradedCount;

  if (gradedItems.length === 0) {
    return {
      total: items.length,
      contohCount,
      bebasCount,
      gradedCount: 0,
      pendingCount,
      bestGradeLabel: "Menunggu nilai",
      bestGradeCsv: "Menunggu nilai",
      bestFeedback: "",
      hasGrade: false,
    };
  }

  // Pilih predikat terbaik (Mumtaz > Jayyid Jiddan > Jayyid > nilai angka), seri ambil terbaru
  const sortedGraded = [...gradedItems].sort((a, b) => {
    const ra = getPredikatRank(a.grade);
    const rb = getPredikatRank(b.grade);
    if (rb.tier !== ra.tier) return rb.tier - ra.tier;
    if (rb.numeric !== ra.numeric) return rb.numeric - ra.numeric;
    const rawTa = new Date(a.gradedAt || a.createdAt).getTime();
    const rawTb = new Date(b.gradedAt || b.createdAt).getTime();
    const ta = Number.isFinite(rawTa) ? rawTa : 0;
    const tb = Number.isFinite(rawTb) ? rawTb : 0;
    return tb - ta;
  });

  const best = sortedGraded[0];
  const cleanGrade = best.grade.trim();

  return {
    total: items.length,
    contohCount,
    bebasCount,
    gradedCount,
    pendingCount,
    bestGradeLabel: cleanGrade,
    bestGradeCsv: formatGradeForCsv(cleanGrade),
    bestFeedback: best.feedback.trim(),
    hasGrade: true,
  };
}

function sanitizeExcelText(value: string): string {
  const raw = String(value ?? "");
  // Netralkan awalan rumus Excel (=, +, -, @) pada teks bebas agar tidak memicu Formula Injection / #NAME?
  if (raw !== "-" && /^[\t\r\n]*[=+\-@]/.test(raw)) {
    return `'${raw}`;
  }
  return raw;
}

function computeAutoColWidths(
  tableRows: Array<Array<string | number>>,
  minWidth = 8,
  maxWidth = 40
): Array<{ wch: number }> {
  const colCount = tableRows.reduce((max, row) => Math.max(max, row.length), 0);
  const widths: Array<{ wch: number }> = [];

  for (let c = 0; c < colCount; c++) {
    let longest = 0;
    for (const row of tableRows) {
      const cell = row[c];
      if (cell === undefined || cell === null) continue;
      const len = String(cell).length;
      if (len > longest) longest = len;
    }
    widths.push({ wch: Math.min(maxWidth, Math.max(minWidth, longest + 3)) });
  }

  return widths;
}

function getLocalDateStamp(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, "0");
  const d = String(now.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

export default function GradeRecapTab({
  students,
  submissions,
  classTotalQuestions,
}: Props) {
  const [now, setNow] = useState(() => Date.now());
  const [infoOpen, setInfoOpen] = useState(true);
  const [exporting, setExporting] = useState(false);

  useEffect(() => {
    const id = window.setInterval(() => setNow(Date.now()), 30_000);
    return () => window.clearInterval(id);
  }, []);

  const rows = useMemo<RecapRow[]>(() => {
    const byStudentId = new Map<string, RemoteKhatSubmission[]>();
    const localByName = new Map<string, RemoteKhatSubmission[]>();

    for (const sub of submissions) {
      if (sub.studentId && sub.studentId !== "local") {
        const list = byStudentId.get(sub.studentId) ?? [];
        list.push(sub);
        byStudentId.set(sub.studentId, list);
      } else {
        const nameKey = sub.studentName.trim().toLowerCase();
        if (nameKey) {
          const list = localByName.get(nameKey) ?? [];
          list.push(sub);
          localByName.set(nameKey, list);
        }
      }
    }

    const consumedSubmissionIds = new Set<string>();
    const defaultTotalQuestions =
      classTotalQuestions && classTotalQuestions > 0
        ? classTotalQuestions
        : students[0]?.totalQuestions ?? 30;

    const studentRows: RecapRow[] = students.map((s) => {
      const matched = new Map<string, RemoteKhatSubmission>();
      for (const item of byStudentId.get(s.studentId) ?? []) {
        if (!consumedSubmissionIds.has(item.id)) {
          matched.set(item.id, item);
          consumedSubmissionIds.add(item.id);
        }
      }
      for (const item of localByName.get(s.name.trim().toLowerCase()) ?? []) {
        if (!consumedSubmissionIds.has(item.id)) {
          matched.set(item.id, item);
          consumedSubmissionIds.add(item.id);
        }
      }

      const safeTotal = Math.max(1, s.totalQuestions || defaultTotalQuestions);
      const safeCorrect = Math.min(Math.max(0, s.correctCount), safeTotal);
      const safeScore = Math.min(100, Math.max(0, s.quizScore));

      return {
        studentId: s.studentId,
        name: s.name,
        quizScore: safeScore,
        correctCount: safeCorrect,
        totalQuestions: safeTotal,
        khat: summarizeStudentKhat(Array.from(matched.values())),
        energy: s.energy,
        lastActive: s.lastActive,
      };
    });

    // Sertakan kiriman yatim (lokal/Firebase yang belum ada di daftar `students`) agar kartu, tabel, dan CSV 100% sinkron
    const orphanGroups = new Map<
      string,
      { studentId: string; name: string; items: RemoteKhatSubmission[] }
    >();

    for (const sub of submissions) {
      if (consumedSubmissionIds.has(sub.id)) continue;
      const hasRealId = Boolean(sub.studentId && sub.studentId !== "local");
      const cleanName = sub.studentName.trim() || "Siswa";
      const groupKey = hasRealId
        ? `id:${sub.studentId}`
        : `name:${cleanName.toLowerCase()}`;
      const existing = orphanGroups.get(groupKey);
      if (existing) {
        existing.items.push(sub);
      } else {
        orphanGroups.set(groupKey, {
          studentId: hasRealId ? sub.studentId : `orphan_${groupKey}`,
          name: cleanName,
          items: [sub],
        });
      }
    }

    const orphanRows: RecapRow[] = Array.from(orphanGroups.values()).map((group) => {
      const latestTs = group.items.reduce((maxTs, item) => {
        const ts = new Date(item.gradedAt || item.createdAt).getTime();
        return Number.isFinite(ts) && ts > maxTs ? ts : maxTs;
      }, 0);

      return {
        studentId: group.studentId,
        name: group.name,
        quizScore: 0,
        correctCount: 0,
        totalQuestions: defaultTotalQuestions,
        khat: summarizeStudentKhat(group.items),
        energy: 0,
        lastActive: latestTs,
      };
    });

    return [...studentRows, ...orphanRows];
  }, [students, submissions, classTotalQuestions]);

  const totalStudents = rows.length;
  const avgQuizScore =
    totalStudents > 0
      ? Math.round(rows.reduce((sum, r) => sum + r.quizScore, 0) / totalStudents)
      : 0;
  const totalKhatSubmitted = rows.reduce((sum, r) => sum + r.khat.total, 0);
  const totalKhatGraded = rows.reduce((sum, r) => sum + r.khat.gradedCount, 0);
  const activeStudentsCount = rows.filter(
    (r) => r.lastActive > 0 && now - r.lastActive <= ACTIVE_WINDOW_MS
  ).length;

  const handleExportExcel = async () => {
    if (rows.length === 0 || exporting) return;
    setExporting(true);

    try {
      const XLSX = await import("xlsx");
      const exportDate = new Date();
      const exportNow = exportDate.getTime();
      const exportedAtLabel = exportDate.toLocaleString("id-ID", {
        dateStyle: "long",
        timeStyle: "short",
      });

      // ── Sheet 1: Rekap Nilai Siswa ──
      const headers = [
        "No",
        "Nama Siswa",
        "Progres Kuis (%)",
        "Soal Kuis Benar",
        "Total Karya Papan Khat",
        "Karya Contoh Kata",
        "Karya Tulis Bebas",
        "Karya Khat Dinilai",
        "Predikat Papan Khat",
        "Ulasan Papan Khat",
        "Energi",
        "Status Aktif",
        "Terakhir Aktif",
      ];

      const dataRows: Array<Array<string | number>> = rows.map((r, idx) => {
        const status = formatLastActive(r.lastActive, exportNow);
        return [
          idx + 1,
          sanitizeExcelText(r.name),
          r.quizScore,
          sanitizeExcelText(`${r.correctCount} dari ${r.totalQuestions}`),
          r.khat.total,
          r.khat.contohCount,
          r.khat.bebasCount,
          r.khat.gradedCount,
          sanitizeExcelText(r.khat.bestGradeCsv),
          sanitizeExcelText(r.khat.bestFeedback || "-"),
          r.energy,
          sanitizeExcelText(status.label),
          sanitizeExcelText(
            r.lastActive ? new Date(r.lastActive).toLocaleString("id-ID") : "-"
          ),
        ];
      });

      const recapAoA: Array<Array<string | number>> = [
        ["REKAP NILAI KELAS — ALKUTTAB (MAHARAH KITABAH)"],
        [`Diekspor pada: ${exportedAtLabel} | Total Siswa: ${totalStudents}`],
        [],
        headers,
        ...dataRows,
      ];

      const wsRecap = XLSX.utils.aoa_to_sheet(recapAoA);
      wsRecap["!merges"] = [
        { s: { r: 0, c: 0 }, e: { r: 0, c: headers.length - 1 } },
        { s: { r: 1, c: 0 }, e: { r: 1, c: headers.length - 1 } },
      ];
      wsRecap["!cols"] = computeAutoColWidths([headers, ...dataRows], 8, 40);
      wsRecap["!autofilter"] = {
        ref: XLSX.utils.encode_range({
          s: { r: 3, c: 0 },
          e: { r: 3 + dataRows.length, c: headers.length - 1 },
        }),
      };

      // ── Sheet 2: Ringkasan Kelas ──
      const totalEnergy = rows.reduce((sum, r) => sum + r.energy, 0);
      let mumtazCount = 0;
      let jayyidJiddanCount = 0;
      let jayyidCount = 0;
      let pendingGradeCount = 0;

      for (const r of rows) {
        if (r.khat.hasGrade) {
          const { tier } = getPredikatRank(r.khat.bestGradeLabel);
          if (tier === 3) mumtazCount += 1;
          else if (tier === 2) jayyidJiddanCount += 1;
          else if (tier === 1) jayyidCount += 1;
        } else if (r.khat.total > 0) {
          pendingGradeCount += 1;
        }
      }

      const summaryTableRows: Array<Array<string | number>> = [
        ["Indikator Kelas", "Nilai"],
        ["Total Siswa", totalStudents],
        ["Rata-rata Progres Kuis (%)", avgQuizScore],
        ["Total Karya Khat Terkumpul", totalKhatSubmitted],
        ["Total Karya Khat Dinilai", totalKhatGraded],
        ["Total Energi Kelas", totalEnergy],
        [],
        ["Sebaran Predikat Papan Khat", "Jumlah Siswa"],
        ["Mumtaz (مُمْتَازٌ)", mumtazCount],
        ["Jayyid Jiddan (جَيِّدٌ جِدًّا)", jayyidJiddanCount],
        ["Jayyid (جَيِّدٌ)", jayyidCount],
        ["Menunggu Nilai", pendingGradeCount],
      ];

      const summaryAoA: Array<Array<string | number>> = [
        ["RINGKASAN KELAS — ALKUTTAB (MAHARAH KITABAH)"],
        [`Diekspor pada: ${exportedAtLabel}`],
        [],
        ...summaryTableRows,
      ];

      const wsSummary = XLSX.utils.aoa_to_sheet(summaryAoA);
      wsSummary["!merges"] = [
        { s: { r: 0, c: 0 }, e: { r: 0, c: 1 } },
        { s: { r: 1, c: 0 }, e: { r: 1, c: 1 } },
      ];
      wsSummary["!cols"] = computeAutoColWidths(summaryTableRows, 14, 40);

      const wb = XLSX.utils.book_new();
      XLSX.utils.book_append_sheet(wb, wsRecap, "Rekap Nilai Siswa");
      XLSX.utils.book_append_sheet(wb, wsSummary, "Ringkasan Kelas");

      const today = getLocalDateStamp();
      XLSX.writeFile(wb, `rekap-nilai-alkuttab-${today}.xlsx`, { compression: true });
    } finally {
      setExporting(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header & Tombol Ekspor Excel (.xlsx) */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-bold text-lapis sm:text-xl">
            Rekap Nilai Kelas
          </h2>
          <p className="mt-0.5 text-xs text-ink-soft sm:text-sm">
            Laporan transparan progres Kuis, karya Papan Khat, Energi, dan keaktifan
            siswa ({totalStudents} siswa terdaftar).
          </p>
        </div>

        <button
          type="button"
          onClick={handleExportExcel}
          disabled={rows.length === 0 || exporting}
          className="btn-terracotta !min-h-11 !px-5 text-sm"
        >
          <Download className="h-4 w-4" strokeWidth={2} />
          {exporting ? "Menyiapkan Excel..." : "Unduh Excel (.xlsx)"}
        </button>
      </div>

      {/* Kartu Ringkasan Angka Kelas (4 Kartu) */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 sm:gap-4">
        <div className="rounded-xl border border-rule bg-parchment/70 p-4">
          <div className="flex items-center justify-between gap-1 text-xs font-semibold text-ink-soft">
            <span>Siswa Terdaftar</span>
            <Users className="h-4 w-4 shrink-0 text-lapis" strokeWidth={1.9} />
          </div>
          <p className="mt-2 text-2xl font-bold text-lapis tabular-nums sm:text-3xl">
            {totalStudents}
          </p>
          <p className="mt-0.5 text-[0.7rem] text-ink-soft">
            Peserta terekam di kelas
          </p>
        </div>

        <div className="rounded-xl border border-rule bg-parchment/70 p-4">
          <div className="flex items-center justify-between gap-1 text-xs font-semibold text-ink-soft">
            <span>Rata-rata Kuis</span>
            <Award className="h-4 w-4 shrink-0 text-brass-deep" strokeWidth={1.9} />
          </div>
          <p className="mt-2 text-2xl font-bold text-lapis tabular-nums sm:text-3xl">
            {avgQuizScore}%
          </p>
          <p className="mt-0.5 text-[0.7rem] text-ink-soft">
            Progres 5 indikator Kitabah
          </p>
        </div>

        <div className="rounded-xl border border-rule bg-parchment/70 p-4">
          <div className="flex items-center justify-between gap-1 text-xs font-semibold text-ink-soft">
            <span>Karya Khat Dinilai</span>
            <PenLine className="h-4 w-4 shrink-0 text-plum" strokeWidth={1.9} />
          </div>
          <p className="mt-2 text-2xl font-bold text-lapis tabular-nums sm:text-3xl">
            {totalKhatGraded}
            <span className="ml-1 text-sm font-semibold text-ink-soft">
              / {totalKhatSubmitted}
            </span>
          </p>
          <p className="mt-0.5 text-[0.7rem] text-ink-soft">
            {totalKhatSubmitted - totalKhatGraded > 0
              ? `${totalKhatSubmitted - totalKhatGraded} karya menunggu nilai`
              : totalKhatSubmitted > 0
                ? "Semua karya sudah dinilai"
                : "Belum ada karya masuk"}
          </p>
        </div>

        <div className="rounded-xl border border-rule bg-parchment/70 p-4">
          <div className="flex items-center justify-between gap-1 text-xs font-semibold text-ink-soft">
            <span>Aktif (5 mnt)</span>
            <Radio className="h-4 w-4 shrink-0 text-terracotta" strokeWidth={1.9} />
          </div>
          <p className="mt-2 text-2xl font-bold text-lapis tabular-nums sm:text-3xl">
            {activeStudentsCount}
          </p>
          <p className="mt-0.5 text-[0.7rem] text-ink-soft">
            Siswa aktif baru-baru ini
          </p>
        </div>
      </div>

      {/* Kotak Keterangan Komponen Penilaian (Bisa Dibuka/Tutup) */}
      <div className="rounded-2xl border border-brass/55 bg-parchment/65 shadow-[var(--shadow-paper)]">
        <button
          type="button"
          onClick={() => setInfoOpen((v) => !v)}
          aria-expanded={infoOpen}
          aria-controls="recap-components-guide"
          className="flex min-h-12 w-full items-center justify-between gap-3 px-4 py-3 text-left transition-colors hover:bg-parchment-deep/40 sm:px-5"
        >
          <span className="flex items-center gap-2.5">
            <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full border border-brass/50 bg-ivory text-lapis">
              <Info className="h-4 w-4" strokeWidth={2} />
            </span>
            <span>
              <span className="block text-sm font-bold text-lapis">
                Keterangan Komponen Penilaian Alkuttab
              </span>
              <span className="block text-xs text-ink-soft">
                Penjelasan singkat tiga indikator yang direkap pada tabel & berkas Excel
                (.xlsx)
              </span>
            </span>
          </span>
          <span className="inline-flex shrink-0 items-center gap-1 rounded-full border border-rule bg-ivory px-3 py-1 text-xs font-semibold text-lapis">
            {infoOpen ? (
              <>
                Tutup
                <ChevronUp className="h-3.5 w-3.5" strokeWidth={2.2} />
              </>
            ) : (
              <>
                Lihat
                <ChevronDown className="h-3.5 w-3.5" strokeWidth={2.2} />
              </>
            )}
          </span>
        </button>

        {infoOpen && (
          <div
            id="recap-components-guide"
            className="grid gap-3 border-t border-rule/80 px-4 py-4 sm:px-5 md:grid-cols-3"
          >
            {ASSESSMENT_COMPONENTS.map((comp) => {
              const Icon = comp.icon;
              return (
                <div
                  key={comp.title}
                  className="rounded-xl border border-rule bg-ivory p-3.5"
                >
                  <div className="flex items-center gap-2">
                    <span
                      className={`grid h-7 w-7 shrink-0 place-items-center rounded-lg border ${comp.accentCls}`}
                    >
                      <Icon className="h-3.5 w-3.5" strokeWidth={2.1} />
                    </span>
                    <h3 className="text-xs font-bold text-lapis sm:text-sm">
                      {comp.title}
                    </h3>
                  </div>
                  <p className="mt-2 text-xs leading-relaxed text-ink-soft">
                    {comp.description}
                  </p>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Status Kosong atau Daftar Rekap */}
      {rows.length === 0 ? (
        <div className="mx-auto flex max-w-lg flex-col items-center rounded-2xl border border-dashed border-rule bg-parchment/45 px-6 py-10 text-center">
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
          <h3 className="mt-5 text-lg font-bold text-lapis">
            Belum ada nilai untuk direkap
          </h3>
          <p className="mt-1.5 text-sm text-ink-soft">
            Tabel rekap dan tombol <strong>Unduh Excel (.xlsx)</strong> siap digunakan
            begitu siswa masuk dan mengerjakan latihan Kuis atau Papan Khat.
          </p>
        </div>
      ) : (
        <>
          {/* Tampilan Kartu di HP */}
          <ul className="grid gap-3 md:hidden" aria-label="Rekap nilai siswa">
            {rows.map((r, idx) => {
              const status = formatLastActive(r.lastActive, now);
              return (
                <li
                  key={r.studentId}
                  className="min-w-0 rounded-xl border border-rule bg-parchment/55 p-4"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <p className="truncate font-bold text-lapis">
                        {idx + 1}. {r.name}
                      </p>
                      <span
                        className={`mt-1 inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[0.68rem] font-semibold ${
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

                    <span className="inline-flex shrink-0 items-center gap-1 rounded-full border border-brass/60 bg-brass/15 px-2.5 py-0.5 text-xs font-bold text-lapis-deep tabular-nums">
                      <Zap className="h-3 w-3 text-brass-deep" fill="currentColor" />
                      {r.energy}
                    </span>
                  </div>

                  <div className="mt-3 grid grid-cols-2 gap-2 text-xs">
                    <div className="rounded-lg border border-rule/80 bg-ivory px-3 py-2">
                      <p className="text-[0.7rem] text-ink-soft">Progres Kuis</p>
                      <p className="mt-0.5 font-bold text-lapis tabular-nums">
                        {r.quizScore}%{" "}
                        <span className="font-normal text-ink-soft">
                          ({r.correctCount}/{r.totalQuestions})
                        </span>
                      </p>
                      <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-parchment-deep">
                        <div
                          className="h-full rounded-full bg-lapis"
                          style={{ width: `${Math.min(100, Math.max(0, r.quizScore))}%` }}
                        />
                      </div>
                    </div>

                    <div className="rounded-lg border border-rule/80 bg-ivory px-3 py-2">
                      <p className="text-[0.7rem] text-ink-soft">Karya Papan Khat</p>
                      <p className="mt-0.5 font-bold text-lapis tabular-nums">
                        {r.khat.total > 0 ? `${r.khat.total} karya` : "Belum ada"}
                      </p>
                      {r.khat.total > 0 ? (
                        <>
                          <p className="mt-0.5 text-[0.66rem] text-ink-soft tabular-nums">
                            ({r.khat.contohCount} Contoh · {r.khat.bebasCount} Bebas)
                          </p>
                          <div className="mt-1 flex flex-wrap items-center gap-1">
                            {r.khat.hasGrade ? (
                              <span className="inline-flex items-center rounded-full border border-brass bg-lapis px-2 py-0.5 text-[0.65rem] font-semibold text-parchment">
                                {r.khat.bestGradeLabel}
                              </span>
                            ) : (
                              <span className="inline-flex items-center gap-1 rounded-full border border-terracotta/45 bg-terracotta/10 px-2 py-0.5 text-[0.65rem] font-semibold text-terracotta-deep">
                                <Clock className="h-2.5 w-2.5" strokeWidth={2} />
                                Menunggu nilai
                              </span>
                            )}
                            {r.khat.hasGrade && r.khat.pendingCount > 0 && (
                              <span className="text-[0.65rem] font-medium text-terracotta-deep tabular-nums">
                                +{r.khat.pendingCount} belum dinilai
                              </span>
                            )}
                          </div>
                        </>
                      ) : (
                        <p className="mt-0.5 text-[0.7rem] font-semibold text-ink-soft">
                          —
                        </p>
                      )}
                    </div>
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
                  <th className="w-12 px-4 py-3">No</th>
                  <th className="px-4 py-3">Nama Siswa</th>
                  <th className="px-4 py-3">Progres Kuis</th>
                  <th className="px-4 py-3">Karya Papan Khat (Jumlah &amp; Predikat)</th>
                  <th className="px-4 py-3 text-right">Energi</th>
                  <th className="px-4 py-3 text-right">Status Aktif</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-rule/70 bg-ivory">
                {rows.map((r, idx) => {
                  const status = formatLastActive(r.lastActive, now);
                  return (
                    <tr key={r.studentId} className="hover:bg-parchment/40">
                      <td className="px-4 py-3.5 tabular-nums text-ink-soft">
                        {idx + 1}
                      </td>

                      <td className="px-4 py-3.5 font-semibold text-lapis">
                        {r.name}
                      </td>

                      <td className="px-4 py-3.5">
                        <div className="flex items-baseline gap-1.5 tabular-nums">
                          <span className="font-bold text-lapis">{r.quizScore}%</span>
                          <span className="text-xs text-ink-soft">
                            ({r.correctCount}/{r.totalQuestions} soal)
                          </span>
                        </div>
                        <div className="mt-1.5 h-1.5 w-28 overflow-hidden rounded-full bg-parchment-deep">
                          <div
                            className="h-full rounded-full bg-lapis transition-all"
                            style={{
                              width: `${Math.min(100, Math.max(0, r.quizScore))}%`,
                            }}
                          />
                        </div>
                      </td>

                      <td className="px-4 py-3.5">
                        {r.khat.total === 0 ? (
                          <span className="text-xs text-ink-soft">Belum ada karya</span>
                        ) : (
                          <div className="space-y-1">
                            <div className="flex flex-wrap items-center gap-1.5">
                              <span className="text-xs font-bold text-lapis tabular-nums">
                                {r.khat.total} karya
                              </span>
                              <span className="text-[0.7rem] text-ink-soft tabular-nums">
                                ({r.khat.contohCount} Contoh · {r.khat.bebasCount} Bebas)
                              </span>
                            </div>

                            <div className="flex flex-wrap items-center gap-1.5">
                              {r.khat.hasGrade ? (
                                <span className="inline-flex items-center gap-1 rounded-full border border-brass bg-lapis px-2.5 py-0.5 text-[0.7rem] font-semibold text-parchment">
                                  {r.khat.bestGradeLabel}
                                </span>
                              ) : (
                                <span className="inline-flex items-center gap-1 rounded-full border border-terracotta/45 bg-terracotta/10 px-2.5 py-0.5 text-[0.7rem] font-semibold text-terracotta-deep">
                                  <Clock className="h-3 w-3" strokeWidth={2} />
                                  Menunggu nilai
                                </span>
                              )}

                              {r.khat.hasGrade && r.khat.pendingCount > 0 && (
                                <span className="text-[0.68rem] font-medium text-terracotta-deep tabular-nums">
                                  +{r.khat.pendingCount} belum dinilai
                                </span>
                              )}
                            </div>
                          </div>
                        )}
                      </td>

                      <td className="px-4 py-3.5 text-right">
                        <span className="inline-flex items-center gap-1 rounded-full border border-brass/60 bg-brass/15 px-3 py-0.5 text-xs font-bold text-lapis-deep tabular-nums">
                          <Zap
                            className="h-3.5 w-3.5 text-brass-deep"
                            fill="currentColor"
                          />
                          {r.energy}
                        </span>
                      </td>

                      <td className="px-4 py-3.5 text-right">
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
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </>
      )}
    </div>
  );
}
