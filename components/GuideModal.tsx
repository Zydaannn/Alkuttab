"use client";

import { useEffect, useRef } from "react";
import { BookOpen, Gamepad2, PenLine, X } from "lucide-react";
import { useAssetsStatus } from "@/lib/useAssetsStatus";

const STEPS = [
  {
    icon: BookOpen,
    title: "Pelajari Materi di Beranda",
    text: "Buka bab yang aktif untuk membaca Mufrodat (dengan audio) dan Pola Kalimat, atau cari kosakata cepat di Bank Mufrodat.",
  },
  {
    icon: PenLine,
    title: "Latihan Kuis & Isi Energi di Papan Khat",
    text: "Buka menu Latihan untuk mengerjakan Kuis (hadiah Energi 1× per soal) dan berlatih menulis di Papan Khat. Untuk mengisi ulang +15 Energi kapan saja, kirim tulisanmu lewat tombol Kirim ke Guru.",
  },
  {
    icon: Gamepad2,
    title: "Bermain di Menu Game",
    text: "Gunakan Energimu untuk menyusun kalimat di Jisr Al-Kalam — bisa berlatih sendiri (Mode Solo) atau bertanding 4 tim bersama kelas (Mode Duel Kelas).",
  },
];

export default function GuideModal({ open, onClose }: { open: boolean; onClose: () => void }) {
  const ref = useRef<HTMLDialogElement>(null);
  const { guideVideo } = useAssetsStatus();

  useEffect(() => {
    const d = ref.current;
    if (!d) return;
    if (open && !d.open) d.showModal();
    if (!open && d.open) d.close();
  }, [open]);

  return (
    <dialog
      ref={ref}
      onClose={onClose}
      onClick={(e) => e.target === ref.current && onClose()}
      aria-labelledby="guide-title"
      className="paper m-auto w-[min(94vw,32rem)] p-0"
    >
      <div className="relative p-6 sm:p-8">
        <button
          type="button"
          onClick={onClose}
          aria-label="Tutup panduan"
          className="absolute right-3 top-3 grid h-11 w-11 place-items-center rounded-full text-ink-soft hover:bg-parchment-deep"
        >
          <X className="h-5 w-5" />
        </button>
        <h2 id="guide-title" className="pr-10 text-2xl font-bold text-lapis">
          Cara belajar di sini
        </h2>

        {guideVideo && open ? (
          <div className="mt-5">
            <video
              src="/videos/panduan-alkuttab.mp4"
              controls
              playsInline
              autoPlay
              className="aspect-video w-full rounded-lg bg-lapis-deep"
            />
          </div>
        ) : (
          <ol className="mt-5 space-y-4">
            {STEPS.map((s, i) => {
              const Icon = s.icon;
              return (
                <li key={s.title} className="flex items-start gap-4">
                  <span
                    className="grid h-12 w-12 shrink-0 place-items-center rounded-full bg-lapis text-parchment"
                    style={{ boxShadow: "0 0 0 3px #faf5eb, 0 0 0 4px #c9963b" }}
                  >
                    <Icon className="h-5 w-5" strokeWidth={1.8} />
                  </span>
                  <div>
                    <p className="font-bold text-lapis">
                      {i + 1}. {s.title}
                    </p>
                    <p className="mt-0.5 text-sm leading-relaxed text-ink-soft">{s.text}</p>
                  </div>
                </li>
              );
            })}
          </ol>
        )}

        <button type="button" onClick={onClose} className="btn-terracotta mt-7 w-full">
          {guideVideo ? "Lewati" : "Mengerti"}
        </button>
      </div>
    </dialog>
  );
}
