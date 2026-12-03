"use client";

import { useState } from "react";
import { Save, X } from "lucide-react";
import type { MufrodatItem } from "@/data/chapters";
import { hasArabicText } from "@/lib/arabic";
import { createMaterialId, isMp3Url } from "@/lib/classMaterials";
import { ArabicField, PlainField } from "./fields";

const CATEGORY_SUGGESTIONS = [
  "Kata Benda (Isim)",
  "Kata Kerja (Fi'il)",
  "Kata Sifat",
  "Ungkapan",
  "Hobi",
  "Waktu",
  "Aktivitas Harian",
];

interface Props {
  initial: MufrodatItem | null;
  saving: boolean;
  onSubmit: (item: Record<string, unknown> & { id: string }) => Promise<boolean>;
  onCancel: () => void;
}

export default function MufrodatForm({ initial, saving, onSubmit, onCancel }: Props) {
  const [arabic, setArabic] = useState(initial?.arabic ?? "");
  const [transliteration, setTransliteration] = useState(initial?.transliteration ?? "");
  const [meaning, setMeaning] = useState(initial?.meaning ?? "");
  const [category, setCategory] = useState(initial?.category ?? "");
  const [audio, setAudio] = useState(initial?.audioPath ?? "");
  const [errors, setErrors] = useState<Partial<Record<string, string>>>({});

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (saving) return;

    const next: Record<string, string> = {};
    if (!arabic.trim()) next.arabic = "Tulis kata Arab-nya dulu.";
    else if (!hasArabicText(arabic)) next.arabic = "Kolom ini harus berisi huruf Arab.";
    if (!meaning.trim()) next.meaning = "Tulis arti dalam bahasa Indonesia.";
    if (audio.trim() && !isMp3Url(audio)) {
      next.audio = "Tautan audio harus berupa alamat http(s) atau /audio/… yang berakhiran .mp3.";
    }
    setErrors(next);
    if (Object.keys(next).length > 0) return;

    const item: Record<string, unknown> & { id: string } = {
      id: initial?.id ?? createMaterialId("tm"),
      arabic: arabic.trim(),
      transliteration: transliteration.trim(),
      meaning: meaning.trim(),
    };
    if (category.trim()) item.category = category.trim();
    if (audio.trim()) item.audioPath = audio.trim();

    const ok = await onSubmit(item);
    if (ok && !initial) {
      setArabic("");
      setTransliteration("");
      setMeaning("");
      setCategory("");
      setAudio("");
    }
  };

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-5">
      <ArabicField
        id="muf-arabic"
        label="Kata Arab (berharakat)"
        required
        value={arabic}
        onChange={(v) => {
          setArabic(v);
          setErrors((p) => ({ ...p, arabic: undefined }));
        }}
        placeholder="مثال: الْقِرَاءَةُ"
        error={errors.arabic}
      />

      <div className="grid gap-5 sm:grid-cols-2">
        <PlainField
          id="muf-translit"
          label="Transliterasi"
          value={transliteration}
          onChange={setTransliteration}
          placeholder="Al-Qira'ah"
          maxLength={120}
        />
        <PlainField
          id="muf-meaning"
          label="Arti Indonesia"
          required
          value={meaning}
          onChange={(v) => {
            setMeaning(v);
            setErrors((p) => ({ ...p, meaning: undefined }));
          }}
          placeholder="Membaca"
          maxLength={120}
          error={errors.meaning}
        />
      </div>

      <div className="grid gap-5 sm:grid-cols-2">
        <div>
          <PlainField
            id="muf-category"
            label="Kategori"
            value={category}
            onChange={setCategory}
            placeholder="Pilih atau ketik sendiri"
            maxLength={40}
            list="muf-category-list"
          />
          <datalist id="muf-category-list">
            {CATEGORY_SUGGESTIONS.map((c) => (
              <option key={c} value={c} />
            ))}
          </datalist>
        </div>
        <PlainField
          id="muf-audio"
          label="URL Audio .mp3 (opsional)"
          type="url"
          value={audio}
          onChange={(v) => {
            setAudio(v);
            setErrors((p) => ({ ...p, audio: undefined }));
          }}
          placeholder="https://…/kata.mp3"
          hint="Tanpa audio, kartu tampil tanpa tombol Dengar."
          error={errors.audio}
        />
      </div>

      <div className="flex flex-wrap items-center justify-end gap-2.5 border-t border-rule/80 pt-4">
        {initial && (
          <button type="button" onClick={onCancel} className="btn-paper" disabled={saving}>
            <X className="h-4 w-4" strokeWidth={2} />
            Batal Edit
          </button>
        )}
        <button type="submit" disabled={saving} className="btn-terracotta !min-h-11 !px-5 text-sm">
          <Save className="h-4 w-4" strokeWidth={2} />
          {saving ? "Menyimpan…" : initial ? "Simpan Perubahan" : "Tambahkan Mufrodat"}
        </button>
      </div>
    </form>
  );
}
