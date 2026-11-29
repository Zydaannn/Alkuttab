import { BookOpen } from "lucide-react";

interface AlkuttabLogoProps {
  compact?: boolean;
  inverted?: boolean;
}

export function AlkuttabLogo({
  compact = false,
  inverted = false,
}: AlkuttabLogoProps) {
  return (
    <div className="inline-flex items-center gap-3 select-none">
      <div
        className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl shadow-sm ${
          inverted
            ? "bg-white/15 text-white ring-1 ring-white/25"
            : "bg-gradient-to-br from-[#159A8C] to-[#0F5C52] text-white"
        }`}
      >
        <BookOpen className="h-5 w-5" aria-hidden="true" />
      </div>
      <div className="flex flex-col leading-none">
        <span
          dir="rtl"
          lang="ar"
          className={`font-arabic text-2xl font-bold leading-loose -my-2 ${
            inverted ? "text-white" : "text-[#0F5C52]"
          }`}
        >
          الكُتَّاب
        </span>
        {!compact && (
          <span
            className={`text-xs font-bold tracking-[0.14em] uppercase mt-1 ${
              inverted ? "text-white/85" : "text-[#159A8C]"
            }`}
          >
            Alkuttab
          </span>
        )}
      </div>
    </div>
  );
}
