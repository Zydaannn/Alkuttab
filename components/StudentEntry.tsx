"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowRight, UserPen } from "lucide-react";
import AlkuttabLogo from "@/components/AlkuttabLogo";
import TeacherLogin from "@/components/TeacherLogin";
import { saveStudentProfile } from "@/lib/student";
import { useStudent } from "@/lib/useStudent";

export default function StudentEntry() {
  const router = useRouter();
  const { student, loaded } = useStudent();
  const [name, setName] = useState("");
  const [editing, setEditing] = useState(false);
  const [touched, setTouched] = useState(false);
  const [entering, setEntering] = useState(false);
  const timerRef = useRef<number | null>(null);

  useEffect(() => {
    if (student) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setName(student.name);
    }
  }, [student]);

  useEffect(() => {
    return () => {
      if (timerRef.current) window.clearTimeout(timerRef.current);
    };
  }, []);

  const showQuickContinue = loaded && !!student && !editing;
  const invalid = touched && name.trim().length < 2;

  const beginTransition = () => {
    if (entering) return;
    setEntering(true);
    timerRef.current = window.setTimeout(() => {
      router.push("/belajar");
    }, 800);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (showQuickContinue) {
      beginTransition();
      return;
    }
    setTouched(true);
    if (name.trim().length < 2) return;
    saveStudentProfile(name);
    beginTransition();
  };

  return (
    <>
      <div className="mx-auto w-full max-w-md">
        {showQuickContinue ? (
          <div className="flex flex-col items-center text-center">
            <p className="text-sm font-medium text-ink-soft">Selamat datang kembali</p>
            <p className="mt-1 text-2xl font-bold text-lapis">{student.name}</p>

            <button
              type="button"
              onClick={beginTransition}
              disabled={entering}
              className="btn-terracotta mt-6 w-full sm:w-auto sm:min-w-64"
            >
              Lanjut Belajar
              <ArrowRight className="h-4 w-4" strokeWidth={2.2} />
            </button>

            <button
              type="button"
              onClick={() => {
                setEditing(true);
                setTouched(false);
              }}
              className="mt-4 inline-flex min-h-11 items-center gap-1.5 px-3 text-sm font-semibold text-ink-soft transition-colors hover:text-lapis"
            >
              <UserPen className="h-4 w-4" strokeWidth={1.8} />
              Ganti nama siswa
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="flex flex-col items-center" noValidate>
            <label htmlFor="student-name" className="text-lg font-semibold text-lapis">
              Siapa namamu?
            </label>
            <p className="mt-1 text-center text-sm text-ink-soft">
              Cukup nama panggilan. Tanpa email, tanpa kata sandi.
            </p>
            <input
              id="student-name"
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              onBlur={() => setTouched(true)}
              autoComplete="given-name"
              maxLength={30}
              placeholder="Nama panggilan"
              aria-invalid={invalid}
              aria-describedby={invalid ? "name-error" : undefined}
              className="mt-4 h-14 w-full rounded-xl border border-rule bg-parchment/60 px-5 text-center text-lg text-ink shadow-[0_1px_0_rgb(255_255_255)_inset,0_1px_2px_rgb(30_27_24/0.06)] outline-none transition-colors focus:border-lapis focus:bg-ivory focus:ring-2 focus:ring-lapis/20"
            />
            {invalid && (
              <p id="name-error" role="alert" className="mt-2 text-sm font-medium text-terracotta-deep">
                Tuliskan namamu dulu, minimal 2 huruf.
              </p>
            )}
            <button
              type="submit"
              className="btn-terracotta mt-7 w-full sm:w-auto sm:min-w-64"
              disabled={!loaded || entering}
            >
              Mulai Belajar
            </button>
            {editing && student && (
              <button
                type="button"
                onClick={() => {
                  setName(student.name);
                  setEditing(false);
                }}
                className="mt-3 min-h-11 px-3 text-sm font-semibold text-ink-soft hover:text-lapis"
              >
                Batal
              </button>
            )}
          </form>
        )}

        {/* Gerbang Guru rapi di bagian bawah kartu masuk */}
        <div className="mt-8 border-t border-rule/80 pt-6 text-center">
          <p className="mb-3 text-xs font-medium text-ink-soft">Untuk pengajar di kelas</p>
          <TeacherLogin />
        </div>
      </div>

      {/* Layar transisi halus (~0.8 detik) menuju /belajar */}
      {entering && (
        <div
          role="status"
          aria-live="polite"
          className="animate-overlay-in fixed inset-0 z-50 flex flex-col items-center justify-center bg-parchment px-6"
        >
          <div
            aria-hidden
            className="ornament-lattice pointer-events-none absolute inset-0"
            style={{
              maskImage: "radial-gradient(ellipse 65% 55% at 50% 50%, #000 10%, transparent 85%)",
              WebkitMaskImage:
                "radial-gradient(ellipse 65% 55% at 50% 50%, #000 10%, transparent 85%)",
            }}
          />
          <div className="relative flex flex-col items-center">
            <AlkuttabLogo size="lg" href={null} />
            <div className="mt-6 h-[2px] w-36 overflow-hidden rounded-full bg-rule">
              <div className="animate-brass-sweep h-full w-full bg-brass" />
            </div>
            <p className="mt-4 text-sm font-medium text-ink-soft">Membuka ruang belajar…</p>
          </div>
        </div>
      )}
    </>
  );
}
