import type { Metadata, Viewport } from "next";
import { Amiri, Noto_Naskh_Arabic, Plus_Jakarta_Sans } from "next/font/google";
import "./globals.css";

const amiri = Amiri({
  subsets: ["arabic", "latin"],
  weight: ["400", "700"],
  variable: "--nf-amiri",
  display: "swap",
});

const naskh = Noto_Naskh_Arabic({
  subsets: ["arabic"],
  weight: ["400", "500", "600", "700"],
  variable: "--nf-naskh",
  display: "swap",
});

const jakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--nf-jakarta",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Alkuttab — Belajar Menulis Arab",
  description:
    "Media belajar Maharah Kitabah untuk siswa kelas 8: materi, papan khat, kuis, dan permainan kelas.",
};

export const viewport: Viewport = {
  themeColor: "#FAF5EB",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html
      lang="id"
      className={`${amiri.variable} ${naskh.variable} ${jakarta.variable}`}
    >
      <body>{children}</body>
    </html>
  );
}
