"use client";

import { useEffect, useState } from "react";
import { syncStudentToFirebase } from "./realtime";
import {
  getStudentProfile,
  STUDENT_UPDATED_EVENT,
  type StudentProfile,
} from "./student";

let lastPresenceSyncAt = 0;
const PRESENCE_SYNC_INTERVAL_MS = 45_000;

/**
 * Profil siswa dari localStorage (null saat belum ada; `loaded` setelah mount).
 * Otomatis tersinkronisasi saat Energi atau profil berubah, serta mengirim
 * kehadiran siswa ke Firebase secara berkala agar Pantauan Live tetap aktual.
 */
export function useStudent() {
  const [student, setStudent] = useState<StudentProfile | null>(null);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    const sync = () => {
      const profile = getStudentProfile();
      setStudent(profile);
      setLoaded(true);

      if (profile && Date.now() - lastPresenceSyncAt > PRESENCE_SYNC_INTERVAL_MS) {
        lastPresenceSyncAt = Date.now();
        void syncStudentToFirebase(profile);
      }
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
