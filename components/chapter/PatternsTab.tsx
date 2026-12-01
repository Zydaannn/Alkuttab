import { hasArabicText } from "@/lib/arabic";
import type { SentencePattern } from "@/data/chapters";

interface Props {
  patterns: SentencePattern[];
}

/**
 * Memecah string struktur pola (dipisah tanda "+") menjadi kepingan visual:
 * - Bagian tetap bahasa Arab -> sorotan Biru Lapis
 * - Slot [Variabel] -> sorotan Terakota
 */
function StructureRibbon({ structure }: { structure: string }) {
  const parts = structure
    .split("+")
    .map((p) => p.trim())
    .filter(Boolean);

  return (
    <div
      dir="rtl"
      className="mt-4 flex flex-wrap items-center justify-start gap-2.5 rounded-xl border border-rule bg-parchment/80 p-4"
    >
      {parts.map((part, idx) => {
        const isVariable = part.startsWith("[") && part.endsWith("]");
        const isArabic = hasArabicText(part);

        return (
          <div key={`${part}-${idx}`} className="inline-flex items-center gap-2.5">
            {idx > 0 && (
              <span aria-hidden className="text-lg font-bold text-brass-deep">
                +
              </span>
            )}
            {isVariable ? (
              <span
                dir="ltr"
                className="inline-flex items-center rounded-lg border border-terracotta/45 bg-terracotta/12 px-3.5 py-2 text-sm font-bold text-terracotta-deep"
              >
                {part.slice(1, -1)}
              </span>
            ) : isArabic ? (
              <span
                lang="ar"
                dir="rtl"
                className="inline-flex items-center rounded-lg bg-lapis px-4 py-1 text-2xl font-bold leading-loose text-parchment shadow-sm"
              >
                {part}
              </span>
            ) : (
              <span
                dir="ltr"
                className="inline-flex items-center rounded-lg border border-lapis/30 bg-lapis/10 px-3.5 py-2 text-sm font-semibold text-lapis"
              >
                {part}
              </span>
            )}
          </div>
        );
      })}
    </div>
  );
}

/**
 * Menyorot kata pertama (kata kunci pola) dengan Biru Lapis dan bagian hobi dengan Terakota
 * agar siswa mudah melihat pemetaan pola ke contoh kalimat.
 */
function HighlightedExample({ arabic }: { arabic: string }) {
  const words = arabic.trim().split(/\s+/);
  if (words.length < 2) {
    return (
      <p lang="ar" dir="rtl" className="text-2xl font-bold leading-loose text-lapis sm:text-3xl">
        {arabic}
      </p>
    );
  }

  const head = words[0];
  const rest = words.slice(1).join(" ");

  return (
    <p lang="ar" dir="rtl" className="text-2xl font-bold leading-loose sm:text-3xl">
      <span className="rounded-md bg-lapis/12 px-2 py-0.5 text-lapis">{head}</span>{" "}
      <span className="text-terracotta-deep">{rest}</span>
    </p>
  );
}

export default function PatternsTab({ patterns }: Props) {
  return (
    <section aria-label="Pola kalimat" className="space-y-6">
      <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-xs font-semibold">
        <span className="inline-flex items-center gap-2 text-lapis">
          <span aria-hidden className="h-3 w-3 rounded-sm bg-lapis" />
          Kata kunci pola (tetap)
        </span>
        <span className="inline-flex items-center gap-2 text-terracotta-deep">
          <span aria-hidden className="h-3 w-3 rounded-sm bg-terracotta" />
          Isi hobi / pelengkap kalimat
        </span>
      </div>

      {patterns.map((pattern, idx) => (
        <article key={pattern.id} className="paper p-6 sm:p-8">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <h2 className="text-xl font-bold text-lapis sm:text-2xl">{pattern.title}</h2>
            <span
              lang="ar"
              dir="rtl"
              className="font-calligraphy text-2xl leading-none text-brass-deep"
              aria-hidden
            >
              {idx === 0 ? "١" : "٢"}
            </span>
          </div>

          <div aria-hidden className="mt-3 h-px w-16 bg-brass" />

          <StructureRibbon structure={pattern.structure} />

          <p className="mt-4 max-w-[65ch] text-sm leading-relaxed text-ink-soft sm:text-base">
            {pattern.explanation}
          </p>

          <div className="mt-6 space-y-3">
            <h3 className="text-sm font-bold text-lapis">Contoh Kalimat</h3>
            {pattern.examples.map((ex, i) => (
              <div
                key={`${pattern.id}-ex-${i}`}
                className="rounded-xl border border-rule bg-parchment/55 px-5 py-4"
              >
                <HighlightedExample arabic={ex.arabic} />
                <p className="mt-2 text-sm font-semibold text-ink">{ex.meaning}</p>
                <p className="mt-0.5 text-xs text-ink-soft">{ex.transliteration}</p>
              </div>
            ))}
          </div>
        </article>
      ))}
    </section>
  );
}
