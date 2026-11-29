import type { Metadata, Viewport } from "next";
import { Noto_Naskh_Arabic, Plus_Jakarta_Sans } from "next/font/google";
import "./globals.css";

const plusJakartaSans = Plus_Jakarta_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
  variable: "--font-plus-jakarta-sans",
  display: "swap",
});

const notoNaskhArabic = Noto_Naskh_Arabic({
  subsets: ["arabic"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-noto-naskh-arabic",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Alkuttab (الكُتَّاب) — Media Pembelajaran Maharah Kitabah",
  description:
    "Platform pembelajaran Maharah Kitabah interaktif berbasis game untuk siswa Kelas 8.",
};

export const viewport: Viewport = {
  themeColor: "#159A8C",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="id"
      className={`${plusJakartaSans.variable} ${notoNaskhArabic.variable}`}
    >
      <body className="min-h-screen bg-[#FAF6F0] text-[#1F2937] antialiased">
        {children}
      </body>
    </html>
  );
}
