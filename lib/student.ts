export interface StudentProfile {
  studentId: string;
  name: string;
  energy: number;
  createdAt: string;
  completedQuizKeys?: string[];
}

const STUDENT_STORAGE_KEY = "alkuttab_student_profile";
const GUIDE_SEEN_KEY = "alkuttab_guide_seen";
const TEACHER_AUTH_KEY = "alkuttab_teacher_auth";
export const STUDENT_UPDATED_EVENT = "alkuttab:student-updated";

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
      energy: typeof parsed.energy === "number" ? parsed.energy : 50,
      completedQuizKeys: Array.isArray(parsed.completedQuizKeys)
        ? parsed.completedQuizKeys
        : [],
    };
  } catch {
    return null;
  }
}

export function saveStudentProfile(name: string): StudentProfile {
  const existing = getStudentProfile();
  const profile: StudentProfile = {
    studentId: existing?.studentId ?? generateStudentId(),
    name: name.trim(),
    energy: existing?.energy ?? 50,
    createdAt: existing?.createdAt ?? new Date().toISOString(),
    completedQuizKeys: existing?.completedQuizKeys ?? [],
  };
  if (typeof window !== "undefined") {
    window.localStorage.setItem(STUDENT_STORAGE_KEY, JSON.stringify(profile));
    notifyStudentUpdated();
  }
  return profile;
}

/**
 * Menambahkan Energi siswa dari kuis ke localStorage.
 * Jika `quizKey` diberikan dan sudah pernah diselesaikan, tidak menambah ulang
 * agar Energi tetap adil, namun tetap mengembalikan profil terbaru.
 */
export function rewardQuizEnergy(
  amount: number,
  quizKey: string
): { profile: StudentProfile | null; rewarded: boolean } {
  const existing = getStudentProfile();
  if (!existing) return { profile: null, rewarded: false };

  const completed = existing.completedQuizKeys ?? [];
  if (completed.includes(quizKey)) {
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
  }

  return { profile: updated, rewarded: true };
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
