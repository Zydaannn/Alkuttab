"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { saveStudentProfile } from "@/lib/student";
import { useStudent } from "@/lib/useStudent";

export default function StudentEntry() {
  const router = useRouter();
  const { student, loaded } = useStudent();
  const [name, setName] = useState("");
  const [touched, setTouched] = useState(false);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    if (student) setName(student.name);
  }, [student]);

  const invalid = touched && name.trim().length < 2;

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    setTouched(true);
    if (name.trim().length < 2) return;
    saveStudentProfile(name);
    router.push("/belajar");
  };

  return (
    <form onSubmit={submit} className="mx-auto flex w-full max-w-md flex-col items-center" noValidate>
      <label htmlFor="student-name" className="text-lg font-semibold text-lapis">
        Siapa namamu?
      </label>
      <p className="mt-1 text-sm text-ink-soft">Cukup nama panggilan. Tanpa email, tanpa kata sandi.</p>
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
        className="mt-4 h-14 w-full rounded-xl border border-rule bg-ivory px-5 text-center text-lg text-ink shadow-[0_1px_0_rgb(255_255_255)_inset,0_1px_2px_rgb(30_27_24/0.06)] outline-none transition-colors focus:border-lapis focus:ring-2 focus:ring-lapis/20"
      />
      {invalid && (
        <p id="name-error" role="alert" className="mt-2 text-sm font-medium text-terracotta-deep">
          Tuliskan namamu dulu, minimal 2 huruf.
        </p>
      )}
      <button type="submit" className="btn-terracotta mt-7 w-full sm:w-auto sm:min-w-64" disabled={!loaded}>
        Mulai Belajar
      </button>
    </form>
  );
}
