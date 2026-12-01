import { syncStudentToFirebase } from "./realtime";

export interface StudentProfile {
  studentId: string;
  name: string;
  energy: number;
  createdAt: string;
  completedQuizKeys?: string[];
}

export interface CanvasSubmission {
  id: string;
  studentId?: string;
  studentName: string;
  wordTarget?: string;
  imageDataUrl: string;
  note: string;
  createdAt: string;
  grade?: string;
  feedback?: string;
  gradedAt?: string;
}

const STUDENT_STORAGE_KEY = "alkuttab_student_profile";
const CANVAS_SUBMISSIONS_KEY = "alkuttab_canvas_submissions";
const GUIDE_SEEN_KEY = "alkuttab_guide_seen";
const TEACHER_AUTH_KEY = "alkuttab_teacher_auth";
export const STUDENT_UPDATED_EVENT = "alkuttab:student-updated";
export const INITIAL_STUDENT_ENERGY = 50;
export const CANVAS_PRACTICE_ENERGY_REWARD = 15;

function notifyStudentUpdated(): void {
  if (typeof window !== "undefined") {
    window.dispatchEvent(new Event(STUDENT_UPDATED_EVENT));
  }
}

export function generateStudentId(): string {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return `stu_${crypto.randomUUID().slice(0, 12)}`;
  }
  return `stu_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 8)}`;
}

export function getStudentProfile(): StudentProfile | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem(STUDENT_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as StudentProfile;
    if (!parsed?.studentId || !parsed?.name) return null;
    return {
      ...parsed,
      energy:
        typeof parsed.energy === "number" ? parsed.energy : INITIAL_STUDENT_ENERGY,
      completedQuizKeys: Array.isArray(parsed.completedQuizKeys)
        ? parsed.completedQuizKeys
        : [],
    };
  } catch {
    return null;
  }
}

export function saveStudentProfile(
  name: string,
  options?: { asNewStudent?: boolean }
): StudentProfile {
  const existing = options?.asNewStudent ? null : getStudentProfile();
  const profile: StudentProfile = {
    studentId: existing?.studentId ?? generateStudentId(),
    name: name.trim(),
    energy: existing?.energy ?? INITIAL_STUDENT_ENERGY,
    createdAt: existing?.createdAt ?? new Date().toISOString(),
    completedQuizKeys: existing?.completedQuizKeys ?? [],
  };
  if (typeof window !== "undefined") {
    window.localStorage.setItem(STUDENT_STORAGE_KEY, JSON.stringify(profile));
    if (options?.asNewStudent) {
      window.sessionStorage.removeItem("alkuttab_student_room_code");
    }
    notifyStudentUpdated();
    void syncStudentToFirebase(profile);
  }
  return profile;
}

/**
 * Hadiah Energi dari Kuis — strictly SATU KALI per soal (`quizKey`).
 * Tidak dapat dipakai untuk isi ulang Energi berulang-ulang.
 */
export function rewardQuizEnergy(
  amount: number,
  quizKey: string
): { profile: StudentProfile | null; rewarded: boolean } {
  const existing = getStudentProfile();
  if (!existing) return { profile: null, rewarded: false };

  const completed = existing.completedQuizKeys ?? [];
  if (completed.includes(quizKey)) {
    void syncStudentToFirebase(existing);
    return { profile: existing, rewarded: false };
  }

  const updated: StudentProfile = {
    ...existing,
    energy: existing.energy + amount,
    completedQuizKeys: [...completed, quizKey],
  };

  if (typeof window !== "undefined") {
    window.localStorage.setItem(STUDENT_STORAGE_KEY, JSON.stringify(updated));
    notifyStudentUpdated();
    void syncStudentToFirebase(updated);
  }

  return { profile: updated, rewarded: true };
}

/**
 * Hadiah Energi dari latihan menulis di Papan Khat (+15 Energi secara bawaan).
 * Dipakai untuk mengisi ulang Energi siswa sekaligus saat mengirim tulisan ke Ruang Guru.
 */
export function rewardCanvasPractice(
  amount: number = CANVAS_PRACTICE_ENERGY_REWARD
): StudentProfile | null {
  const existing = getStudentProfile();
  if (!existing) return null;

  const updated: StudentProfile = {
    ...existing,
    energy: existing.energy + amount,
  };

  if (typeof window !== "undefined") {
    window.localStorage.setItem(STUDENT_STORAGE_KEY, JSON.stringify(updated));
    notifyStudentUpdated();
    void syncStudentToFirebase(updated);
  }

  return updated;
}

/** Mengambil daftar kiriman tulisan Papan Khat dari localStorage (sebelum Firebase Tahap 5). */
export function getCanvasSubmissions(): CanvasSubmission[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(CANVAS_SUBMISSIONS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as CanvasSubmission[];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export const GAME_ROUND_ENERGY_COST = 5;

/** Mengurangi Energi (mis. bermain 1 ronde Jisr Al-Kalam). Gagal bila Energi kurang. */
export function spendEnergy(amount: number): {
  ok: boolean;
  profile: StudentProfile | null;
} {
  const existing = getStudentProfile();
  if (!existing) return { ok: false, profile: null };
  if (existing.energy < amount) return { ok: false, profile: existing };

  const updated: StudentProfile = { ...existing, energy: existing.energy - amount };
  if (typeof window !== "undefined") {
    window.localStorage.setItem(STUDENT_STORAGE_KEY, JSON.stringify(updated));
    notifyStudentUpdated();
    void syncStudentToFirebase(updated);
  }
  return { ok: true, profile: updated };
}

/** Mengembalikan Energi bila ronde Duel Kelas diakhiri/direset guru sebelum siswa menyelesaikan bentang. */
export function refundEnergy(amount: number): StudentProfile | null {
  if (amount <= 0) return getStudentProfile();
  const existing = getStudentProfile();
  if (!existing) return null;

  const updated: StudentProfile = { ...existing, energy: existing.energy + amount };
  if (typeof window !== "undefined") {
    window.localStorage.setItem(STUDENT_STORAGE_KEY, JSON.stringify(updated));
    notifyStudentUpdated();
    void syncStudentToFirebase(updated);
  }
  return updated;
}

/** Menghapus seluruh kiriman Papan Khat lokal di perangkat (dipakai saat guru membersihkan data uji coba). */
export function clearLocalCanvasSubmissions(): void {
  if (typeof window !== "undefined") {
    window.localStorage.removeItem(CANVAS_SUBMISSIONS_KEY);
  }
}

/**
 * Menyimpan kiriman tulisan Papan Khat ke localStorage sekaligus memberi +15 Energi.
 * Energi hanya diberikan bila kiriman benar-benar tersimpan.
 */
export function saveCanvasSubmission(input: {
  imageDataUrl: string;
  note: string;
  studentName?: string;
  wordTarget?: string;
  skipReward?: boolean;
}): { submission: CanvasSubmission; profile: StudentProfile | null; stored: boolean } {
  const currentProfile = getStudentProfile();
  const id =
    typeof crypto !== "undefined" && typeof crypto.randomUUID === "function"
      ? `sub_${crypto.randomUUID().slice(0, 12)}`
      : `sub_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 8)}`;

  const submission: CanvasSubmission = {
    id,
    studentId: currentProfile?.studentId ?? "local",
    studentName: (input.studentName ?? currentProfile?.name ?? "Siswa").trim(),
    wordTarget: input.wordTarget?.trim() || "Tulis Bebas",
    imageDataUrl: input.imageDataUrl,
    note: input.note.trim(),
    createdAt: new Date().toISOString(),
    grade: "",
    feedback: "",
  };

  let stored = false;
  if (typeof window !== "undefined") {
    const existing = getCanvasSubmissions();
    try {
      window.localStorage.setItem(
        CANVAS_SUBMISSIONS_KEY,
        JSON.stringify([submission, ...existing])
      );
      stored = true;
    } catch {
      // Kuota penuh: simpan hanya 8 kiriman terbaru lalu coba lagi.
      try {
        window.localStorage.setItem(
          CANVAS_SUBMISSIONS_KEY,
          JSON.stringify([submission, ...existing.slice(0, 7)])
        );
        stored = true;
      } catch {
        stored = false;
      }
    }
  }

  const profile =
    stored && !input.skipReward ? rewardCanvasPractice() : getStudentProfile();
  return { submission, profile, stored };
}

/** Memberikan catatan/nilai guru pada kiriman tulisan Papan Khat di localStorage. */
export function gradeCanvasSubmission(
  submissionId: string,
  grade: string,
  feedback = ""
): CanvasSubmission[] {
  const list = getCanvasSubmissions();
  const gradedAt = new Date().toISOString();
  const next = list.map((item) =>
    item.id === submissionId
      ? {
          ...item,
          grade: grade.trim(),
          feedback: feedback.trim(),
          gradedAt,
        }
      : item
  );
  if (typeof window !== "undefined") {
    window.localStorage.setItem(CANVAS_SUBMISSIONS_KEY, JSON.stringify(next));
  }
  return next;
}

export function clearStudentProfile(): void {
  if (typeof window !== "undefined") {
    window.localStorage.removeItem(STUDENT_STORAGE_KEY);
    notifyStudentUpdated();
  }
}

export function hasSeenGuide(): boolean {
  if (typeof window === "undefined") return true;
  return window.localStorage.getItem(GUIDE_SEEN_KEY) === "true";
}

export function markGuideSeen(): void {
  if (typeof window !== "undefined") {
    window.localStorage.setItem(GUIDE_SEEN_KEY, "true");
  }
}

export function isTeacherAuthenticated(): boolean {
  if (typeof window === "undefined") return false;
  return window.sessionStorage.getItem(TEACHER_AUTH_KEY) === "true";
}

export function setTeacherAuthenticated(value: boolean): void {
  if (typeof window === "undefined") return;
  if (value) {
    window.sessionStorage.setItem(TEACHER_AUTH_KEY, "true");
  } else {
    window.sessionStorage.removeItem(TEACHER_AUTH_KEY);
  }
}
