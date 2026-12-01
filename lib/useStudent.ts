"use client";

import { useEffect, useState } from "react";
import {
  getStudentProfile,
  STUDENT_UPDATED_EVENT,
  type StudentProfile,
} from "./student";

/**
 * Profil siswa dari localStorage (null saat belum ada; `loaded` setelah mount).
 * Otomatis tersinkronisasi saat Energi atau profil berubah.
 */
export function useStudent() {
  const [student, setStudent] = useState<StudentProfile | null>(null);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    const sync = () => {
      setStudent(getStudentProfile());
      setLoaded(true);
    };

    sync();
    window.addEventListener(STUDENT_UPDATED_EVENT, sync);
    window.addEventListener("storage", sync);
    return () => {
      window.removeEventListener(STUDENT_UPDATED_EVENT, sync);
      window.removeEventListener("storage", sync);
    };
  }, []);

  return { student, loaded };
}
