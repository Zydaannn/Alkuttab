"use client";

import {
  Anchor,
  Bike,
  BookOpen,
  Camera,
  ChefHat,
  CircleDot,
  Luggage,
  Palette,
  PenLine,
  Square,
  Volume2,
  Waves,
  type LucideIcon,
} from "lucide-react";
import type { MufrodatItem } from "@/data/chapters";
import { useSingleAudio } from "@/lib/useSingleAudio";

const ITEM_ICONS: Record<string, LucideIcon> = {
  "muf-01": BookOpen,
  "muf-02": PenLine,
  "muf-03": Palette,
  "muf-04": Waves,
  "muf-05": CircleDot,
  "muf-06": ChefHat,
  "muf-07": Camera,
  "muf-08": Bike,
  "muf-09": Anchor,
  "muf-10": Luggage,
};

const ARABIC_NUMERALS = ["١", "٢", "٣", "٤", "٥", "٦", "٧", "٨", "٩", "١٠"];

function SoundWave() {
  return (
    <span aria-hidden className="inline-flex h-4 items-end gap-[2.5px]">
      <span className="h-2.5 w-[2.5px] animate-pulse rounded-full bg-brass" />
      <span
        className="h-4 w-[2.5px] animate-pulse rounded-full bg-parchment"
        style={{ animationDelay: "140ms" }}
      />
      <span
        className="h-2 w-[2.5px] animate-pulse rounded-full bg-brass"
        style={{ animationDelay: "280ms" }}
      />
    </span>
  );
}

interface Props {
  items: MufrodatItem[];
}

export default function MufrodatTab({ items }: Props) {
  const { playingId, errorId, toggle } = useSingleAudio();

  return (
    <section aria-label="Daftar kosakata mufrodat">
      <div className="mb-6 flex flex-wrap items-baseline justify-between gap-2">
        <p className="max-w-[60ch] text-sm leading-relaxed text-ink-soft">
          Ketuk tombol suara di setiap kartu untuk mendengarkan pelafalan bahasa Arabnya.
        </p>
        <span className="text-xs font-semibold tracking-wide text-brass-deep">
          {items.length} Kosakata
        </span>
      </div>

      <ul className="grid gap-4 sm:grid-cols-2">
        {items.map((item, idx) => {
          const Icon = ITEM_ICONS[item.id] ?? BookOpen;
          const isPlaying = playingId === item.id;
          const hasError = errorId === item.id;
          const numeral = ARABIC_NUMERALS[idx] ?? String(idx + 1);

          return (
            <li
              key={item.id}
              className={`paper relative overflow-hidden p-5 transition-[border-color,box-shadow,transform] duration-200 sm:p-6 ${
                isPlaying
                  ? "border-brass ring-2 ring-brass/30 shadow-[var(--shadow-paper-lift)]"
                  : "hover:border-brass/70"
              }`}
            >
              <div className="flex items-start justify-between gap-4">
                {/* Kiri: tombol audio lokal + arti Indonesia */}
                <div className="flex flex-col items-start gap-3">
                  <button
                    type="button"
                    onClick={() => toggle(item.id, item.audioPath)}
                    aria-pressed={isPlaying}
                    aria-label={
                      isPlaying
                        ? `Hentikan audio ${item.meaning}`
                        : `Putar audio ${item.meaning}`
                    }
                    className={`inline-flex h-11 min-w-11 items-center justify-center gap-2 rounded-full border px-3.5 text-xs font-semibold transition-colors ${
                      isPlaying
                        ? "border-lapis bg-lapis text-parchment shadow-sm"
                        : "border-rule bg-parchment text-lapis hover:border-brass hover:bg-parchment-deep/70"
                    }`}
                  >
                    {isPlaying ? (
                      <>
                        <SoundWave />
                        <span>Diputar</span>
                        <Square className="h-3 w-3 fill-current" />
                      </>
                    ) : (
                      <>
                        <Volume2 className="h-4 w-4" strokeWidth={1.9} />
                        <span>Dengar</span>
                      </>
                    )}
                  </button>

                  <div>
                    <p className="text-base font-bold text-ink">{item.meaning}</p>
                    <p className="mt-0.5 text-xs font-medium text-ink-soft">
                      {item.transliteration}
                    </p>
                  </div>
                </div>

                {/* Kanan: nomor + ikon editorial + teks Arab besar berharakat */}
                <div className="flex flex-col items-end text-right">
                  <div className="flex items-center gap-2">
                    <span
                      lang="ar"
                      dir="rtl"
                      className="font-calligraphy text-2xl leading-none text-brass-deep"
                      aria-hidden
                    >
                      {numeral}
                    </span>
                    <span
                      aria-hidden
                      className={`grid h-10 w-10 place-items-center rounded-full border transition-colors ${
                        isPlaying
                          ? "border-brass bg-brass/20 text-lapis"
                          : "border-rule bg-parchment text-lapis/80"
                      }`}
                    >
                      <Icon className="h-5 w-5" strokeWidth={1.6} />
                    </span>
                  </div>

                  <p
                    lang="ar"
                    dir="rtl"
                    className="mt-2 font-bold text-3xl leading-loose text-lapis sm:text-[2.15rem]"
                  >
                    {item.arabic}
                  </p>
                </div>
              </div>

              {hasError && (
                <p
                  role="alert"
                  className="mt-3 rounded-lg bg-terracotta/10 px-3 py-1.5 text-xs font-medium text-terracotta-deep"
                >
                  Audio tidak dapat diputar. Pastikan suara perangkat aktif lalu coba lagi.
                </p>
              )}
            </li>
          );
        })}
      </ul>
    </section>
  );
}
