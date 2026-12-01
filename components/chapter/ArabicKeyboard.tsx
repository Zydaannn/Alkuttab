"use client";

import { useState } from "react";
import { Delete, Keyboard, RotateCcw, Sparkles } from "lucide-react";

// 35 huruf Arab (termasuk ى Alif Maqsurah)
// Tata letak desktop: 3 baris standar (12, 12, 11)
const DESKTOP_ROWS: string[][] = [
  ["ض", "ص", "ث", "ق", "ف", "غ", "ع", "ه", "خ", "ح", "ج", "د"],
  ["ش", "س", "ي", "ب", "ل", "ا", "ت", "ن", "م", "ك", "ط", "ى"],
  ["أ", "إ", "ئ", "ء", "ؤ", "ر", "ة", "و", "ز", "ظ", "ذ"],
];

// Tata letak HP (360px–430px): 4 baris proporsional (9, 9, 9, 8) agar tidak pecah baris
const MOBILE_ROWS: string[][] = [
  ["ض", "ص", "ث", "ق", "ف", "غ", "ع", "ه", "خ"],
  ["ح", "ج", "د", "ش", "س", "ي", "ب", "ل", "ا"],
  ["ت", "ن", "م", "ك", "ط", "ى", "أ", "إ", "ئ"],
  ["ء", "ؤ", "ر", "ة", "و", "ز", "ظ", "ذ"],
];

const HARAKAT_KEYS: { char: string; label: string }[] = [
  { char: "\u064E", label: "Fathah" },
  { char: "\u0650", label: "Kasrah" },
  { char: "\u064F", label: "Dhammah" },
  { char: "\u0652", label: "Sukun" },
  { char: "\u0651", label: "Tasydid" },
];

interface Props {
  onChar: (char: string) => void;
  onBackspace: () => void;
  onClear: () => void;
  disabled?: boolean;
  useNativeKeyboard?: boolean;
  onToggleNativeKeyboard?: () => void;
}

export default function ArabicKeyboard({
  onChar,
  onBackspace,
  onClear,
  disabled = false,
  useNativeKeyboard = false,
  onToggleNativeKeyboard,
}: Props) {
  const [showHarakat, setShowHarakat] = useState(false);

  return (
    <div
      aria-label="Keyboard Arab virtual"
      className="mt-4 rounded-2xl border border-rule bg-parchment/90 p-2 sm:p-3.5"
    >
      <div className="mb-2.5 flex flex-wrap items-center justify-between gap-2 px-1">
        <span className="text-xs font-semibold text-ink-soft">Keyboard Arab</span>

        <div className="flex flex-wrap items-center gap-1.5">
          {onToggleNativeKeyboard && (
            <button
              type="button"
              onClick={onToggleNativeKeyboard}
              disabled={disabled}
              aria-pressed={useNativeKeyboard}
              className={`inline-flex min-h-9 items-center gap-1.5 rounded-full border px-2.5 text-[0.7rem] font-semibold transition-colors sm:px-3 sm:text-xs ${
                useNativeKeyboard
                  ? "border-terracotta bg-terracotta text-ivory"
                  : "border-rule bg-ivory text-ink-soft hover:border-brass hover:text-lapis"
              }`}
            >
              <Keyboard className="h-3.5 w-3.5" strokeWidth={1.9} />
              {useNativeKeyboard ? "Keyboard HP Aktif" : "Gunakan keyboard HP"}
            </button>
          )}

          <button
            type="button"
            onClick={() => setShowHarakat((v) => !v)}
            disabled={disabled}
            aria-pressed={showHarakat}
            className={`inline-flex min-h-9 items-center gap-1.5 rounded-full border px-2.5 text-[0.7rem] font-semibold transition-colors sm:px-3 sm:text-xs ${
              showHarakat
                ? "border-lapis bg-lapis text-parchment"
                : "border-rule bg-ivory text-lapis hover:border-brass"
            }`}
          >
            <Sparkles className="h-3.5 w-3.5" strokeWidth={1.8} />
            {showHarakat ? "Tutup Harakat" : "Harakat (Opsional)"}
          </button>
        </div>
      </div>

      {showHarakat && (
        <div
          dir="rtl"
          className="mb-2 grid grid-cols-5 gap-1.5 rounded-xl border border-brass/35 bg-brass/10 p-1.5 sm:p-2"
        >
          {HARAKAT_KEYS.map((h) => (
            <button
              key={h.label}
              type="button"
              disabled={disabled}
              onMouseDown={(e) => e.preventDefault()}
              onClick={() => onChar(h.char)}
              aria-label={h.label}
              title={h.label}
              className="flex min-h-11 items-center justify-center rounded-lg border border-brass/50 bg-ivory px-2 text-lapis shadow-xs transition-colors hover:border-lapis active:bg-brass/25 disabled:opacity-50"
            >
              <span lang="ar" dir="rtl" className="text-2xl leading-normal">
                {"ـ" + h.char}
              </span>
            </button>
          ))}
        </div>
      )}

      {/* Grid 4 baris khusus HP (360px–430px) — rapi & tidak pecah baris */}
      <div className="space-y-1.5 sm:hidden">
        {MOBILE_ROWS.map((row, rowIdx) => (
          <div
            key={rowIdx}
            dir="rtl"
            className={`grid gap-1 ${row.length === 8 ? "grid-cols-8 px-3" : "grid-cols-9"}`}
          >
            {row.map((ch) => (
              <button
                key={ch}
                type="button"
                disabled={disabled}
                onMouseDown={(e) => e.preventDefault()}
                onClick={() => onChar(ch)}
                className="flex h-11 min-w-0 items-center justify-center rounded-lg border border-rule bg-ivory text-lapis shadow-[0_1px_0_rgb(255_255_255)_inset,0_1px_2px_rgb(30_27_24/0.06)] transition-colors active:translate-y-px active:bg-brass/25 disabled:opacity-50"
              >
                <span lang="ar" dir="rtl" className="text-2xl font-medium leading-normal">
                  {ch}
                </span>
              </button>
            ))}
          </div>
        ))}
      </div>

      {/* Grid 3 baris untuk layar tablet & desktop */}
      <div className="hidden space-y-1.5 sm:block">
        {DESKTOP_ROWS.map((row, rowIdx) => (
          <div
            key={rowIdx}
            dir="rtl"
            className={`grid gap-1.5 ${row.length === 11 ? "grid-cols-11 px-4" : "grid-cols-12"}`}
          >
            {row.map((ch) => (
              <button
                key={ch}
                type="button"
                disabled={disabled}
                onMouseDown={(e) => e.preventDefault()}
                onClick={() => onChar(ch)}
                className="flex h-12 min-w-0 items-center justify-center rounded-lg border border-rule bg-ivory text-lapis shadow-[0_1px_0_rgb(255_255_255)_inset,0_1px_2px_rgb(30_27_24/0.06)] transition-colors hover:border-brass hover:bg-parchment-deep/40 active:translate-y-px active:bg-brass/25 disabled:opacity-50"
              >
                <span lang="ar" dir="rtl" className="text-2xl font-medium leading-normal">
                  {ch}
                </span>
              </button>
            ))}
          </div>
        ))}
      </div>

      {/* Baris kendali: Hapus Semua, Spasi, Backspace */}
      <div className="mt-2 flex items-center gap-1.5 pt-1">
        <button
          type="button"
          disabled={disabled}
          onMouseDown={(e) => e.preventDefault()}
          onClick={onClear}
          aria-label="Bersihkan seluruh ketikan"
          className="inline-flex h-11 items-center justify-center gap-1.5 rounded-lg border border-rule bg-ivory px-3 text-xs font-semibold text-ink-soft transition-colors hover:border-terracotta hover:text-terracotta-deep disabled:opacity-50 sm:px-4"
        >
          <RotateCcw className="h-4 w-4" strokeWidth={1.8} />
          <span className="hidden sm:inline">Bersihkan</span>
        </button>

        <button
          type="button"
          disabled={disabled}
          onMouseDown={(e) => e.preventDefault()}
          onClick={() => onChar(" ")}
          className="flex h-11 flex-1 items-center justify-center rounded-lg border border-rule bg-ivory px-4 text-sm font-semibold text-lapis transition-colors hover:border-brass active:bg-brass/25 disabled:opacity-50"
        >
          Spasi
        </button>

        <button
          type="button"
          disabled={disabled}
          onMouseDown={(e) => e.preventDefault()}
          onClick={onBackspace}
          aria-label="Hapus satu huruf"
          className="inline-flex h-11 items-center justify-center gap-1.5 rounded-lg border border-rule bg-ivory px-3.5 text-xs font-semibold text-lapis transition-colors hover:border-terracotta hover:text-terracotta-deep active:bg-terracotta/10 disabled:opacity-50 sm:px-4"
        >
          <Delete className="h-4 w-4" strokeWidth={1.9} />
          <span>Hapus</span>
        </button>
      </div>
    </div>
  );
}
