"use client";

import { useEffect, useState } from "react";
import { getStudentProfile, type StudentProfile } from "./student";

/** Profil siswa dari localStorage (null saat belum ada; `loaded` setelah mount). */
export function useStudent() {
  const [student, setStudent] = useState<StudentProfile | null>(null);
  const [loaded, setLoaded] = useState(false);
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setStudent(getStudentProfile());
    setLoaded(true);
  }, []);
  return { student, loaded };
}
