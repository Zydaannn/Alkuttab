"use client";

import { useState } from "react";
import { Check, Copy, DoorOpen, KeyRound, Plus } from "lucide-react";
import {
  DEFAULT_CLASS_CODE,
  isDefaultClassCode,
  isValidClassPin,
  normalizeClassCode,
  type TeacherClassSession,
} from "@/lib/classes";
import { copyTextToClipboard } from "@/lib/clipboard";
import { createClass, verifyClassLogin } from "@/lib/realtime";
import { setTeacherAuthenticated, setTeacherClass } from "@/lib/student";

type GateMode = "masuk" | "buat";

interface Props {
  /** Dipanggil setelah sesi guru siap dan guru memilih membuka dasbor. */
  onSuccess: () => void;
}

const INPUT_CLS =
  "mt-1.5 h-12 w-full rounded-lg border border-rule bg-parchment px-4 text-base text-ink outline-none placeholder:text-ink-soft/70 focus:border-lapis focus:ring-2 focus:ring-lapis/20";

const PIN_CLS = `${INPUT_CLS} text-lg tracking-[0.35em]`;

const LABEL_CLS = "block text-sm font-semibold text-lapis";

export default function TeacherGate({ onSuccess }: Props) {
  const [mode, setMode] = useState<GateMode>("masuk");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  // Masuk kelas
  const [loginCode, setLoginCode] = useState("");
  const [loginPin, setLoginPin] = useState("");

  // Buat kelas
  const [className, setClassName] = useState("");
  const [teacherName, setTeacherName] = useState("");
  const [newPin, setNewPin] = useState("");
  const [newPinAgain, setNewPinAgain] = useState("");
  const [created, setCreated] = useState<TeacherClassSession | null>(null);
  const [copied, setCopied] = useState(false);

  const switchMode = (next: GateMode) => {
    if (busy) return;
    setMode(next);
    setError("");
  };

  const enter = (session: TeacherClassSession) => {
    setTeacherAuthenticated(true);
    setTeacherClass(session);
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (busy) return;
    const code = normalizeClassCode(loginCode);
    const pin = loginPin.trim();

    if (!pin) {
      setError(
        isDefaultClassCode(code)
          ? "Masukkan PIN Guru terlebih dahulu."
          : "Masukkan PIN kelas terlebih dahulu."
      );
      return;
    }

    setBusy(true);
    setError("");
    try {
      if (isDefaultClassCode(code)) {
        // Kelas bawaan: PIN bawaan guru (env TEACHER_PIN, default 2026) — alur lama tidak berubah.
        const res = await fetch("/api/verify-pin", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ pin }),
        });
        const data = (await res.json()) as { ok: boolean; message?: string };
        if (!data.ok) {
          setError(data.message ?? "PIN Guru salah. Silakan coba lagi.");
          return;
        }
        enter({ code: DEFAULT_CLASS_CODE, name: "Kelas Bawaan", teacherName: "" });
        onSuccess();
        return;
      }

      const result = await verifyClassLogin(code, pin);
      if (!result.ok) {
        setError(result.error);
        return;
      }
      enter(result.session);
      onSuccess();
    } catch {
      setError("Tidak dapat menghubungi server. Periksa koneksi lalu coba lagi.");
    } finally {
      setBusy(false);
    }
  };

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (busy) return;

    if (className.trim().length < 3) {
      setError("Isi Nama Kelas dulu (minimal 3 karakter), mis. Kelas 8A - MTsN 1.");
      return;
    }
    if (teacherName.trim().length < 2) {
      setError("Isi Nama Guru dulu (minimal 2 karakter).");
      return;
    }
    if (!isValidClassPin(newPin)) {
      setError("PIN harus berupa 4–6 digit angka.");
      return;
    }
    if (newPin !== newPinAgain) {
      setError("Pengulangan PIN belum sama. Periksa lagi ya.");
      return;
    }

    setBusy(true);
    setError("");
    try {
      const result = await createClass({ name: className, teacherName, pin: newPin });
      if (!result.ok) {
        setError(result.error);
        return;
      }
      enter(result.session);
      setCreated(result.session);
    } finally {
      setBusy(false);
    }
  };

  const handleCopy = async () => {
    if (!created) return;
    const ok = await copyTextToClipboard(created.code);
    setCopied(ok);
    if (ok) window.setTimeout(() => setCopied(false), 2200);
  };

  // ── Layar sukses: Kode Kelas siap dibagikan ──────────────────────────────
  if (created) {
    return (
      <div className="text-center">
        <span
          className="mx-auto grid h-12 w-12 place-items-center rounded-full bg-lapis text-brass"
          style={{ boxShadow: "0 0 0 4px #faf5eb, 0 0 0 5px rgb(201 150 59 / 0.65)" }}
        >
          <Check className="h-6 w-6" strokeWidth={2.4} />
        </span>
        <h2 className="mt-4 text-xl font-bold text-lapis">Kelas Berhasil Dibuat</h2>
        <p className="mt-1 text-sm text-ink-soft">{created.name}</p>

        <p className="mt-5 text-xs font-semibold uppercase tracking-wider text-ink-soft">
          Kode Kelas untuk siswa
        </p>
        <p
          className="mt-1.5 select-all rounded-xl border border-brass/70 bg-parchment px-4 py-3 font-mono text-3xl font-bold tracking-[0.3em] text-lapis"
          aria-label={`Kode kelas ${created.code.split("").join(" ")}`}
        >
          {created.code}
        </p>

        <button type="button" onClick={handleCopy} className="btn-paper mt-3 w-full">
          {copied ? (
            <>
              <Check className="h-4 w-4 text-brass-deep" strokeWidth={2.4} />
              Kode Tersalin
            </>
          ) : (
            <>
              <Copy className="h-4 w-4" strokeWidth={1.9} />
              Salin Kode
            </>
          )}
        </button>

        <p className="mt-4 rounded-lg border border-terracotta/40 bg-terracotta/10 px-3 py-2 text-xs font-medium leading-relaxed text-terracotta-deep">
          Catat PIN kelasmu. PIN tersimpan terenkripsi (hash) dan tidak dapat dipulihkan.
        </p>

        <button type="button" onClick={onSuccess} className="btn-terracotta mt-5 w-full">
          Buka Dasbor Guru
        </button>
      </div>
    );
  }

  return (
    <div>
      <div className="flex items-center gap-2.5 pr-10">
        <KeyRound className="h-6 w-6 shrink-0 text-brass-deep" strokeWidth={1.6} />
        <h2 className="text-xl font-bold text-lapis">Masuk sebagai Guru</h2>
      </div>

      <div
        role="tablist"
        aria-label="Pilihan masuk guru"
        className="mt-4 grid grid-cols-2 gap-1 rounded-xl border border-rule bg-parchment-deep/60 p-1"
      >
        {(
          [
            { id: "masuk", label: "Masuk Kelas", icon: DoorOpen },
            { id: "buat", label: "Buat Kelas Baru", icon: Plus },
          ] as const
        ).map((opt) => {
          const Icon = opt.icon;
          const active = mode === opt.id;
          return (
            <button
              key={opt.id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => switchMode(opt.id)}
              className={`inline-flex min-h-11 items-center justify-center gap-1.5 rounded-lg px-2 text-xs font-semibold transition-colors sm:text-sm ${
                active
                  ? "bg-lapis text-parchment shadow-xs"
                  : "text-ink-soft hover:text-lapis"
              }`}
            >
              <Icon className={`h-4 w-4 ${active ? "text-brass" : ""}`} strokeWidth={2} />
              {opt.label}
            </button>
          );
        })}
      </div>

      {mode === "masuk" ? (
        <form onSubmit={handleLogin} className="mt-5" noValidate>
          <p className="text-sm text-ink-soft">
            Masukkan Kode Kelas dan PIN. Kosongkan Kode Kelas untuk masuk ke kelas bawaan
            dengan PIN Guru bawaan.
          </p>

          <label htmlFor="gate-class-code" className={`${LABEL_CLS} mt-4`}>
            Kode Kelas <span className="font-medium text-ink-soft">(opsional)</span>
          </label>
          <input
            id="gate-class-code"
            type="text"
            value={loginCode}
            onChange={(e) => {
              setLoginCode(normalizeClassCode(e.target.value).slice(0, 7));
              setError("");
            }}
            autoComplete="off"
            autoCapitalize="characters"
            spellCheck={false}
            maxLength={7}
            placeholder="mis. ARAB8A"
            className={`${INPUT_CLS} font-mono font-bold uppercase tracking-[0.25em] placeholder:font-sans placeholder:text-sm placeholder:font-normal placeholder:normal-case placeholder:tracking-normal`}
          />

          <label htmlFor="gate-pin" className={`${LABEL_CLS} mt-4`}>
            {isDefaultClassCode(loginCode) ? "PIN Guru" : "PIN Kelas"}
          </label>
          <input
            id="gate-pin"
            type="password"
            inputMode="numeric"
            autoComplete="off"
            value={loginPin}
            onChange={(e) => {
              setLoginPin(e.target.value);
              setError("");
            }}
            aria-invalid={!!error}
            aria-describedby={error ? "gate-error" : undefined}
            className={PIN_CLS}
          />

          {error && (
            <p id="gate-error" role="alert" className="mt-2 text-sm font-medium text-terracotta-deep">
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
      ) : (
        <form onSubmit={handleCreate} className="mt-5" noValidate>
          <p className="text-sm text-ink-soft">
            Buat ruang kelas sendiri. Kode Kelas 6 karakter dibuat otomatis untuk dibagikan ke
            siswa.
          </p>

          <label htmlFor="gate-new-name" className={`${LABEL_CLS} mt-4`}>
            Nama Kelas
          </label>
          <input
            id="gate-new-name"
            type="text"
            value={className}
            onChange={(e) => {
              setClassName(e.target.value);
              setError("");
            }}
            maxLength={60}
            placeholder="Kelas 8A - MTsN 1"
            className={INPUT_CLS}
          />

          <label htmlFor="gate-new-teacher" className={`${LABEL_CLS} mt-4`}>
            Nama Guru
          </label>
          <input
            id="gate-new-teacher"
            type="text"
            value={teacherName}
            onChange={(e) => {
              setTeacherName(e.target.value);
              setError("");
            }}
            maxLength={60}
            autoComplete="name"
            placeholder="Nama lengkap guru"
            className={INPUT_CLS}
          />

          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="gate-new-pin" className={LABEL_CLS}>
                PIN Kelas <span className="font-medium text-ink-soft">(4–6 digit)</span>
              </label>
              <input
                id="gate-new-pin"
                type="password"
                inputMode="numeric"
                autoComplete="new-password"
                maxLength={6}
                value={newPin}
                onChange={(e) => {
                  setNewPin(e.target.value.replace(/\D/g, "").slice(0, 6));
                  setError("");
                }}
                className={PIN_CLS}
              />
            </div>
            <div>
              <label htmlFor="gate-new-pin2" className={LABEL_CLS}>
                Ulangi PIN
              </label>
              <input
                id="gate-new-pin2"
                type="password"
                inputMode="numeric"
                autoComplete="new-password"
                maxLength={6}
                value={newPinAgain}
                onChange={(e) => {
                  setNewPinAgain(e.target.value.replace(/\D/g, "").slice(0, 6));
                  setError("");
                }}
                aria-invalid={!!error}
                aria-describedby={error ? "gate-error" : undefined}
                className={PIN_CLS}
              />
            </div>
          </div>

          {error && (
            <p id="gate-error" role="alert" className="mt-3 text-sm font-medium text-terracotta-deep">
              {error}
            </p>
          )}

          <button type="submit" disabled={busy} className="btn-terracotta mt-5 w-full">
            {busy ? "Membuat kelas…" : "Buat Kelas & Dapatkan Kode"}
          </button>
        </form>
      )}
    </div>
  );
}
