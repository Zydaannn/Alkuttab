import {
  DEFAULT_CLASS_CODE,
  DEFAULT_TEACHER_CLASS,
  isDefaultClassCode,
  resolveClassCode,
  type TeacherClassSession,
} from "./classes";
import { syncStudentToFirebase } from "./realtime";

export interface StudentProfile {
  studentId: string;
  name: string;
  energy: number;
  createdAt: string;
  completedQuizKeys?: string[];
  syncedBonusEnergyTotal?: number;
  /** Kode kelas aktif (Alkuttab v3). Profil lama tanpa nilai ini = `DEFAULT`. */
  classCode?: string;
  /** Nama kelas yang tersimpan lokal agar lencana tetap tampil saat offline. */
  className?: string;
}

export type KhatSubmissionMode = "contoh" | "bebas";

export interface CanvasSubmission {
  id: string;
  studentId?: string;
  studentName: string;
  classCode?: string;
  mode?: KhatSubmissionMode;
  wordTarget?: string;
  imageDataUrl: string;
  note: string;
  createdAt: string;
  grade?: string;
  feedback?: string;
  gradedAt?: string;
  energyAwarded?: number;
}

const STUDENT_STORAGE_KEY = "alkuttab_student_profile";
const CANVAS_SUBMISSIONS_KEY = "alkuttab_canvas_submissions";
const GUIDE_SEEN_KEY = "alkuttab_guide_seen";
const TEACHER_AUTH_KEY = "alkuttab_teacher_auth";
const TEACHER_CLASS_KEY = "alkuttab_teacher_class";
export const STUDENT_UPDATED_EVENT = "alkuttab:student-updated";
export const ENERGY_BONUS_EVENT = "alkuttab:energy-bonus";
export const INITIAL_STUDENT_ENERGY = 50;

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
      syncedBonusEnergyTotal:
        typeof parsed.syncedBonusEnergyTotal === "number"
          ? parsed.syncedBonusEnergyTotal
          : 0,
      classCode: resolveClassCode(parsed.classCode),
      className:
        typeof parsed.className === "string" && !isDefaultClassCode(parsed.classCode)
          ? parsed.className
          : undefined,
    };
  } catch {
    return null;
  }
}

/** Kode kelas aktif siswa di perangkat ini (`DEFAULT` bila belum memasukkan kode khusus). */
export function getStudentClassCode(): string {
  return getStudentProfile()?.classCode ?? DEFAULT_CLASS_CODE;
}

export function saveStudentProfile(
  name: string,
  options?: { asNewStudent?: boolean; classCode?: string; className?: string }
): StudentProfile {
  const existing = options?.asNewStudent ? null : getStudentProfile();
  // `classCode` diberikan eksplisit (termasuk "" = kembali ke DEFAULT); bila tidak, pertahankan kelas lama.
  const nextClassCode =
    options?.classCode !== undefined
      ? resolveClassCode(options.classCode)
      : resolveClassCode(existing?.classCode);
  const nextClassName = isDefaultClassCode(nextClassCode)
    ? undefined
    : options?.classCode !== undefined
      ? options.className
      : existing?.className;
  const profile: StudentProfile = {
    studentId: existing?.studentId ?? generateStudentId(),
    name: name.trim(),
    energy: existing?.energy ?? INITIAL_STUDENT_ENERGY,
    createdAt: existing?.createdAt ?? new Date().toISOString(),
    completedQuizKeys: existing?.completedQuizKeys ?? [],
    syncedBonusEnergyTotal: existing?.syncedBonusEnergyTotal ?? 0,
    classCode: nextClassCode,
    ...(nextClassName ? { className: nextClassName } : {}),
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
 * Menerapkan selisih bonus Energi kumulatif dari guru (penilaian PR Tulis Bebas atau
 * tombol cadangan Energi guru) ke profil lokal siswa, baik saat naik, turun, maupun
 * saat data Firebase dibersihkan/reset ke 0, tanpa membuat saldo Energi negatif.
 */
export function applyRemoteBonusEnergy(
  remoteBonusTotal: number
): { profile: StudentProfile | null; delta: number } {
  const existing = getStudentProfile();
  if (!existing) return { profile: null, delta: 0 };

  const currentSynced =
    typeof existing.syncedBonusEnergyTotal === "number"
      ? existing.syncedBonusEnergyTotal
      : 0;

  if (typeof remoteBonusTotal !== "number" || !Number.isFinite(remoteBonusTotal)) {
    return { profile: existing, delta: 0 };
  }

  const targetRemote = Math.max(0, remoteBonusTotal);
  if (targetRemote === currentSynced) {
    return { profile: existing, delta: 0 };
  }

  const delta = targetRemote - currentSynced;
  const nextEnergy = Math.max(0, existing.energy + delta);
  const updated: StudentProfile = {
    ...existing,
    energy: nextEnergy,
    syncedBonusEnergyTotal: targetRemote,
  };

  if (typeof window !== "undefined") {
    window.localStorage.setItem(STUDENT_STORAGE_KEY, JSON.stringify(updated));
    notifyStudentUpdated();
    if (delta > 0) {
      window.dispatchEvent(
        new CustomEvent(ENERGY_BONUS_EVENT, { detail: { delta } })
      );
    }
    void syncStudentToFirebase(updated);
  }

  return { profile: updated, delta };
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

export const GAME_ROUND_ENERGY_COST = 50;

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

/**
 * Menghapus kiriman Papan Khat lokal di perangkat (dipakai saat guru membersihkan data uji coba).
 * Bila `classCode` diberikan, hanya kiriman milik kelas tersebut yang dihapus agar kelas lain tetap aman.
 */
export function clearLocalCanvasSubmissions(classCode?: string): void {
  if (typeof window === "undefined") return;
  if (!classCode) {
    window.localStorage.removeItem(CANVAS_SUBMISSIONS_KEY);
    return;
  }
  const target = resolveClassCode(classCode);
  const remaining = getCanvasSubmissions().filter(
    (item) => resolveClassCode(item.classCode) !== target
  );
  if (remaining.length === 0) {
    window.localStorage.removeItem(CANVAS_SUBMISSIONS_KEY);
  } else {
    window.localStorage.setItem(CANVAS_SUBMISSIONS_KEY, JSON.stringify(remaining));
  }
}

/**
 * Menyimpan kiriman tulisan Papan Khat ke localStorage (tanpa hadiah Energi instan;
 * Energi untuk Mode Tulis Bebas cair otomatis setelah dinilai guru).
 */
export function saveCanvasSubmission(input: {
  imageDataUrl: string;
  note: string;
  mode: KhatSubmissionMode;
  studentName?: string;
  wordTarget?: string;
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
    classCode: resolveClassCode(currentProfile?.classCode),
    mode: input.mode,
    wordTarget:
      input.wordTarget?.trim() ||
      (input.mode === "bebas" ? "Tulis Bebas" : "Contoh Kata"),
    imageDataUrl: input.imageDataUrl,
    note: input.note.trim(),
    createdAt: new Date().toISOString(),
    grade: "",
    feedback: "",
    energyAwarded: 0,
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

  return { submission, profile: currentProfile, stored };
}

/** Memberikan catatan/nilai guru pada kiriman tulisan Papan Khat di localStorage. */
export function gradeCanvasSubmission(
  submissionId: string,
  grade: string,
  feedback = "",
  energyAwarded?: number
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
          energyAwarded:
            typeof energyAwarded === "number" ? energyAwarded : item.energyAwarded ?? 0,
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
    window.sessionStorage.removeItem(TEACHER_CLASS_KEY);
  }
}

/** Kelas aktif guru (sesi). Sesi lama tanpa data kelas otomatis memakai kelas bawaan `DEFAULT`. */
export function getTeacherClass(): TeacherClassSession {
  if (typeof window === "undefined") return DEFAULT_TEACHER_CLASS;
  try {
    const raw = window.sessionStorage.getItem(TEACHER_CLASS_KEY);
    if (!raw) return DEFAULT_TEACHER_CLASS;
    const parsed = JSON.parse(raw) as Partial<TeacherClassSession>;
    const code = resolveClassCode(parsed.code);
    if (code === DEFAULT_CLASS_CODE) return DEFAULT_TEACHER_CLASS;
    return {
      code,
      name: typeof parsed.name === "string" && parsed.name ? parsed.name : code,
      teacherName: typeof parsed.teacherName === "string" ? parsed.teacherName : "",
    };
  } catch {
    return DEFAULT_TEACHER_CLASS;
  }
}

export function setTeacherClass(session: TeacherClassSession): void {
  if (typeof window === "undefined") return;
  window.sessionStorage.setItem(
    TEACHER_CLASS_KEY,
    JSON.stringify({
      code: resolveClassCode(session.code),
      name: session.name,
      teacherName: session.teacherName,
    })
  );
}
