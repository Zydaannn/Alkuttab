"use client";

import { School } from "lucide-react";
import { isDefaultClassCode } from "@/lib/classes";
import { useStudent } from "@/lib/useStudent";

interface ClassBadgeProps {
  code: string;
  name?: string;
  /** `inline` untuk header/profil; `quiet` lebih tipis untuk strip konten. */
  className?: string;
}

/** Lencana kelas aktif (biru lapis + emas). Tidak dipakai untuk kelas bawaan. */
export default function ClassBadge({ code, name, className = "" }: ClassBadgeProps) {
  const label = name?.trim() || code;
  return (
    <span
      className={`inline-flex min-h-8 min-w-0 max-w-full items-center gap-2 rounded-full border border-brass/70 bg-lapis py-1 pl-2.5 pr-3 text-xs font-semibold text-parchment shadow-xs ${className}`}
      title={`Kelas aktif: ${label} (${code})`}
    >
      <School className="h-3.5 w-3.5 shrink-0 text-brass" strokeWidth={2} aria-hidden />
      <span className="min-w-0 truncate">{label}</span>
      <span className="shrink-0 rounded-md bg-lapis-deep px-1.5 py-0.5 font-mono text-[0.65rem] font-bold tracking-wider text-brass">
        {code}
      </span>
    </span>
  );
}

/**
 * Strip tipis di atas konten halaman siswa. Tidak merender apa pun untuk kelas
 * bawaan `DEFAULT`, sehingga tampilan lama tetap persis sama.
 */
export function StudentClassStrip() {
  const { student } = useStudent();
  if (!student || isDefaultClassCode(student.classCode)) return null;
  const code = student.classCode ?? "";
  return (
    <div className="mb-4 flex min-w-0 items-center gap-2">
      <span className="shrink-0 text-xs font-semibold text-ink-soft">Kelas aktif</span>
      <ClassBadge code={code} name={student.className} />
    </div>
  );
}
