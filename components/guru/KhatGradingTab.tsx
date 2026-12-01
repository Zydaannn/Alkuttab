"use client";

import { useState } from "react";
import { Check, Clock, PenLine } from "lucide-react";
import { hasArabicText } from "@/lib/arabic";
import {
  gradeSubmissionInFirebase,
  type RemoteKhatSubmission,
} from "@/lib/realtime";
import { gradeCanvasSubmission } from "@/lib/student";

interface Props {
  submissions: RemoteKhatSubmission[];
  onLocalGraded?: () => void;
}

const PREDIKATS = ["Mumtaz", "Jayyid Jiddan", "Jayyid"] as const;

type FilterKind = "all" | "pending" | "graded";

function parseInitialGrade(rawGrade: string): {
  score: string;
  predikat: string;
} {
  const trimmed = rawGrade.trim();
  if (!trimmed) return { score: "", predikat: "" };

  const matchedPredikat =
    PREDIKATS.find((p) => trimmed.toLowerCase().includes(p.toLowerCase())) ?? "";
  const numMatch = trimmed.match(/\b(100|[1-9]?\d)\b/);
  return {
    score: numMatch ? numMatch[1] : "",
    predikat: matchedPredikat,
  };
}

function SubmissionCard({
  item,
  onLocalGraded,
}: {
  item: RemoteKhatSubmission;
  onLocalGraded?: () => void;
}) {
  const initial = parseInitialGrade(item.grade);
  const [score, setScore] = useState(initial.score);
  const [predikat, setPredikat] = useState(initial.predikat);
  const [feedback, setFeedback] = useState(item.feedback || "");
  const [saving, setSaving] = useState(false);
  const [savedNotice, setSavedNotice] = useState<string | null>(null);

  const isArabicTarget = hasArabicText(item.wordTarget);

  const composeGrade = (): string => {
    const cleanScore = score.trim();
    if (cleanScore && predikat) return `${cleanScore} · ${predikat}`;
    if (cleanScore) return cleanScore;
    return predikat;
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    const composedGrade = composeGrade();
    if (!composedGrade && !feedback.trim()) return;

    setSaving(true);
    setSavedNotice(null);
    try {
      gradeCanvasSubmission(item.id, composedGrade, feedback);
      onLocalGraded?.();
      const synced = await gradeSubmissionInFirebase(
        item.id,
        item.studentId,
        composedGrade,
        feedback
      );
      setSavedNotice(
        synced
          ? "Penilaian tersimpan & tampil di layar siswa."
          : "Penilaian tersimpan lokal."
      );
    } finally {
      setSaving(false);
    }
  };

  return (
    <article className="flex flex-col gap-3.5 rounded-2xl border border-rule bg-parchment/55 p-4 shadow-[var(--shadow-paper)]">
      {/* Header kartu */}
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div>
          <p className="text-base font-bold text-lapis">{item.studentName}</p>
          <p className="text-xs text-ink-soft">
            {new Date(item.createdAt).toLocaleString("id-ID", {
              day: "numeric",
              month: "short",
              hour: "2-digit",
              minute: "2-digit",
            })}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {isArabicTarget ? (
            <span
              lang="ar"
              dir="rtl"
              className="rounded-lg border border-brass/50 bg-ivory px-2.5 py-0.5 text-2xl font-bold leading-loose text-lapis"
            >
              {item.wordTarget}
            </span>
          ) : (
            <span className="rounded-full border border-rule bg-ivory px-3 py-1 text-xs font-semibold text-ink-soft">
              {item.wordTarget}
            </span>
          )}

          {item.grade ? (
            <span className="inline-flex items-center gap-1 rounded-full border border-brass bg-lapis px-3 py-1 text-xs font-bold text-parchment">
              <Check className="h-3.5 w-3.5 text-brass" strokeWidth={2.5} />
              {item.grade}
            </span>
          ) : (
            <span className="inline-flex items-center gap-1 rounded-full border border-rule bg-ivory px-2.5 py-1 text-xs font-semibold text-terracotta-deep">
              <Clock className="h-3.5 w-3.5" strokeWidth={2} />
              Belum dinilai
            </span>
          )}
        </div>
      </div>

      {/* Gambar Kanvas Siswa */}
      <div className="overflow-hidden rounded-xl border border-[#D8C6A3] bg-ivory p-2">
        {item.imageDataUrl ? (
          /* eslint-disable-next-line @next/next/no-img-element */
          <img
            src={item.imageDataUrl}
            alt={`Tulisan Papan Khat milik ${item.studentName}`}
            className="h-44 w-full object-contain sm:h-48"
          />
        ) : (
          <div className="grid h-40 place-items-center text-xs text-ink-soft">
            Pratinjau gambar tidak tersedia
          </div>
        )}
      </div>

      {/* Catatan Siswa */}
      {item.note && (
        <div className="rounded-xl border border-rule/80 bg-ivory px-3.5 py-2.5">
          <p className="text-[0.7rem] font-semibold uppercase tracking-wide text-ink-soft">
            Catatan Siswa
          </p>
          <p
            dir={hasArabicText(item.note) ? "rtl" : "ltr"}
            lang={hasArabicText(item.note) ? "ar" : "id"}
            className={`mt-0.5 text-lapis ${
              hasArabicText(item.note)
                ? "text-2xl font-semibold leading-loose"
                : "text-sm"
            }`}
          >
            {item.note}
          </p>
        </div>
      )}

      {/* Formulir Penilaian Guru */}
      <form
        onSubmit={handleSave}
        className="mt-auto space-y-3 border-t border-rule/80 pt-3"
      >
        <div>
          <p className="mb-1.5 text-xs font-semibold text-lapis">
            Predikat atau Nilai (0–100)
          </p>
          <div className="flex flex-wrap items-center gap-1.5">
            {PREDIKATS.map((p) => {
              const selected = predikat === p;
              return (
                <button
                  key={p}
                  type="button"
                  onClick={() => setPredikat(selected ? "" : p)}
                  className={`min-h-9 rounded-full border px-3 text-xs font-semibold transition-colors ${
                    selected
                      ? "border-brass bg-lapis text-parchment"
                      : "border-rule bg-ivory text-ink-soft hover:border-brass hover:text-lapis"
                  }`}
                >
                  {p}
                </button>
              );
            })}

            <input
              type="number"
              min={0}
              max={100}
              value={score}
              onChange={(e) => {
                const val = e.target.value;
                if (val === "") {
                  setScore("");
                  return;
                }
                const n = Number(val);
                if (!Number.isNaN(n)) {
                  setScore(String(Math.max(0, Math.min(100, Math.round(n)))));
                }
              }}
              aria-label={`Nilai angka untuk ${item.studentName}`}
              placeholder="0–100"
              className="ml-auto h-9 w-22 rounded-lg border border-rule bg-ivory px-2.5 text-center text-sm font-bold text-lapis outline-none focus:border-lapis"
            />
          </div>
        </div>

        <div>
          <label
            htmlFor={`feedback-${item.id}`}
            className="mb-1 block text-xs font-semibold text-lapis"
          >
            Ulasan singkat untuk siswa
          </label>
          <input
            id={`feedback-${item.id}`}
            type="text"
            maxLength={180}
            value={feedback}
            onChange={(e) => setFeedback(e.target.value)}
            placeholder="Contoh: Sambungan huruf sudah rapi, pertahankan!"
            className="h-10 w-full rounded-xl border border-rule bg-ivory px-3 text-sm text-ink outline-none focus:border-lapis focus:ring-2 focus:ring-lapis/15"
          />
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2">
          {savedNotice ? (
            <p className="inline-flex items-center gap-1.5 text-xs font-semibold text-lapis">
              <Check className="h-3.5 w-3.5 text-brass-deep" strokeWidth={2.5} />
              {savedNotice}
            </p>
          ) : (
            <span className="text-[0.7rem] text-ink-soft">
              Nilai akan langsung terlihat di layar siswa
            </span>
          )}

          <button
            type="submit"
            disabled={saving || (!score.trim() && !predikat && !feedback.trim())}
            className="btn-terracotta !min-h-10 !px-4 text-xs"
          >
            {saving ? "Menyimpan…" : "Simpan Penilaian"}
          </button>
        </div>
      </form>
    </article>
  );
}

export default function KhatGradingTab({ submissions, onLocalGraded }: Props) {
  const [filter, setFilter] = useState<FilterKind>("all");

  const pendingCount = submissions.filter((s) => !s.grade && !s.feedback).length;
  const gradedCount = submissions.length - pendingCount;

  const filtered = submissions.filter((s) => {
    const isGraded = Boolean(s.grade || s.feedback);
    if (filter === "pending") return !isGraded;
    if (filter === "graded") return isGraded;
    return true;
  });

  if (submissions.length === 0) {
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
          <PenLine className="h-6 w-6" strokeWidth={1.6} />
        </span>
        <h2 className="mt-5 text-lg font-bold text-lapis">
          Belum ada kiriman Papan Khat
        </h2>
        <p className="mt-1.5 text-sm text-ink-soft">
          Tulisan tangan yang dikirim siswa dari halaman Latihan akan tampil di galeri
          ini untuk dinilai langsung.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-5">
      {/* Filter Galeri */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-2" role="group" aria-label="Filter kiriman khat">
          {(
            [
              { id: "all", label: `Semua (${submissions.length})` },
              { id: "pending", label: `Belum Dinilai (${pendingCount})` },
              { id: "graded", label: `Sudah Dinilai (${gradedCount})` },
            ] as const
          ).map((opt) => (
            <button
              key={opt.id}
              type="button"
              onClick={() => setFilter(opt.id)}
              className={`min-h-10 rounded-full border px-4 text-xs font-semibold transition-colors ${
                filter === opt.id
                  ? "border-lapis bg-lapis text-parchment"
                  : "border-rule bg-parchment text-ink-soft hover:border-brass hover:text-lapis"
              }`}
            >
              {opt.label}
            </button>
          ))}
        </div>
      </div>

      {filtered.length === 0 ? (
        <p className="rounded-xl border border-dashed border-rule bg-parchment/60 px-4 py-8 text-center text-sm text-ink-soft">
          Tidak ada kiriman pada filter ini.
        </p>
      ) : (
        <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
          {filtered.map((item) => (
            <SubmissionCard
              key={`${item.id}-${item.gradedAt ?? ""}`}
              item={item}
              onLocalGraded={onLocalGraded}
            />
          ))}
        </div>
      )}
    </div>
  );
}
