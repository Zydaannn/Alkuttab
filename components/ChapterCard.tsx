import Link from "next/link";
import { AlarmClock, CalendarDays, Lock, Palette, ArrowLeft, type LucideIcon } from "lucide-react";
import type { ChapterData } from "@/data/chapters";

const ICONS: Record<string, LucideIcon> = {
  hiwayati: Palette,
  "as-saah": AlarmClock,
  yaumiyyatuna: CalendarDays,
};
const NUMERALS = ["", "١", "٢", "٣", "٤", "٥", "٦", "٧", "٨", "٩"];

interface Props {
  chapter: ChapterData;
  variant?: "compact" | "book";
}

function Medallion({ Icon, locked, big }: { Icon: LucideIcon; locked: boolean; big?: boolean }) {
  return (
    <span
      aria-hidden
      className={`relative grid shrink-0 place-items-center rounded-full ${
        big ? "h-24 w-24" : "h-16 w-16"
      } ${locked ? "text-ink-soft" : "text-lapis"}`}
      style={{
        background:
          "radial-gradient(circle at 35% 30%, #fffaf0 0%, #f4e7cd 70%, #ecdcbc 100%)",
        boxShadow:
          "0 0 0 1px rgb(201 150 59 / 0.55), 0 0 0 5px rgb(250 245 235), 0 0 0 6px rgb(201 150 59 / 0.28), 0 6px 12px -6px rgb(27 53 92 / 0.35)",
      }}
    >
      <Icon className={big ? "h-10 w-10" : "h-7 w-7"} strokeWidth={1.5} />
    </span>
  );
}

export default function ChapterCard({ chapter, variant = "book" }: Props) {
  const locked = chapter.status !== "active";
  const Icon = ICONS[chapter.slug] ?? Palette;
  const numeral = NUMERALS[chapter.number] ?? "";
  const book = variant === "book";

  const body = (
    <>
      {/* punggung buku (sisi kanan untuk bacaan RTL) */}
      <span
        aria-hidden
        className="absolute inset-y-0 right-0 w-3 rounded-r-[13px]"
        style={{
          background: `linear-gradient(90deg, rgb(0 0 0 / 0.12), transparent 40%), ${
            locked ? "#b9ad98" : chapter.accentColor
          }`,
          boxShadow: "-1px 0 0 rgb(201 150 59 / 0.7) inset",
        }}
      />
      <div
        className={`relative flex items-center gap-4 pr-7 ${
          book ? "px-6 py-7 text-right md:flex-col md:px-5 md:py-9 md:text-center" : "px-5 py-5"
        }`}
        style={{ direction: "rtl" }}
      >
        <Medallion Icon={Icon} locked={locked} big={book} />
        <div className="min-w-0 flex-1">
          <span
            lang="ar"
            dir="rtl"
            className="mb-1 inline-block font-calligraphy text-2xl leading-none text-brass-deep"
            aria-label={`Bab ${chapter.number}`}
          >
            {numeral}
          </span>
          <h3
            lang="ar"
            dir="rtl"
            className={`font-calligraphy font-bold leading-loose ${
              book ? "text-4xl sm:text-[2.6rem]" : "text-3xl"
            } ${locked ? "text-ink-soft" : "text-lapis"}`}
          >
            {chapter.titleArabic}
          </h3>
          <div
            className={`mt-2 flex items-center gap-2 text-sm ${
              book ? "justify-start md:justify-center" : "justify-start"
            }`}
            style={{ direction: "ltr" }}
          >
            {locked ? (
              <span className="inline-flex items-center gap-1.5 rounded-full border border-brass/50 bg-brass/10 px-3 py-1 text-xs font-semibold text-brass-deep">
                <Lock className="h-3.5 w-3.5" strokeWidth={2} />
                Segera Hadir
              </span>
            ) : (
              <span className="inline-flex items-center gap-1.5 rounded-full bg-lapis px-3 py-1 text-xs font-semibold text-parchment">
                Buka bab
                <ArrowLeft className="h-3.5 w-3.5" strokeWidth={2.2} />
              </span>
            )}
          </div>
        </div>
      </div>
    </>
  );

  const base =
    "paper relative block overflow-hidden transition-[transform,box-shadow] duration-300 ease-[var(--ease-out-expo)]";

  if (locked) {
    return (
      <div
        className={`${base} opacity-80`}
        aria-disabled="true"
        aria-label={`Bab ${chapter.number}, segera hadir`}
      >
        {body}
      </div>
    );
  }
  return (
    <Link
      href={`/bab/${chapter.slug}`}
      prefetch={false}
      className={`${base} hover:-translate-y-1 hover:shadow-[var(--shadow-paper-lift)] active:translate-y-0`}
    >
      {body}
    </Link>
  );
}
