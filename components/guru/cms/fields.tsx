"use client";

import { useRef, useState } from "react";
import { hasArabicText } from "@/lib/arabic";

export const CMS_INPUT_CLS =
  "mt-1.5 w-full rounded-lg border border-rule bg-parchment px-3.5 text-base text-ink outline-none transition-colors placeholder:text-ink-soft/70 focus:border-lapis focus:bg-ivory focus:ring-2 focus:ring-lapis/20";

export const CMS_LABEL_CLS = "block text-sm font-semibold text-lapis";

export const CMS_HINT_CLS = "mt-1 text-xs leading-relaxed text-ink-soft";

/** Harakat umum + tasydid + tanwin untuk guru yang tidak memakai keyboard Arab berharakat. */
const HARAKAT: { mark: string; label: string }[] = [
  { mark: "\u064E", label: "Fathah" },
  { mark: "\u064F", label: "Dhammah" },
  { mark: "\u0650", label: "Kasrah" },
  { mark: "\u0652", label: "Sukun" },
  { mark: "\u0651", label: "Tasydid" },
  { mark: "\u064B", label: "Tanwin fathah" },
  { mark: "\u064C", label: "Tanwin dhammah" },
  { mark: "\u064D", label: "Tanwin kasrah" },
];

const HARAKAT_REGEX = /[\u064B-\u0652]/;

export function hasHarakat(text: string): boolean {
  return HARAKAT_REGEX.test(text);
}

interface ArabicFieldProps {
  id: string;
  label: string;
  value: string;
  onChange: (next: string) => void;
  multiline?: boolean;
  required?: boolean;
  placeholder?: string;
  hint?: string;
  error?: string;
  /** Ukuran teks: `lg` untuk kalimat/kosakata utama, `md` untuk kotak kata. */
  size?: "lg" | "md";
}

/**
 * Kolom teks Arab (`dir="rtl"`, `lang="ar"`) dengan baris tombol harakat yang muncul
 * saat kolom difokuskan, menyisipkan harakat tepat di posisi kursor.
 */
export function ArabicField({
  id,
  label,
  value,
  onChange,
  multiline = false,
  required = false,
  placeholder,
  hint,
  error,
  size = "lg",
}: ArabicFieldProps) {
  const ref = useRef<HTMLInputElement | HTMLTextAreaElement | null>(null);
  const [focused, setFocused] = useState(false);

  const insertMark = (mark: string) => {
    const el = ref.current;
    if (!el) return;
    const start = el.selectionStart ?? value.length;
    const end = el.selectionEnd ?? value.length;
    const next = value.slice(0, start) + mark + value.slice(end);
    onChange(next);
    window.requestAnimationFrame(() => {
      el.focus();
      el.setSelectionRange(start + mark.length, start + mark.length);
    });
  };

  const sizeCls = size === "lg" ? "text-2xl sm:text-3xl" : "text-2xl";
  const common = {
    id,
    value,
    lang: "ar",
    dir: "rtl" as const,
    spellCheck: false,
    placeholder,
    onFocus: () => setFocused(true),
    onBlur: () => setFocused(false),
    "aria-invalid": Boolean(error),
    "aria-describedby": error ? `${id}-error` : hint ? `${id}-hint` : undefined,
    className: `${CMS_INPUT_CLS} font-bold leading-loose text-lapis ${sizeCls} ${
      multiline ? "min-h-24 py-2" : "min-h-14 py-0.5"
    } text-right`,
  };

  const showNoHarakatTip = value.trim().length > 0 && hasArabicText(value) && !hasHarakat(value);

  return (
    <div>
      <label htmlFor={id} className={CMS_LABEL_CLS}>
        {label}
        {required && <span className="ml-1 text-terracotta-deep">*</span>}
      </label>

      {multiline ? (
        <textarea
          {...common}
          ref={(el) => {
            ref.current = el;
          }}
          rows={2}
          onChange={(e) => onChange(e.target.value)}
        />
      ) : (
        <input
          {...common}
          ref={(el) => {
            ref.current = el;
          }}
          type="text"
          onChange={(e) => onChange(e.target.value)}
        />
      )}

      {focused && (
        <div
          role="toolbar"
          aria-label="Sisipkan harakat"
          className="mt-2 flex flex-wrap items-center gap-1.5"
        >
          {HARAKAT.map((h) => (
            <button
              key={h.mark}
              type="button"
              // mencegah kolom kehilangan fokus sebelum harakat disisipkan
              onMouseDown={(e) => e.preventDefault()}
              onClick={() => insertMark(h.mark)}
              aria-label={`Sisipkan ${h.label}`}
              title={h.label}
              className="grid h-11 min-w-11 place-items-center rounded-lg border border-rule bg-ivory font-calligraphy text-2xl leading-none text-lapis transition-colors hover:border-brass hover:bg-brass/10"
            >
              <span lang="ar" dir="rtl" aria-hidden>
                {"\u25CC" + h.mark}
              </span>
            </button>
          ))}
        </div>
      )}

      {error ? (
        <p id={`${id}-error`} role="alert" className="mt-1.5 text-xs font-medium text-terracotta-deep">
          {error}
        </p>
      ) : showNoHarakatTip ? (
        <p id={`${id}-hint`} className="mt-1.5 text-xs font-medium text-brass-deep">
          Tip: tambahkan harakat agar siswa bisa membaca dengan benar.
        </p>
      ) : hint ? (
        <p id={`${id}-hint`} className={CMS_HINT_CLS}>
          {hint}
        </p>
      ) : null}
    </div>
  );
}

interface PlainFieldProps {
  id: string;
  label: string;
  value: string;
  onChange: (next: string) => void;
  required?: boolean;
  placeholder?: string;
  hint?: string;
  error?: string;
  multiline?: boolean;
  maxLength?: number;
  list?: string;
  type?: "text" | "url";
}

export function PlainField({
  id,
  label,
  value,
  onChange,
  required,
  placeholder,
  hint,
  error,
  multiline,
  maxLength,
  list,
  type = "text",
}: PlainFieldProps) {
  const describedBy = error ? `${id}-error` : hint ? `${id}-hint` : undefined;
  return (
    <div>
      <label htmlFor={id} className={CMS_LABEL_CLS}>
        {label}
        {required && <span className="ml-1 text-terracotta-deep">*</span>}
      </label>
      {multiline ? (
        <textarea
          id={id}
          value={value}
          rows={3}
          maxLength={maxLength}
          placeholder={placeholder}
          onChange={(e) => onChange(e.target.value)}
          aria-invalid={Boolean(error)}
          aria-describedby={describedBy}
          className={`${CMS_INPUT_CLS} min-h-24 py-2.5 text-sm leading-relaxed`}
        />
      ) : (
        <input
          id={id}
          type={type}
          list={list}
          value={value}
          maxLength={maxLength}
          placeholder={placeholder}
          onChange={(e) => onChange(e.target.value)}
          aria-invalid={Boolean(error)}
          aria-describedby={describedBy}
          className={`${CMS_INPUT_CLS} h-12`}
        />
      )}
      {error ? (
        <p id={`${id}-error`} role="alert" className="mt-1.5 text-xs font-medium text-terracotta-deep">
          {error}
        </p>
      ) : hint ? (
        <p id={`${id}-hint`} className={CMS_HINT_CLS}>
          {hint}
        </p>
      ) : null}
    </div>
  );
}
