"use client";

import { useState } from "react";
import { Plus, Save, Scissors, Trash2, X } from "lucide-react";
import type { SentencePattern, TarkibRoleTone } from "@/data/chapters";
import { hasArabicText } from "@/lib/arabic";
import { createMaterialId } from "@/lib/classMaterials";
import { ArabicField, CMS_HINT_CLS, CMS_LABEL_CLS, PlainField } from "./fields";

const MAX_TOKENS = 10;

const TONES: { id: TarkibRoleTone; label: string; hint: string; color: string }[] = [
  { id: "lapis", label: "Biru Lapis", hint: "Fi'il / Mubtada'", color: "#1B355C" },
  { id: "brass", label: "Emas", hint: "Fa'il / Khabar", color: "#C9963B" },
  { id: "terracotta", label: "Terakota", hint: "Maf'ul / Na'at / Pelengkap", color: "#D8633C" },
  { id: "plum", label: "Plum", hint: "Huruf Jar / 'Athaf / Pengubah", color: "#6B2D4F" },
];

interface TokenDraft {
  key: string;
  arabic: string;
  role: string;
  tone: TarkibRoleTone;
  explanation: string;
}

let tokenSeq = 0;
function newToken(partial?: Partial<TokenDraft>): TokenDraft {
  tokenSeq += 1;
  return {
    key: `tok-${tokenSeq}`,
    arabic: "",
    role: "",
    tone: "lapis",
    explanation: "",
    ...partial,
  };
}

interface Props {
  initial: SentencePattern | null;
  saving: boolean;
  onSubmit: (item: Record<string, unknown> & { id: string }) => Promise<boolean>;
  onCancel: () => void;
}

export default function PatternForm({ initial, saving, onSubmit, onCancel }: Props) {
  const [title, setTitle] = useState(initial?.title ?? "");
  const [sentenceArabic, setSentenceArabic] = useState(initial?.sentenceArabic ?? "");
  const [sentenceMeaning, setSentenceMeaning] = useState(initial?.sentenceMeaning ?? "");
  const [usageContext, setUsageContext] = useState(initial?.usageContext ?? "");
  const [tokens, setTokens] = useState<TokenDraft[]>(() =>
    initial && initial.tokens.length > 0
      ? initial.tokens.map((t) => newToken({ ...t }))
      : [newToken(), newToken()]
  );
  const [errors, setErrors] = useState<Partial<Record<string, string>>>({});

  const clearError = (key: string) => setErrors((p) => ({ ...p, [key]: undefined }));

  const updateToken = (key: string, patch: Partial<TokenDraft>) => {
    setTokens((prev) => prev.map((t) => (t.key === key ? { ...t, ...patch } : t)));
    clearError("tokens");
  };

  const addToken = () => {
    setTokens((prev) => (prev.length >= MAX_TOKENS ? prev : [...prev, newToken()]));
  };

  const removeToken = (key: string) => {
    setTokens((prev) => (prev.length <= 1 ? prev : prev.filter((t) => t.key !== key)));
  };

  /** Memecah kalimat per spasi menjadi kotak kata; peran/warna kotak yang sudah ada dipertahankan. */
  const splitFromSentence = () => {
    const words = sentenceArabic.trim().split(/\s+/).filter(Boolean).slice(0, MAX_TOKENS);
    if (words.length === 0) {
      setErrors((p) => ({ ...p, sentenceArabic: "Tulis kalimat Arab dulu, baru dipecah." }));
      return;
    }
    setTokens((prev) =>
      words.map((word, i) => (prev[i] ? { ...prev[i], arabic: word } : newToken({ arabic: word })))
    );
    clearError("tokens");
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (saving) return;

    const next: Record<string, string> = {};
    if (!title.trim()) next.title = "Beri judul pola dulu.";
    if (!sentenceArabic.trim()) next.sentenceArabic = "Tulis kalimat Arab-nya dulu.";
    else if (!hasArabicText(sentenceArabic)) next.sentenceArabic = "Kolom ini harus berisi huruf Arab.";
    if (!sentenceMeaning.trim()) next.sentenceMeaning = "Tulis terjemahan Indonesia.";

    const filled = tokens.filter((t) => t.arabic.trim() || t.role.trim() || t.explanation.trim());
    const brokenToken = filled.find((t) => !t.arabic.trim() || !hasArabicText(t.arabic));
    if (filled.length === 0) next.tokens = "Tambahkan minimal satu kotak kata untuk dibedah.";
    else if (brokenToken) next.tokens = "Setiap kotak kata perlu teks Arab (huruf Arab).";

    setErrors(next);
    if (Object.keys(next).length > 0) return;

    const item: Record<string, unknown> & { id: string } = {
      id: initial?.id ?? createMaterialId("tp"),
      title: title.trim(),
      sentenceArabic: sentenceArabic.trim(),
      sentenceMeaning: sentenceMeaning.trim(),
      usageContext: usageContext.trim(),
      tokens: filled.map((t) => ({
        arabic: t.arabic.trim(),
        role: t.role.trim() || "Kata",
        tone: t.tone,
        explanation: t.explanation.trim(),
      })),
    };

    const ok = await onSubmit(item);
    if (ok && !initial) {
      setTitle("");
      setSentenceArabic("");
      setSentenceMeaning("");
      setUsageContext("");
      setTokens([newToken(), newToken()]);
    }
  };

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-5">
      <PlainField
        id="pat-title"
        label="Judul Pola"
        required
        value={title}
        onChange={(v) => {
          setTitle(v);
          clearError("title");
        }}
        placeholder="Jumlah Ismiyah: Mubtada' & Khabar"
        maxLength={120}
        error={errors.title}
      />

      <ArabicField
        id="pat-sentence"
        label="Kalimat Arab (berharakat)"
        required
        multiline
        value={sentenceArabic}
        onChange={(v) => {
          setSentenceArabic(v);
          clearError("sentenceArabic");
        }}
        placeholder="مثال: الْقِرَاءَةُ مُفِيدَةٌ"
        error={errors.sentenceArabic}
      />

      <PlainField
        id="pat-meaning"
        label="Terjemahan Indonesia"
        required
        value={sentenceMeaning}
        onChange={(v) => {
          setSentenceMeaning(v);
          clearError("sentenceMeaning");
        }}
        placeholder="Membaca itu bermanfaat."
        maxLength={240}
        error={errors.sentenceMeaning}
      />

      <PlainField
        id="pat-context"
        label="Konteks Penggunaan"
        multiline
        value={usageContext}
        onChange={setUsageContext}
        placeholder="Kapan pola ini dipakai? Contoh: untuk menjelaskan sifat atau manfaat suatu hobi."
        maxLength={600}
      />

      {/* Bedah kata dinamis */}
      <fieldset className="rounded-2xl border border-rule bg-parchment/50 p-3.5 sm:p-4">
        <legend className="px-2 text-sm font-bold text-lapis">Bedah Kata</legend>

        <div className="flex flex-wrap items-center justify-between gap-2">
          <p className={CMS_HINT_CLS + " !mt-0 max-w-[48ch]"}>
            Satu kotak untuk setiap kata. Siswa mengetuk kotak untuk membaca penjelasan mentor.
          </p>
          <button type="button" onClick={splitFromSentence} className="btn-paper !min-h-11 text-xs">
            <Scissors className="h-4 w-4" strokeWidth={1.9} />
            Pecah dari kalimat
          </button>
        </div>

        <ol className="mt-4 space-y-4">
          {tokens.map((token, idx) => (
            <li
              key={token.key}
              className="rounded-xl border border-rule bg-ivory p-3.5 shadow-[var(--shadow-paper)] sm:p-4"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-2 text-xs font-bold text-ink-soft">
                  <span
                    aria-hidden
                    className="h-3 w-3 rounded-full"
                    style={{ background: TONES.find((t) => t.id === token.tone)?.color }}
                  />
                  Kata {idx + 1}
                </span>
                <button
                  type="button"
                  onClick={() => removeToken(token.key)}
                  disabled={tokens.length <= 1}
                  aria-label={`Hapus kotak kata ${idx + 1}`}
                  className="grid h-11 w-11 place-items-center rounded-full text-ink-soft transition-colors hover:bg-terracotta/10 hover:text-terracotta-deep disabled:opacity-35 disabled:hover:bg-transparent disabled:hover:text-ink-soft"
                >
                  <Trash2 className="h-4 w-4" strokeWidth={1.9} />
                </button>
              </div>

              <div className="mt-1 grid gap-4 sm:grid-cols-2">
                <ArabicField
                  id={`${token.key}-arabic`}
                  label="Kata Arab"
                  size="md"
                  value={token.arabic}
                  onChange={(v) => updateToken(token.key, { arabic: v })}
                />
                <PlainField
                  id={`${token.key}-role`}
                  label="Peran"
                  value={token.role}
                  onChange={(v) => updateToken(token.key, { role: v })}
                  placeholder="Mubtada'"
                  maxLength={60}
                />
              </div>

              <div className="mt-4">
                <span id={`${token.key}-tone-label`} className={CMS_LABEL_CLS}>
                  Warna Peran
                </span>
                <div
                  role="radiogroup"
                  aria-labelledby={`${token.key}-tone-label`}
                  className="mt-2 grid grid-cols-2 gap-2 sm:grid-cols-4"
                >
                  {TONES.map((tone) => {
                    const selected = token.tone === tone.id;
                    return (
                      <button
                        key={tone.id}
                        type="button"
                        role="radio"
                        aria-checked={selected}
                        onClick={() => updateToken(token.key, { tone: tone.id })}
                        title={tone.hint}
                        className={`flex min-h-11 items-center gap-2 rounded-lg border px-2.5 text-left text-xs font-semibold transition-colors ${
                          selected
                            ? "border-lapis bg-lapis/5 text-lapis ring-2 ring-lapis/20"
                            : "border-rule bg-parchment text-ink-soft hover:border-brass"
                        }`}
                      >
                        <span
                          aria-hidden
                          className="h-4 w-4 shrink-0 rounded-full border border-white/70 shadow-xs"
                          style={{ background: tone.color }}
                        />
                        {tone.label}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="mt-4">
                <PlainField
                  id={`${token.key}-explain`}
                  label="Penjelasan Mentor"
                  multiline
                  value={token.explanation}
                  onChange={(v) => updateToken(token.key, { explanation: v })}
                  placeholder="Jelaskan peran dan harakat akhir kata ini dengan bahasa yang mudah."
                  maxLength={600}
                />
              </div>
            </li>
          ))}
        </ol>

        {errors.tokens && (
          <p role="alert" className="mt-3 text-xs font-medium text-terracotta-deep">
            {errors.tokens}
          </p>
        )}

        <button
          type="button"
          onClick={addToken}
          disabled={tokens.length >= MAX_TOKENS}
          className="btn-paper mt-4 w-full sm:w-auto"
        >
          <Plus className="h-4 w-4" strokeWidth={2.1} />
          {tokens.length >= MAX_TOKENS ? `Maksimal ${MAX_TOKENS} kata` : "Tambah Kotak Kata"}
        </button>
      </fieldset>

      <div className="flex flex-wrap items-center justify-end gap-2.5 border-t border-rule/80 pt-4">
        {initial && (
          <button type="button" onClick={onCancel} className="btn-paper" disabled={saving}>
            <X className="h-4 w-4" strokeWidth={2} />
            Batal Edit
          </button>
        )}
        <button type="submit" disabled={saving} className="btn-terracotta !min-h-11 !px-5 text-sm">
          <Save className="h-4 w-4" strokeWidth={2} />
          {saving ? "Menyimpan…" : initial ? "Simpan Perubahan" : "Tambahkan Pola Tarkib"}
        </button>
      </div>
    </form>
  );
}
