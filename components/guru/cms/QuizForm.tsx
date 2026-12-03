"use client";

import { useMemo, useState } from "react";
import { Check, ListChecks, Plus, Save, Shuffle, Trash2, X } from "lucide-react";
import type { QuizQuestion } from "@/data/chapters";
import { hasArabicText } from "@/lib/arabic";
import { createMaterialId, TEACHER_QUIZ_REWARD } from "@/lib/classMaterials";
import { ArabicField, CMS_HINT_CLS, CMS_LABEL_CLS, PlainField } from "./fields";

type QuizMode = "pilihan" | "susun";

const MIN_OPTIONS = 2;
const MAX_OPTIONS = 6;
const DEFAULT_SUSUN_PROMPT = "Susunlah kata-kata berikut menjadi kalimat yang benar.";

interface OptionDraft {
  key: string;
  text: string;
}

let optionSeq = 0;
function newOption(text = ""): OptionDraft {
  optionSeq += 1;
  return { key: `opt-${optionSeq}`, text };
}

function mulberry32(seed: number): () => number {
  let a = seed;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Mengacak kata secara deterministik (berdasarkan seed) dan menjamin urutannya berbeda dari aslinya. */
function shuffleWords(words: string[], seed: number): string[] {
  if (words.length < 2) return words;
  const original = words.join(" ");
  for (let attempt = 0; attempt < 12; attempt++) {
    const rand = mulberry32(seed + attempt * 7919);
    const arr = [...words];
    for (let i = arr.length - 1; i > 0; i--) {
      const j = Math.floor(rand() * (i + 1));
      [arr[i], arr[j]] = [arr[j], arr[i]];
    }
    if (arr.join(" ") !== original) return arr;
  }
  return [...words].reverse();
}

interface Props {
  initial: QuizQuestion | null;
  saving: boolean;
  onSubmit: (item: Record<string, unknown> & { id: string }) => Promise<boolean>;
  onCancel: () => void;
}

export default function QuizForm({ initial, saving, onSubmit, onCancel }: Props) {
  const initialMode: QuizMode = initial?.indicator === 2 ? "susun" : "pilihan";
  const [mode, setMode] = useState<QuizMode>(initialMode);
  const [prompt, setPrompt] = useState(initial?.prompt ?? "");
  const [hint, setHint] = useState(initial?.hint ?? "");
  const [errors, setErrors] = useState<Partial<Record<string, string>>>({});

  // Pilihan ganda (saat edit, kunci jawaban dicocokkan dari jawaban tersimpan)
  const [arabicPrompt, setArabicPrompt] = useState(initial?.arabicPrompt ?? "");
  const [seedOptions] = useState(() => {
    const opts: OptionDraft[] =
      initial?.indicator === 5 && initial.options
        ? initial.options.map((o) => newOption(o))
        : [newOption(), newOption(), newOption()];
    const key =
      initial?.indicator === 5 ? (opts.find((o) => o.text === initial.answer)?.key ?? null) : null;
    return { opts, key };
  });
  const [options, setOptions] = useState<OptionDraft[]>(seedOptions.opts);
  const [correctKey, setCorrectKey] = useState<string | null>(seedOptions.key);

  // Susun kata
  const [sentence, setSentence] = useState(initial?.indicator === 2 ? initial.answer : "");
  const [seed, setSeed] = useState(() => (initial ? initial.id.length * 131 : 1));

  const clearError = (key: string) => setErrors((p) => ({ ...p, [key]: undefined }));

  const effectiveCorrectKey = correctKey;

  const words = useMemo(() => sentence.trim().split(/\s+/).filter(Boolean), [sentence]);
  const shuffled = useMemo(() => shuffleWords(words, seed), [words, seed]);

  const updateOption = (key: string, text: string) => {
    setOptions((prev) => prev.map((o) => (o.key === key ? { ...o, text } : o)));
    clearError("options");
  };

  const removeOption = (key: string) => {
    setOptions((prev) => (prev.length <= MIN_OPTIONS ? prev : prev.filter((o) => o.key !== key)));
    if (effectiveCorrectKey === key) setCorrectKey(null);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (saving) return;

    const next: Record<string, string> = {};
    if (!prompt.trim()) next.prompt = "Tulis pertanyaan atau perintah soalnya dulu.";

    let item: (Record<string, unknown> & { id: string }) | null = null;
    const id = initial?.id ?? createMaterialId("tq");

    if (mode === "pilihan") {
      const filled = options.filter((o) => o.text.trim());
      const texts = filled.map((o) => o.text.trim());
      const correct = filled.find((o) => o.key === effectiveCorrectKey);

      if (arabicPrompt.trim() && !hasArabicText(arabicPrompt)) {
        next.arabicPrompt = "Kolom ini harus berisi huruf Arab (atau kosongkan).";
      }
      if (filled.length < MIN_OPTIONS) next.options = "Isi minimal 2 pilihan jawaban.";
      else if (new Set(texts).size !== texts.length) next.options = "Ada pilihan jawaban yang sama persis.";
      else if (!correct) next.options = "Pilih salah satu sebagai kunci jawaban yang benar.";

      if (Object.keys(next).length === 0 && correct) {
        item = {
          id,
          indicator: 5,
          indicatorLabel: "Identifikasi Pola",
          prompt: prompt.trim(),
          options: texts,
          answer: correct.text.trim(),
          energyReward: TEACHER_QUIZ_REWARD,
        };
        if (arabicPrompt.trim()) item.arabicPrompt = arabicPrompt.trim();
        if (hint.trim()) item.hint = hint.trim();
      }
    } else {
      if (!sentence.trim()) next.sentence = "Tulis kalimat Arab yang benar dulu.";
      else if (!hasArabicText(sentence)) next.sentence = "Kolom ini harus berisi huruf Arab.";
      else if (words.length < 2) next.sentence = "Kalimat minimal terdiri dari 2 kata agar bisa disusun.";

      if (Object.keys(next).length === 0) {
        item = {
          id,
          indicator: 2,
          indicatorLabel: "Menyusun Kalimat",
          prompt: prompt.trim(),
          fragments: shuffled,
          answer: words.join(" "),
          energyReward: TEACHER_QUIZ_REWARD,
        };
        if (hint.trim()) item.hint = hint.trim();
      }
    }

    setErrors(next);
    if (!item) return;

    const ok = await onSubmit(item);
    if (ok && !initial) {
      setPrompt("");
      setHint("");
      setArabicPrompt("");
      setOptions([newOption(), newOption(), newOption()]);
      setCorrectKey(null);
      setSentence("");
      setSeed((s) => s + 1);
    }
  };

  const switchMode = (next: QuizMode) => {
    if (next === mode) return;
    setMode(next);
    setErrors({});
    if (next === "susun" && !prompt.trim()) setPrompt(DEFAULT_SUSUN_PROMPT);
  };

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-5">
      <div>
        <span id="quiz-mode-label" className={CMS_LABEL_CLS}>
          Jenis Soal
        </span>
        <div
          role="radiogroup"
          aria-labelledby="quiz-mode-label"
          className="mt-2 grid grid-cols-2 gap-1 rounded-xl border border-rule bg-parchment-deep/60 p-1 sm:max-w-md"
        >
          {(
            [
              { id: "pilihan", label: "Pilihan Ganda", icon: ListChecks },
              { id: "susun", label: "Susun Kata", icon: Shuffle },
            ] as const
          ).map((opt) => {
            const Icon = opt.icon;
            const active = mode === opt.id;
            return (
              <button
                key={opt.id}
                type="button"
                role="radio"
                aria-checked={active}
                onClick={() => switchMode(opt.id)}
                className={`inline-flex min-h-11 items-center justify-center gap-1.5 rounded-lg px-2 text-xs font-semibold transition-colors sm:text-sm ${
                  active ? "bg-lapis text-parchment shadow-xs" : "text-ink-soft hover:text-lapis"
                }`}
              >
                <Icon className={`h-4 w-4 ${active ? "text-brass" : ""}`} strokeWidth={2} />
                {opt.label}
              </button>
            );
          })}
        </div>
      </div>

      <PlainField
        id="quiz-prompt"
        label="Pertanyaan / Perintah"
        required
        multiline
        value={prompt}
        onChange={(v) => {
          setPrompt(v);
          clearError("prompt");
        }}
        placeholder={
          mode === "pilihan"
            ? "Mana yang merupakan Mubtada' pada kalimat berikut?"
            : DEFAULT_SUSUN_PROMPT
        }
        maxLength={400}
        error={errors.prompt}
      />

      {mode === "pilihan" ? (
        <>
          <ArabicField
            id="quiz-arabic-prompt"
            label="Teks Arab Soal (opsional)"
            multiline
            value={arabicPrompt}
            onChange={(v) => {
              setArabicPrompt(v);
              clearError("arabicPrompt");
            }}
            placeholder="مثال: الْقِرَاءَةُ مُفِيدَةٌ"
            hint="Tampil di kotak perkamen di atas pilihan jawaban."
            error={errors.arabicPrompt}
          />

          <fieldset className="rounded-2xl border border-rule bg-parchment/50 p-3.5 sm:p-4">
            <legend className="px-2 text-sm font-bold text-lapis">Opsi Jawaban &amp; Kunci</legend>
            <p className={CMS_HINT_CLS + " !mt-0"}>
              Ketuk lingkaran di sebelah kiri untuk menandai kunci jawaban yang benar.
            </p>

            <ul className="mt-3 space-y-2.5">
              {options.map((opt, idx) => {
                const isCorrect = effectiveCorrectKey === opt.key;
                const arabic = hasArabicText(opt.text);
                return (
                  <li key={opt.key} className="flex items-center gap-2">
                    <button
                      type="button"
                      role="radio"
                      aria-checked={isCorrect}
                      aria-label={`Jadikan pilihan ${idx + 1} sebagai kunci jawaban`}
                      onClick={() => {
                        setCorrectKey(opt.key);
                        clearError("options");
                      }}
                      className={`grid h-11 w-11 shrink-0 place-items-center rounded-full border-2 transition-colors ${
                        isCorrect
                          ? "border-lapis bg-lapis text-brass"
                          : "border-rule bg-ivory text-transparent hover:border-brass"
                      }`}
                    >
                      <Check className="h-5 w-5" strokeWidth={3} />
                    </button>
                    <input
                      type="text"
                      value={opt.text}
                      onChange={(e) => updateOption(opt.key, e.target.value)}
                      maxLength={120}
                      dir={arabic ? "rtl" : "auto"}
                      lang={arabic ? "ar" : undefined}
                      aria-label={`Pilihan jawaban ${idx + 1}`}
                      placeholder={`Pilihan ${idx + 1}`}
                      className={`w-full rounded-lg border bg-ivory px-3.5 text-ink outline-none transition-colors placeholder:text-ink-soft/70 focus:border-lapis focus:ring-2 focus:ring-lapis/20 ${
                        isCorrect ? "border-lapis" : "border-rule"
                      } ${arabic ? "min-h-14 text-right text-2xl font-bold leading-loose text-lapis" : "h-12 text-base"}`}
                    />
                    <button
                      type="button"
                      onClick={() => removeOption(opt.key)}
                      disabled={options.length <= MIN_OPTIONS}
                      aria-label={`Hapus pilihan ${idx + 1}`}
                      className="grid h-11 w-11 shrink-0 place-items-center rounded-full text-ink-soft transition-colors hover:bg-terracotta/10 hover:text-terracotta-deep disabled:opacity-35 disabled:hover:bg-transparent disabled:hover:text-ink-soft"
                    >
                      <Trash2 className="h-4 w-4" strokeWidth={1.9} />
                    </button>
                  </li>
                );
              })}
            </ul>

            {errors.options && (
              <p role="alert" className="mt-3 text-xs font-medium text-terracotta-deep">
                {errors.options}
              </p>
            )}

            <button
              type="button"
              onClick={() =>
                setOptions((prev) => (prev.length >= MAX_OPTIONS ? prev : [...prev, newOption()]))
              }
              disabled={options.length >= MAX_OPTIONS}
              className="btn-paper mt-4 w-full sm:w-auto"
            >
              <Plus className="h-4 w-4" strokeWidth={2.1} />
              {options.length >= MAX_OPTIONS ? `Maksimal ${MAX_OPTIONS} pilihan` : "Tambah Pilihan"}
            </button>
          </fieldset>
        </>
      ) : (
        <>
          <ArabicField
            id="quiz-sentence"
            label="Kalimat Arab yang Benar (kunci jawaban)"
            required
            multiline
            value={sentence}
            onChange={(v) => {
              setSentence(v);
              clearError("sentence");
            }}
            placeholder="مثال: يَقْرَأُ الطَّالِبُ الْكِتَابَ"
            hint="Kata-kata dipisah spasi. Siswa menyusunnya dari kepingan yang diacak."
            error={errors.sentence}
          />

          {words.length >= 2 && (
            <div className="rounded-2xl border border-rule bg-parchment/50 p-3.5 sm:p-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-sm font-bold text-lapis">Pratinjau kepingan (yang dilihat siswa)</span>
                <button
                  type="button"
                  onClick={() => setSeed((s) => s + 1)}
                  className="btn-paper !min-h-11 text-xs"
                >
                  <Shuffle className="h-4 w-4" strokeWidth={1.9} />
                  Acak ulang
                </button>
              </div>
              <div dir="rtl" className="mt-3 flex flex-wrap justify-center gap-2.5">
                {shuffled.map((w, i) => (
                  <span
                    key={`${w}-${i}`}
                    lang="ar"
                    dir="rtl"
                    className="inline-flex min-h-12 items-center rounded-xl border border-rule bg-ivory px-4 text-2xl font-bold leading-loose text-lapis shadow-[var(--shadow-paper)]"
                  >
                    {w}
                  </span>
                ))}
              </div>
            </div>
          )}
        </>
      )}

      <PlainField
        id="quiz-hint"
        label="Penjelasan Singkat / Petunjuk (opsional)"
        multiline
        value={hint}
        onChange={setHint}
        placeholder="Muncul sebagai petunjuk bila siswa mengetuk “Lihat petunjuk”."
        maxLength={400}
      />

      <p className="rounded-lg border border-brass/40 bg-brass/10 px-3.5 py-2.5 text-xs leading-relaxed text-lapis-deep">
        Hadiah siswa untuk soal tambahan: <strong>+{TEACHER_QUIZ_REWARD} Energi</strong> (sekali per soal).
      </p>

      <div className="flex flex-wrap items-center justify-end gap-2.5 border-t border-rule/80 pt-4">
        {initial && (
          <button type="button" onClick={onCancel} className="btn-paper" disabled={saving}>
            <X className="h-4 w-4" strokeWidth={2} />
            Batal Edit
          </button>
        )}
        <button type="submit" disabled={saving} className="btn-terracotta !min-h-11 !px-5 text-sm">
          <Save className="h-4 w-4" strokeWidth={2} />
          {saving ? "Menyimpan…" : initial ? "Simpan Perubahan" : "Tambahkan Soal Kuis"}
        </button>
      </div>
    </form>
  );
}
