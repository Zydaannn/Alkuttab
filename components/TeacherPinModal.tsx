"use client";

import { FormEvent, useState } from "react";
import { useRouter } from "next/navigation";
import { KeyRound, Loader2, ShieldCheck, X } from "lucide-react";
import { setTeacherAuthenticated } from "@/lib/student";

interface TeacherPinModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export function TeacherPinModal({ isOpen, onClose }: TeacherPinModalProps) {
  const router = useRouter();
  const [pin, setPin] = useState("");
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  if (!isOpen) return null;

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError("");
    setIsLoading(true);

    try {
      const response = await fetch("/api/verify-pin", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ pin }),
      });

      const data = (await response.json()) as { ok?: boolean; message?: string };

      if (!response.ok || !data.ok) {
        setError(data.message || "PIN Guru salah.");
        setIsLoading(false);
        return;
      }

      setTeacherAuthenticated(true);
      setPin("");
      onClose();
      router.push("/guru");
    } catch {
      setError("Gagal memverifikasi PIN. Periksa koneksi Anda.");
      setIsLoading(false);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="teacher-pin-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#0F5C52]/50 p-4 backdrop-blur-xs"
    >
      <div className="w-full max-w-sm overflow-hidden rounded-3xl border border-[#E8E2D5] bg-white shadow-2xl">
        <div className="flex items-center justify-between border-b border-[#E8E2D5] bg-[#FAF6F0] px-6 py-4">
          <div className="flex items-center gap-2.5 text-[#0F5C52]">
            <ShieldCheck className="h-5 w-5 text-[#159A8C]" />
            <h2 id="teacher-pin-title" className="text-base font-bold">
              Masuk Ruang Guru
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup modal PIN Guru"
            className="flex h-11 w-11 items-center justify-center rounded-full text-[#1F2937]/70 transition hover:bg-[#E8E2D5]/50"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4 p-6">
          <p className="text-sm text-[#1F2937]/75">
            Masukkan PIN khusus guru untuk membuka dashboard pantauan kelas dan
            kontrol game <strong>Jisr Al-Kalam</strong>.
          </p>

          <div>
            <label
              htmlFor="teacher-pin-input"
              className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-[#0F5C52]"
            >
              PIN Guru
            </label>
            <div className="relative">
              <KeyRound className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#159A8C]" />
              <input
                id="teacher-pin-input"
                type="password"
                inputMode="numeric"
                autoComplete="off"
                placeholder="Masukkan PIN..."
                value={pin}
                onChange={(e) => setPin(e.target.value)}
                required
                className="min-h-12 w-full rounded-2xl border border-[#E8E2D5] bg-[#FAF6F0] pl-10 pr-4 text-base font-semibold tracking-widest text-[#1F2937] outline-none transition focus:border-[#159A8C] focus:bg-white focus:ring-2 focus:ring-[#159A8C]/20"
              />
            </div>
          </div>

          {error && (
            <p className="rounded-xl bg-[#F46A5B]/10 px-3.5 py-2 text-xs font-semibold text-[#B91C1C]">
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={isLoading || !pin.trim()}
            className="flex min-h-12 w-full items-center justify-center gap-2 rounded-2xl bg-[#0F5C52] px-5 py-3 text-sm font-bold text-white shadow-sm transition hover:bg-[#159A8C] disabled:cursor-not-allowed disabled:opacity-60"
          >
            {isLoading ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                Memverifikasi...
              </>
            ) : (
              "Buka Ruang Guru"
            )}
          </button>
        </form>
      </div>
    </div>
  );
}
