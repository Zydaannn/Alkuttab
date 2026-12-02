"use client";

import { useEffect, useState } from "react";
import { subscribeStudentBonusEnergy, syncStudentToFirebase } from "./realtime";
import {
  applyRemoteBonusEnergy,
  getStudentProfile,
  STUDENT_UPDATED_EVENT,
  type StudentProfile,
} from "./student";

let lastPresenceSyncAt = 0;
const PRESENCE_SYNC_INTERVAL_MS = 45_000;

// Langganan tunggal per studentId agar beberapa komponen yang memakai useStudent()
// tidak memasang listener bonusEnergyTotal ganda di Firebase.
let activeBonusStudentId: string | null = null;
let activeBonusRefCount = 0;
let activeBonusUnsub: (() => void) | null = null;

function retainBonusSubscription(studentId: string): () => void {
  if (activeBonusStudentId !== studentId) {
    activeBonusUnsub?.();
    activeBonusUnsub = null;
    activeBonusStudentId = studentId;
    activeBonusRefCount = 0;
  }

  activeBonusRefCount += 1;
  if (!activeBonusUnsub) {
    activeBonusUnsub = subscribeStudentBonusEnergy(studentId, (remoteTotal) => {
      applyRemoteBonusEnergy(remoteTotal);
    });
  }

  let released = false;
  return () => {
    if (released) return;
    released = true;
    if (activeBonusStudentId !== studentId) return;
    activeBonusRefCount = Math.max(0, activeBonusRefCount - 1);
    if (activeBonusRefCount === 0) {
      activeBonusUnsub?.();
      activeBonusUnsub = null;
      activeBonusStudentId = null;
    }
  };
}

/**
 * Profil siswa dari localStorage (null saat belum ada; `loaded` setelah mount).
 * Otomatis tersinkronisasi saat Energi atau profil berubah, mengirim kehadiran
 * siswa ke Firebase secara berkala, serta memantau bonus Energi dari guru secara realtime.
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

  const studentId = student?.studentId;
  useEffect(() => {
    if (!studentId) return;
    return retainBonusSubscription(studentId);
  }, [studentId]);

  return { student, loaded };
}
