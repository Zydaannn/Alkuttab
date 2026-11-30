"use client";

import { useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { KeyRound, X } from "lucide-react";
import { setTeacherAuthenticated } from "@/lib/student";

export default function TeacherLogin() {
  const router = useRouter();
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [pin, setPin] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const open = () => {
    setPin("");
    setError("");
    dialogRef.current?.showModal();
  };
  const close = () => dialogRef.current?.close();

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!pin.trim()) {
      setError("Masukkan PIN Guru terlebih dahulu.");
      return;
    }
    setBusy(true);
    setError("");
    try {
      const res = await fetch("/api/verify-pin", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ pin }),
      });
      const data = (await res.json()) as { ok: boolean; message?: string };
      if (data.ok) {
        setTeacherAuthenticated(true);
        close();
        router.push("/guru");
      } else {
        setError(data.message ?? "PIN Guru salah. Silakan coba lagi.");
      }
    } catch {
      setError("Tidak dapat menghubungi server. Periksa koneksi lalu coba lagi.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <>
      <button type="button" className="btn-paper" onClick={open}>
        Masuk Guru
      </button>

      <dialog
        ref={dialogRef}
        className="paper m-auto w-[min(92vw,24rem)] p-0"
        aria-labelledby="teacher-title"
        onClick={(e) => e.target === dialogRef.current && close()}
      >
        <form onSubmit={submit} className="relative p-6 sm:p-7">
          <button
            type="button"
            onClick={close}
            aria-label="Tutup"
            className="absolute right-3 top-3 grid h-11 w-11 place-items-center rounded-full text-ink-soft hover:bg-parchment-deep"
          >
            <X className="h-5 w-5" />
          </button>
          <KeyRound className="mb-3 h-6 w-6 text-brass-deep" strokeWidth={1.6} />
          <h2 id="teacher-title" className="text-xl font-bold text-lapis">
            Masuk sebagai Guru
          </h2>
          <p className="mt-1 text-sm text-ink-soft">Masukkan PIN untuk membuka Ruang Guru.</p>

          <label htmlFor="pin" className="mt-5 block text-sm font-semibold text-lapis">
            PIN Guru
          </label>
          <input
            id="pin"
            type="password"
            inputMode="numeric"
            autoComplete="off"
            value={pin}
            onChange={(e) => setPin(e.target.value)}
            aria-invalid={!!error}
            aria-describedby={error ? "pin-error" : undefined}
            className="mt-1.5 h-12 w-full rounded-lg border border-rule bg-parchment px-4 text-lg tracking-[0.35em] text-ink outline-none focus:border-lapis focus:ring-2 focus:ring-lapis/20"
          />
          {error && (
            <p id="pin-error" role="alert" className="mt-2 text-sm font-medium text-terracotta-deep">
              {error}
            </p>
          )}
          <button
            type="submit"
            disabled={busy}
            className="mt-5 flex h-12 w-full items-center justify-center rounded-lg bg-lapis font-semibold text-parchment transition-colors hover:bg-lapis-deep disabled:opacity-60"
          >
            {busy ? "Memeriksa…" : "Masuk"}
          </button>
        </form>
      </dialog>
    </>
  );
}
