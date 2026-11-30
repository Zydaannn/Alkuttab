import Link from "next/link";

interface LogoProps {
  size?: "sm" | "md" | "lg";
  href?: string;
  className?: string;
}

const SIZES = {
  sm: "text-3xl",
  md: "text-4xl sm:text-5xl",
  lg: "text-6xl sm:text-7xl",
};

/** Logo kaligrafi الكُتَّاب (harakat jelas). Hanya teks Arab, tanpa Latin. */
export default function Logo({ size = "md", href = "/", className = "" }: LogoProps) {
  return (
    <Link
      href={href}
      aria-label="Alkuttab — beranda"
      className={`inline-flex items-center text-lapis ${className}`}
    >
      <span
        lang="ar"
        dir="rtl"
        className={`font-calligraphy font-bold leading-none ${SIZES[size]}`}
        style={{ textShadow: "0 1px 0 rgb(255 255 255 / 0.7)" }}
      >
        الكُتَّاب
      </span>
    </Link>
  );
}
