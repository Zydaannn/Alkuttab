export interface StudentProfile {
  studentId: string;
  name: string;
  energy: number;
  createdAt: string;
}

const STUDENT_STORAGE_KEY = "alkuttab_student_profile";
const GUIDE_SEEN_KEY = "alkuttab_guide_seen";
const TEACHER_AUTH_KEY = "alkuttab_teacher_auth";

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
    return parsed;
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
  };
  if (typeof window !== "undefined") {
    window.localStorage.setItem(STUDENT_STORAGE_KEY, JSON.stringify(profile));
  }
  return profile;
}

export function clearStudentProfile(): void {
  if (typeof window !== "undefined") {
    window.localStorage.removeItem(STUDENT_STORAGE_KEY);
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
