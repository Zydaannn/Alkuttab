"use client";

import { useEffect, useRef } from "react";
import { BookOpen, PenLine, X, Zap } from "lucide-react";
import { useAssetsStatus } from "@/lib/useAssetsStatus";

const STEPS = [
  {
    icon: BookOpen,
    title: "Pilih bab",
    text: "Buka bab yang aktif, lalu pelajari kosakata dan pola kalimatnya.",
  },
  {
    icon: PenLine,
    title: "Latih tulisanmu",
    text: "Tebalkan huruf di Papan Khat, lalu jawab kuis menulis.",
  },
  {
    icon: Zap,
    title: "Panen Energi",
    text: "Setiap jawaban benar memberi Energi untuk bermain bersama timmu.",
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
