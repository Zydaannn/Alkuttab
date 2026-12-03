"use client";

import { useEffect, useRef, useState } from "react";
import {
  AlertTriangle,
  BookOpen,
  Check,
  ClipboardCheck,
  GitBranch,
  GraduationCap,
  Lock,
  Pencil,
  Trash2,
  Volume2,
  Wifi,
  WifiOff,
  X,
} from "lucide-react";
import { CHAPTERS, type MufrodatItem, type QuizQuestion, type SentencePattern } from "@/data/chapters";
import { hasArabicText } from "@/lib/arabic";
import type { MaterialKind } from "@/lib/classMaterials";
import { deleteClassMaterial, saveClassMaterial } from "@/lib/realtime";
import { useChapterMaterials } from "@/lib/useChapterMaterials";
import MufrodatForm from "./cms/MufrodatForm";
import PatternForm from "./cms/PatternForm";
import QuizForm from "./cms/QuizForm";

interface Props {
  classCode: string;
}

interface SubTabDef {
  id: MaterialKind;
  label: string;
  icon: typeof BookOpen;
}

const SUB_TABS: SubTabDef[] = [
  { id: "mufrodat", label: "Tambah Mufrodat", icon: BookOpen },
  { id: "patterns", label: "Tambah Pola Tarkib", icon: GitBranch },
  { id: "quiz", label: "Tambah Soal Kuis", icon: ClipboardCheck },
];

const TONE_DOT: Record<string, string> = {
  lapis: "#1B355C",
  brass: "#C9963B",
  terracotta: "#D8633C",
  plum: "#6B2D4F",
};

type Notice = { kind: "ok" | "error"; text: string };

interface DeleteTarget {
  kind: MaterialKind;
  id: string;
  label: string;
  arabic?: string;
}

const KIND_NOUN: Record<MaterialKind, string> = {
  mufrodat: "mufrodat",
  patterns: "pola tarkib",
  quiz: "soal kuis",
};

export default function ContentManagerTab({ classCode }: Props) {
  const [slug, setSlug] = useState(CHAPTERS[0]?.slug ?? "hiwayati");
  const [kind, setKind] = useState<MaterialKind>("mufrodat");
  const [editingId, setEditingId] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [notice, setNotice] = useState<Notice | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<DeleteTarget | null>(null);
  const [deleting, setDeleting] = useState(false);
  const formRef = useRef<HTMLDivElement>(null);

  const { chapter, teacher, connected } = useChapterMaterials(slug, classCode);

  useEffect(() => {
    if (!notice || notice.kind === "error") return;
    const timer = window.setTimeout(() => setNotice(null), 5000);
    return () => window.clearTimeout(timer);
  }, [notice]);

  useEffect(() => {
    if (!deleteTarget) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape" && !deleting) setDeleteTarget(null);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [deleteTarget, deleting]);

  const counts: Record<MaterialKind, number> = {
    mufrodat: teacher.mufrodat.length,
    patterns: teacher.patterns.length,
    quiz: teacher.quiz.length,
  };

  const selectChapter = (next: string) => {
    setSlug(next);
    setEditingId(null);
    setNotice(null);
  };

  const selectKind = (next: MaterialKind) => {
    setKind(next);
    setEditingId(null);
    setNotice(null);
  };

  const startEdit = (id: string) => {
    setEditingId(id);
    setNotice(null);
    window.requestAnimationFrame(() =>
      formRef.current?.scrollIntoView({ behavior: "smooth", block: "start" })
    );
  };

  const handleSave = async (item: Record<string, unknown> & { id: string }): Promise<boolean> => {
    setSaving(true);
    setNotice(null);
    const wasEditing = editingId !== null;
    const ok = await saveClassMaterial(classCode, slug, kind, item);
    setSaving(false);
    if (ok) {
      setEditingId(null);
      setNotice({
        kind: "ok",
        text: wasEditing
          ? "Perubahan tersimpan. Siswa di kelas ini langsung melihat versi terbarunya."
          : `Materi ${KIND_NOUN[kind]} ditambahkan. Siswa di kelas ini langsung melihatnya dengan lencana “Materi Guru”.`,
      });
    } else {
      setNotice({
        kind: "error",
        text: "Gagal menyimpan. Periksa koneksi internet lalu coba lagi.",
      });
    }
    return ok;
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget || deleting) return;
    setDeleting(true);
    const ok = await deleteClassMaterial(classCode, slug, deleteTarget.kind, deleteTarget.id);
    setDeleting(false);
    if (ok) {
      if (editingId === deleteTarget.id) setEditingId(null);
      setNotice({ kind: "ok", text: "Materi tambahan berhasil dihapus." });
    } else {
      setNotice({ kind: "error", text: "Gagal menghapus. Periksa koneksi internet lalu coba lagi." });
    }
    setDeleteTarget(null);
  };

  const editingMufrodat = teacher.mufrodat.find((m) => m.id === editingId) ?? null;
  const editingPattern = teacher.patterns.find((p) => p.id === editingId) ?? null;
  const editingQuiz = teacher.quiz.find((q) => q.id === editingId) ?? null;

  const formTitle =
    kind === "mufrodat"
      ? "Mufrodat"
      : kind === "patterns"
        ? "Pola Tarkib"
        : "Soal Kuis";

  return (
    <div>
      {/* Judul + status koneksi */}
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className="text-xl font-bold text-lapis sm:text-2xl">Kelola Materi</h2>
          <p className="mt-1 max-w-[60ch] text-sm leading-relaxed text-ink-soft">
            Tambahkan mufrodat, pola tarkib, dan soal kuis untuk kelasmu tanpa menyentuh kode.
            Materi bawaan sistem tidak berubah — materi tambahanmu tampil di belakangnya.
          </p>
        </div>
        <span
          className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-semibold ${
            connected
              ? "border-brass bg-lapis text-parchment"
              : "border-rule bg-ivory text-ink-soft"
          }`}
        >
          {connected ? (
            <Wifi className="h-3.5 w-3.5 text-brass" strokeWidth={2.2} />
          ) : (
            <WifiOff className="h-3.5 w-3.5" strokeWidth={2} />
          )}
          {connected ? "Tersambung" : "Menunggu koneksi"}
        </span>
      </div>

      {/* Pemilih bab */}
      <div role="group" aria-label="Pilih bab" className="mt-5 flex flex-wrap items-center gap-2">
        {CHAPTERS.map((ch) => {
          const current = ch.slug === slug;
          return (
            <button
              key={ch.id}
              type="button"
              aria-pressed={current}
              onClick={() => selectChapter(ch.slug)}
              className={`inline-flex min-h-11 items-center gap-2 rounded-full border px-3.5 py-1 transition-colors ${
                current
                  ? "border-lapis bg-lapis text-parchment shadow-xs"
                  : "border-rule bg-ivory text-lapis hover:border-brass"
              }`}
            >
              <span
                className={`rounded-full px-2 py-0.5 text-[0.7rem] font-bold ${
                  current ? "bg-brass text-lapis-deep" : "bg-parchment text-brass-deep"
                }`}
              >
                Bab {ch.number}
              </span>
              <span lang="ar" dir="rtl" className="text-2xl font-bold leading-loose">
                {ch.titleArabic}
              </span>
            </button>
          );
        })}
      </div>

      {/* Sub-tab */}
      <div
        role="tablist"
        aria-label="Jenis materi"
        className="-mx-1 mt-5 flex gap-1 overflow-x-auto px-1 pb-1"
      >
        {SUB_TABS.map((t) => {
          const Icon = t.icon;
          const active = t.id === kind;
          return (
            <button
              key={t.id}
              id={`cms-tab-${t.id}`}
              role="tab"
              type="button"
              aria-selected={active}
              aria-controls="cms-panel"
              onClick={() => selectKind(t.id)}
              className={`inline-flex min-h-11 shrink-0 items-center gap-2 rounded-xl border px-4 text-sm font-semibold transition-colors ${
                active
                  ? "border-lapis bg-lapis text-parchment shadow-xs"
                  : "border-rule bg-ivory text-ink-soft hover:border-brass hover:text-lapis"
              }`}
            >
              <Icon className={`h-4 w-4 ${active ? "text-brass" : ""}`} strokeWidth={1.9} />
              {t.label}
              {counts[t.id] > 0 && (
                <span
                  className={`rounded-full px-2 py-0.5 text-[0.68rem] font-bold tabular-nums ${
                    active ? "bg-brass text-lapis-deep" : "bg-brass/20 text-brass-deep"
                  }`}
                >
                  {counts[t.id]}
                </span>
              )}
            </button>
          );
        })}
      </div>

      <div
        id="cms-panel"
        role="tabpanel"
        aria-labelledby={`cms-tab-${kind}`}
        className="mt-4 space-y-8"
      >
        {notice && (
          <div
            role={notice.kind === "error" ? "alert" : "status"}
            aria-live="polite"
            className={`flex items-start justify-between gap-3 rounded-xl border px-4 py-3 text-sm font-semibold ${
              notice.kind === "ok"
                ? "border-brass bg-lapis text-parchment shadow-[var(--shadow-paper)]"
                : "border-terracotta/50 bg-terracotta/10 text-terracotta-deep"
            }`}
          >
            <span className="inline-flex items-start gap-2">
              {notice.kind === "ok" ? (
                <Check className="mt-0.5 h-4 w-4 shrink-0 text-brass" strokeWidth={2.5} />
              ) : (
                <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" strokeWidth={2} />
              )}
              {notice.text}
            </span>
            <button
              type="button"
              onClick={() => setNotice(null)}
              aria-label="Tutup pemberitahuan"
              className={`grid h-8 w-8 shrink-0 place-items-center rounded-full ${
                notice.kind === "ok" ? "text-parchment/80 hover:bg-lapis-deep" : "hover:bg-terracotta/15"
              }`}
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        )}

        {/* Formulir */}
        <div
          ref={formRef}
          className="scroll-mt-24 rounded-2xl border border-rule bg-ivory p-4 shadow-[var(--shadow-paper)] sm:p-6"
        >
          <div className="mb-5 flex flex-wrap items-center justify-between gap-2">
            <h3 className="text-lg font-bold text-lapis">
              {editingId ? `Edit ${formTitle}` : `Tambah ${formTitle}`}
              <span className="ml-2 text-sm font-medium text-ink-soft">
                · Bab {chapter?.number}
              </span>
            </h3>
            {editingId && (
              <span className="inline-flex items-center gap-1.5 rounded-full border border-brass/70 bg-brass/15 px-3 py-0.5 text-xs font-bold text-lapis-deep">
                <Pencil className="h-3 w-3 text-brass-deep" strokeWidth={2.4} />
                Mode edit
              </span>
            )}
          </div>

          {kind === "mufrodat" && (
            <MufrodatForm
              key={`${slug}-mufrodat-${editingId ?? "new"}`}
              initial={editingMufrodat}
              saving={saving}
              onSubmit={handleSave}
              onCancel={() => setEditingId(null)}
            />
          )}
          {kind === "patterns" && (
            <PatternForm
              key={`${slug}-patterns-${editingId ?? "new"}`}
              initial={editingPattern}
              saving={saving}
              onSubmit={handleSave}
              onCancel={() => setEditingId(null)}
            />
          )}
          {kind === "quiz" && (
            <QuizForm
              key={`${slug}-quiz-${editingId ?? "new"}`}
              initial={editingQuiz}
              saving={saving}
              onSubmit={handleSave}
              onCancel={() => setEditingId(null)}
            />
          )}
        </div>

        {/* Daftar materi tambahan guru */}
        <section aria-label="Materi tambahan guru">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="inline-flex items-center gap-2 text-base font-bold text-lapis">
              <span className="grid h-7 w-7 place-items-center rounded-full bg-brass/20 text-brass-deep">
                <GraduationCap className="h-4 w-4" strokeWidth={2} />
              </span>
              Materi tambahan guru (bisa diedit/dihapus)
            </h3>
            <span className="text-xs font-semibold text-brass-deep tabular-nums">
              {counts[kind]} item
            </span>
          </div>

          {counts[kind] === 0 ? (
            <p className="mt-3 rounded-xl border border-dashed border-rule bg-parchment/60 px-4 py-6 text-center text-sm text-ink-soft">
              Belum ada {KIND_NOUN[kind]} tambahan untuk bab ini. Isi formulir di atas untuk
              menambahkan yang pertama.
            </p>
          ) : (
            <ul className="mt-3 space-y-3">
              {kind === "mufrodat" &&
                teacher.mufrodat.map((item) => (
                  <ItemShell
                    key={item.id}
                    active={editingId === item.id}
                    onEdit={() => startEdit(item.id)}
                    onDelete={() =>
                      setDeleteTarget({
                        kind,
                        id: item.id,
                        label: item.meaning,
                        arabic: item.arabic,
                      })
                    }
                    label={item.meaning}
                  >
                    <MufrodatPreview item={item} />
                  </ItemShell>
                ))}
              {kind === "patterns" &&
                teacher.patterns.map((item) => (
                  <ItemShell
                    key={item.id}
                    active={editingId === item.id}
                    onEdit={() => startEdit(item.id)}
                    onDelete={() => setDeleteTarget({ kind, id: item.id, label: item.title })}
                    label={item.title}
                  >
                    <PatternPreview item={item} />
                  </ItemShell>
                ))}
              {kind === "quiz" &&
                teacher.quiz.map((item) => (
                  <ItemShell
                    key={item.id}
                    active={editingId === item.id}
                    onEdit={() => startEdit(item.id)}
                    onDelete={() => setDeleteTarget({ kind, id: item.id, label: item.prompt })}
                    label={item.prompt}
                  >
                    <QuizPreview item={item} />
                  </ItemShell>
                ))}
            </ul>
          )}
        </section>

        {/* Daftar materi bawaan sistem (terkunci) */}
        <section aria-label="Materi bawaan sistem">
          <details className="group rounded-2xl border border-rule bg-parchment/60">
            <summary className="flex min-h-12 cursor-pointer list-none flex-wrap items-center justify-between gap-x-3 gap-y-1.5 px-4 py-2.5 [&::-webkit-details-marker]:hidden">
              <span className="inline-flex min-w-0 items-center gap-2 text-base font-bold text-lapis">
                <span className="grid h-7 w-7 shrink-0 place-items-center rounded-full bg-parchment-deep text-ink-soft">
                  <Lock className="h-3.5 w-3.5" strokeWidth={2} />
                </span>
                <span>Materi bawaan sistem (terkunci)</span>
              </span>
              <span className="shrink-0 text-xs font-semibold text-ink-soft tabular-nums">
                {kind === "mufrodat"
                  ? chapter?.mufrodat.length
                  : kind === "patterns"
                    ? chapter?.patterns.length
                    : chapter?.quiz.length}{" "}
                item · ketuk untuk melihat
              </span>
            </summary>
            <div className="border-t border-rule/80 px-4 py-3">
              <p className="mb-3 text-xs text-ink-soft">
                Materi ini bagian dari sistem dan tidak dapat diubah atau dihapus dari sini.
              </p>
              <BuiltinList kind={kind} mufrodat={chapter?.mufrodat ?? []} patterns={chapter?.patterns ?? []} quiz={chapter?.quiz ?? []} />
            </div>
          </details>
        </section>
      </div>

      {/* Modal konfirmasi hapus */}
      {deleteTarget && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="cms-delete-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-lapis-deep/65 px-4 backdrop-blur-xs"
          onClick={() => !deleting && setDeleteTarget(null)}
        >
          <div
            className="paper relative w-full max-w-md p-6 shadow-[var(--shadow-paper-lift)]"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start gap-3">
              <span className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-terracotta/15 text-terracotta-deep">
                <AlertTriangle className="h-5 w-5" strokeWidth={2} />
              </span>
              <div className="min-w-0">
                <h2 id="cms-delete-title" className="text-lg font-bold text-lapis">
                  Hapus {KIND_NOUN[deleteTarget.kind]} ini?
                </h2>
                <p className="mt-1 text-sm leading-relaxed text-ink-soft">
                  Materi akan hilang dari halaman siswa di kelas ini dan tidak dapat dikembalikan.
                </p>
              </div>
            </div>

            <div className="mt-4 rounded-xl border border-rule bg-parchment/70 px-4 py-3">
              {deleteTarget.arabic && (
                <p lang="ar" dir="rtl" className="text-2xl font-bold leading-loose text-lapis">
                  {deleteTarget.arabic}
                </p>
              )}
              <p className="line-clamp-3 text-sm font-semibold text-lapis">
                {deleteTarget.label}
              </p>
            </div>

            <div className="mt-6 flex flex-wrap justify-end gap-2.5">
              <button
                type="button"
                onClick={() => setDeleteTarget(null)}
                disabled={deleting}
                className="btn-paper"
              >
                Batal
              </button>
              <button
                type="button"
                onClick={handleConfirmDelete}
                disabled={deleting}
                className="btn-terracotta !min-h-11 !px-5 text-sm"
              >
                <Trash2 className="h-4 w-4" strokeWidth={2} />
                {deleting ? "Menghapus…" : "Ya, Hapus"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

// ─── Potongan tampilan ───────────────────────────────────────────────────────

function ItemShell({
  children,
  active,
  label,
  onEdit,
  onDelete,
}: {
  children: React.ReactNode;
  active: boolean;
  label: string;
  onEdit: () => void;
  onDelete: () => void;
}) {
  return (
    <li
      className={`rounded-2xl border bg-ivory p-4 shadow-[var(--shadow-paper)] transition-colors sm:p-5 ${
        active ? "border-brass ring-2 ring-brass/30" : "border-rule"
      }`}
    >
      <div className="flex flex-wrap items-start justify-between gap-x-4 gap-y-3">
        <div className="min-w-0 flex-1">{children}</div>
        <div className="flex shrink-0 items-center gap-2">
          <button
            type="button"
            onClick={onEdit}
            aria-label={`Edit: ${label}`}
            className="btn-paper !min-h-11 !px-3.5 text-xs"
          >
            <Pencil className="h-4 w-4" strokeWidth={1.9} />
            Edit
          </button>
          <button
            type="button"
            onClick={onDelete}
            aria-label={`Hapus: ${label}`}
            className="inline-flex min-h-11 items-center gap-1.5 rounded-xl border border-terracotta/45 bg-terracotta/10 px-3.5 text-xs font-semibold text-terracotta-deep transition-colors hover:border-terracotta hover:bg-terracotta/15"
          >
            <Trash2 className="h-4 w-4" strokeWidth={1.9} />
            Hapus
          </button>
        </div>
      </div>
    </li>
  );
}

function MufrodatPreview({ item }: { item: MufrodatItem }) {
  return (
    <div className="flex flex-wrap items-baseline gap-x-5 gap-y-1">
      <p lang="ar" dir="rtl" className="text-3xl font-bold leading-loose text-lapis">
        {item.arabic}
      </p>
      <div className="min-w-0">
        <p className="text-base font-bold text-ink">{item.meaning}</p>
        <p className="mt-0.5 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs font-medium text-ink-soft">
          {item.transliteration && <span>{item.transliteration}</span>}
          {item.category && (
            <span className="rounded-full border border-rule bg-parchment px-2 py-0.5 font-semibold">
              {item.category}
            </span>
          )}
          {item.audioPath && (
            <span className="inline-flex items-center gap-1 text-brass-deep">
              <Volume2 className="h-3.5 w-3.5" strokeWidth={2} />
              Ada audio
            </span>
          )}
        </p>
      </div>
    </div>
  );
}

function PatternPreview({ item }: { item: SentencePattern }) {
  return (
    <div>
      <p className="text-sm font-bold text-lapis sm:text-base">{item.title}</p>
      <p lang="ar" dir="rtl" className="mt-1 text-2xl font-bold leading-loose text-lapis sm:text-3xl">
        {item.sentenceArabic}
      </p>
      <p className="text-sm italic text-ink-soft">{item.sentenceMeaning}</p>
      <p className="mt-2 flex items-center gap-2 text-xs font-semibold text-ink-soft">
        <span className="flex items-center gap-1" aria-hidden>
          {item.tokens.map((t, i) => (
            <span
              key={i}
              className="h-2.5 w-2.5 rounded-full"
              style={{ background: TONE_DOT[t.tone] ?? TONE_DOT.lapis }}
            />
          ))}
        </span>
        {item.tokens.length} kotak kata
      </p>
    </div>
  );
}

function QuizPreview({ item }: { item: QuizQuestion }) {
  const answerArabic = hasArabicText(item.answer);
  return (
    <div>
      <p className="flex flex-wrap items-center gap-2">
        <span className="rounded-full bg-lapis px-2.5 py-0.5 text-[0.68rem] font-semibold text-parchment">
          {item.indicator === 2 ? "Susun Kata" : "Pilihan Ganda"}
        </span>
        <span className="text-[0.7rem] font-semibold text-brass-deep">
          +{item.energyReward} Energi
        </span>
      </p>
      <p className="mt-1.5 text-sm font-bold leading-relaxed text-lapis">{item.prompt}</p>
      {item.arabicPrompt && (
        <p lang="ar" dir="rtl" className="mt-1 text-2xl font-bold leading-loose text-lapis">
          {item.arabicPrompt}
        </p>
      )}
      <p className="mt-1.5 flex flex-wrap items-center gap-2 text-xs text-ink-soft">
        <span className="font-semibold">Kunci:</span>
        <span
          lang={answerArabic ? "ar" : undefined}
          dir={answerArabic ? "rtl" : "auto"}
          className={`rounded-lg border border-brass/60 bg-brass/10 px-2.5 py-0.5 font-bold text-lapis-deep ${
            answerArabic ? "text-2xl leading-loose" : ""
          }`}
        >
          {item.answer}
        </span>
        {item.options && <span>· {item.options.length} pilihan</span>}
        {item.fragments && <span>· {item.fragments.length} kepingan</span>}
      </p>
    </div>
  );
}

function BuiltinList({
  kind,
  mufrodat,
  patterns,
  quiz,
}: {
  kind: MaterialKind;
  mufrodat: MufrodatItem[];
  patterns: SentencePattern[];
  quiz: QuizQuestion[];
}) {
  if (kind === "mufrodat") {
    return (
      <ul className="grid gap-2 sm:grid-cols-2">
        {mufrodat.map((m) => (
          <li
            key={m.id}
            className="flex items-center justify-between gap-3 rounded-lg border border-rule/80 bg-ivory/70 px-3 py-1.5"
          >
            <span className="truncate text-sm font-semibold text-ink-soft">{m.meaning}</span>
            <span lang="ar" dir="rtl" className="shrink-0 text-2xl font-bold leading-loose text-lapis/80">
              {m.arabic}
            </span>
          </li>
        ))}
      </ul>
    );
  }
  if (kind === "patterns") {
    return (
      <ul className="space-y-2">
        {patterns.map((p) => (
          <li
            key={p.id}
            className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1 rounded-lg border border-rule/80 bg-ivory/70 px-3 py-1.5"
          >
            <span className="text-sm font-semibold text-ink-soft">
              Level {p.level} · {p.title}
            </span>
            <span lang="ar" dir="rtl" className="text-2xl font-bold leading-loose text-lapis/80">
              {p.sentenceArabic}
            </span>
          </li>
        ))}
      </ul>
    );
  }
  return (
    <ol className="space-y-2">
      {quiz.map((q, i) => (
        <li
          key={q.id}
          className="flex items-start gap-3 rounded-lg border border-rule/80 bg-ivory/70 px-3 py-2 text-sm text-ink-soft"
        >
          <span className="mt-0.5 shrink-0 font-bold tabular-nums text-brass-deep">{i + 1}.</span>
          <span className="min-w-0">
            <span className="mr-2 rounded-full bg-parchment-deep px-2 py-0.5 text-[0.65rem] font-bold text-ink-soft">
              {q.indicatorLabel}
            </span>
            {q.prompt}
          </span>
        </li>
      ))}
    </ol>
  );
}
