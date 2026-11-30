import Link from "next/link";

export interface AlkuttabLogoProps {
  size?: "sm" | "md" | "lg" | "hero";
  /** Isi `null` untuk merender tanpa tautan (misal di pembuka layar & layar transisi). */
  href?: string | null;
  className?: string;
}

const SIZES: Record<NonNullable<AlkuttabLogoProps["size"]>, string> = {
  sm: "text-3xl",
  md: "text-4xl sm:text-5xl",
  lg: "text-5xl sm:text-6xl",
  hero: "text-[clamp(3.75rem,13vw,6.25rem)]",
};

/**
 * Logo kaligrafi الكُتَّاب (harakat jelas).
 * Struktur disiapkan agar mudah diganti/ditambah gambar logo + teks menyusul.
 */
export default function AlkuttabLogo({
  size = "md",
  href = "/",
  className = "",
}: AlkuttabLogoProps) {
  const content = (
    <span className="inline-flex items-center gap-3 select-none">
      {/* Slot gambar logo (opsional — tinggal aktifkan jika aset gambar logo sudah tersedia) */}
      <span
        lang="ar"
        dir="rtl"
        className={`font-calligraphy font-bold leading-none text-lapis ${SIZES[size]}`}
        style={{ textShadow: "0 1px 0 rgb(255 255 255 / 0.72)" }}
      >
        الكُتَّاب
      </span>
    </span>
  );

  if (href === null) {
    return (
      <div aria-label="Alkuttab" className={`inline-flex items-center ${className}`}>
        {content}
      </div>
    );
  }

  return (
    <Link
      href={href}
      aria-label="Alkuttab"
      className={`inline-flex items-center transition-opacity hover:opacity-85 ${className}`}
    >
      {content}
    </Link>
  );
}
