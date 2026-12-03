import { CHAPTERS, getChapterById } from "@/data/chapters";
import type {
  ChapterData,
  KitabahIndicator,
  MufrodatItem,
  QuizQuestion,
  SentencePattern,
  TarkibRoleTone,
  TarkibWordToken,
} from "@/data/chapters";
import { hasArabicText } from "./arabic";
import { resolveClassCode } from "./classes";

/** Jenis materi tambahan guru yang disimpan di `classes/{code}/materials/{slug}`. */
export type MaterialKind = "mufrodat" | "patterns" | "quiz";

export interface TeacherMaterials {
  mufrodat: MufrodatItem[];
  patterns: SentencePattern[];
  quiz: QuizQuestion[];
}

export const EMPTY_TEACHER_MATERIALS: TeacherMaterials = {
  mufrodat: [],
  patterns: [],
  quiz: [],
};

export const TARKIB_TONES: TarkibRoleTone[] = ["lapis", "brass", "terracotta", "plum"];

export const TEACHER_QUIZ_REWARD = 20;

export function createMaterialId(prefix: "tm" | "tp" | "tq"): string {
  const rand =
    typeof crypto !== "undefined" && typeof crypto.randomUUID === "function"
      ? crypto.randomUUID().replace(/-/g, "").slice(0, 8)
      : Math.random().toString(36).slice(2, 10);
  return `${prefix}-${Date.now().toString(36)}${rand}`;
}

/** Hanya izinkan tautan `https://`, `http://`, atau berkas lokal `/audio/...`. */
export function isSafeAudioUrl(url: string): boolean {
  const clean = url.trim();
  if (!clean) return false;
  if (clean.startsWith("/") && !clean.startsWith("//")) return true;
  try {
    const parsed = new URL(clean);
    return parsed.protocol === "https:" || parsed.protocol === "http:";
  } catch {
    return false;
  }
}

/** Audio guru wajib berupa `.mp3` (query-string boleh, mis. tautan unduhan bertanda). */
export function isMp3Url(url: string): boolean {
  const clean = url.trim();
  if (!isSafeAudioUrl(clean)) return false;
  const path = clean.split(/[?#]/)[0];
  return path.toLowerCase().endsWith(".mp3");
}

function str(value: unknown, max = 600): string {
  return typeof value === "string" ? value.trim().slice(0, max) : "";
}

/** Firebase menyimpan array sebagai objek berindeks bila ada lubang; terima keduanya. */
export function toMaterialList(raw: unknown): unknown[] {
  if (Array.isArray(raw)) return raw.filter((v) => v !== null && v !== undefined);
  if (raw && typeof raw === "object") return Object.values(raw as Record<string, unknown>);
  return [];
}

const toList = toMaterialList;

function isRecord(value: unknown): value is Record<string, unknown> {
  return Boolean(value) && typeof value === "object" && !Array.isArray(value);
}

function sanitizeMufrodat(raw: unknown): MufrodatItem | null {
  if (!isRecord(raw)) return null;
  const id = str(raw.id, 80);
  const arabic = str(raw.arabic, 200);
  const meaning = str(raw.meaning, 200);
  if (!id || !arabic || !hasArabicText(arabic) || !meaning) return null;
  const audio = str(raw.audioPath, 600);
  return {
    id,
    arabic,
    transliteration: str(raw.transliteration, 200),
    meaning,
    emoji: "",
    audioPath: audio && isSafeAudioUrl(audio) ? audio : "",
    category: str(raw.category, 60) || undefined,
    source: "teacher",
  };
}

function sanitizeToken(raw: unknown): TarkibWordToken | null {
  if (!isRecord(raw)) return null;
  const arabic = str(raw.arabic, 120);
  if (!arabic) return null;
  const tone = TARKIB_TONES.includes(raw.tone as TarkibRoleTone)
    ? (raw.tone as TarkibRoleTone)
    : "lapis";
  return {
    arabic,
    role: str(raw.role, 80) || "Kata",
    tone,
    explanation: str(raw.explanation, 800),
  };
}

function sanitizePattern(raw: unknown): SentencePattern | null {
  if (!isRecord(raw)) return null;
  const id = str(raw.id, 80);
  const title = str(raw.title, 200);
  const sentenceArabic = str(raw.sentenceArabic, 400);
  if (!id || !title || !sentenceArabic || !hasArabicText(sentenceArabic)) return null;
  const tokens = toList(raw.tokens)
    .map(sanitizeToken)
    .filter((t): t is TarkibWordToken => t !== null);
  return {
    id,
    level: 0,
    title,
    sentenceArabic,
    sentenceMeaning: str(raw.sentenceMeaning, 400),
    tokens,
    usageContext: str(raw.usageContext, 800),
    examples: [],
    source: "teacher",
  };
}

function sanitizeQuiz(raw: unknown): QuizQuestion | null {
  if (!isRecord(raw)) return null;
  const id = str(raw.id, 80);
  const prompt = str(raw.prompt, 500);
  const answer = str(raw.answer, 400);
  if (!id || !prompt || !answer) return null;

  const reward =
    typeof raw.energyReward === "number" && raw.energyReward > 0 && raw.energyReward <= 50
      ? Math.round(raw.energyReward)
      : TEACHER_QUIZ_REWARD;
  const base = {
    id,
    prompt,
    answer,
    arabicPrompt: str(raw.arabicPrompt, 400) || undefined,
    hint: str(raw.hint, 500) || undefined,
    energyReward: reward,
    source: "teacher" as const,
  };

  if (raw.indicator === 2) {
    const fragments = toList(raw.fragments)
      .map((f) => str(f, 120))
      .filter(Boolean);
    if (fragments.length < 2) return null;
    return {
      ...base,
      indicator: 2 as KitabahIndicator,
      indicatorLabel: "Menyusun Kalimat",
      fragments,
    };
  }

  if (raw.indicator === 5) {
    const options = toList(raw.options)
      .map((o) => str(o, 200))
      .filter(Boolean);
    if (options.length < 2 || !options.includes(answer)) return null;
    return {
      ...base,
      indicator: 5 as KitabahIndicator,
      indicatorLabel: "Identifikasi Pola",
      options,
    };
  }

  return null;
}

/** Membersihkan data mentah Firebase menjadi materi yang aman dirender. */
export function sanitizeTeacherMaterials(raw: unknown): TeacherMaterials {
  if (!isRecord(raw)) return EMPTY_TEACHER_MATERIALS;
  const seen = new Set<string>();
  const unique = <T extends { id: string }>(item: T | null): item is T => {
    if (!item || seen.has(item.id)) return false;
    seen.add(item.id);
    return true;
  };
  return {
    mufrodat: toList(raw.mufrodat).map(sanitizeMufrodat).filter(unique),
    patterns: toList(raw.patterns).map(sanitizePattern).filter(unique),
    quiz: toList(raw.quiz).map(sanitizeQuiz).filter(unique),
  };
}

export function teacherMaterialsCount(materials: TeacherMaterials): number {
  return materials.mufrodat.length + materials.patterns.length + materials.quiz.length;
}

/**
 * Menggabungkan materi guru di BELAKANG materi statis bab.
 * Materi bawaan tidak pernah tertimpa (id bentrok dari guru dibuang).
 */
export function mergeChapterMaterials(
  chapter: ChapterData | undefined,
  teacher: TeacherMaterials
): TeacherMaterials {
  const staticMufrodat = chapter?.mufrodat ?? [];
  const staticPatterns = chapter?.patterns ?? [];
  const staticQuiz = chapter?.quiz ?? [];

  const mufIds = new Set(staticMufrodat.map((m) => m.id));
  const patIds = new Set(staticPatterns.map((p) => p.id));
  const quizIds = new Set(staticQuiz.map((q) => q.id));

  const extraPatterns = teacher.patterns
    .filter((p) => !patIds.has(p.id))
    .map((p, i) => ({ ...p, level: staticPatterns.length + i + 1 }));

  return {
    mufrodat: [...staticMufrodat, ...teacher.mufrodat.filter((m) => !mufIds.has(m.id))],
    patterns: [...staticPatterns, ...extraPatterns],
    quiz: [...staticQuiz, ...teacher.quiz.filter((q) => !quizIds.has(q.id))],
  };
}

export function getStaticChapter(slug: string): ChapterData | undefined {
  return getChapterById(slug);
}

// ─── Cache lokal materi guru & kalkulasi progres kuis multi-kelas ────────────

export const CMS_CACHE_PREFIX = "alkuttab_cms_cache_v1";

function cmsCacheKey(classCode: string, slug: string): string {
  return `${CMS_CACHE_PREFIX}:${resolveClassCode(classCode)}:${slug}`;
}

export function readCachedTeacherMaterials(
  classCode: string,
  slug: string
): TeacherMaterials | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem(cmsCacheKey(classCode, slug));
    if (!raw) return null;
    return sanitizeTeacherMaterials(JSON.parse(raw));
  } catch {
    return null;
  }
}

export function writeCachedTeacherMaterials(
  classCode: string,
  slug: string,
  materials: TeacherMaterials
): void {
  if (typeof window === "undefined") return;
  try {
    if (teacherMaterialsCount(materials) === 0) {
      window.localStorage.removeItem(cmsCacheKey(classCode, slug));
    } else {
      window.localStorage.setItem(cmsCacheKey(classCode, slug), JSON.stringify(materials));
    }
  } catch {
    // Kuota penuh / mode privat: cache hanyalah bonus, abaikan.
  }
}

/** Seluruh kunci soal kuis bawaan (`chapterId:questionId`) pada bab yang aktif. */
export function getBuiltinActiveQuizKeys(): Set<string> {
  const keys = new Set<string>();
  for (const ch of CHAPTERS) {
    if (ch.status !== "active") continue;
    for (const q of ch.quiz) keys.add(`${ch.id}:${q.id}`);
  }
  return keys;
}

/**
 * Menggabungkan kunci soal bawaan + soal tambahan CMS guru untuk semua bab aktif.
 * Dijamin tanpa duplikasi dan mengabaikan soal bab non-aktif.
 */
export function collectClassQuizKeys(
  materialsBySlug: Record<string, TeacherMaterials | undefined>
): Set<string> {
  const keys = getBuiltinActiveQuizKeys();
  for (const ch of CHAPTERS) {
    if (ch.status !== "active") continue;
    const extra = materialsBySlug[ch.slug]?.quiz ?? [];
    for (const q of extra) {
      keys.add(`${ch.id}:${q.id}`);
    }
  }
  return keys;
}

/** Membaca gabungan kunci soal aktif (bawaan + cache CMS kelas) secara sinkron di sisi klien. */
export function readCachedClassQuizKeys(classCode: string): Set<string> {
  const code = resolveClassCode(classCode);
  const bySlug: Record<string, TeacherMaterials | undefined> = {};
  for (const ch of CHAPTERS) {
    if (ch.status !== "active") continue;
    bySlug[ch.slug] = readCachedTeacherMaterials(code, ch.slug) ?? undefined;
  }
  return collectClassQuizKeys(bySlug);
}

/**
 * Menghitung progres kuis siswa terhadap daftar kunci soal valid kelas aktif
 * (soal bawaan + soal CMS guru). Dijamin `0 <= correctCount <= totalQuestions`
 * dan `0 <= quizScore <= 100`.
 */
export function computeQuizProgress(
  completedQuizKeys: string[] | undefined,
  validQuizKeys: Set<string>,
  fallback?: { correctCount: number; totalQuestions: number }
): { correctCount: number; totalQuestions: number; quizScore: number } {
  const totalQuestions = Math.max(1, validQuizKeys.size);

  if (Array.isArray(completedQuizKeys)) {
    const uniqueDone = new Set(completedQuizKeys);
    let correctCount = 0;
    for (const key of uniqueDone) {
      if (validQuizKeys.has(key)) correctCount += 1;
    }
    const clampedCorrect = Math.min(correctCount, totalQuestions);
    const quizScore = Math.min(100, Math.round((clampedCorrect / totalQuestions) * 100));
    return { correctCount: clampedCorrect, totalQuestions, quizScore };
  }

  // Backward compatibility: siswa lama di Firebase yang belum memiliki array `completedQuizKeys`
  const prevCorrect = Math.max(0, fallback?.correctCount ?? 0);
  const effectiveTotal = Math.max(totalQuestions, prevCorrect);
  const quizScore = Math.min(100, Math.round((prevCorrect / effectiveTotal) * 100));
  return { correctCount: prevCorrect, totalQuestions: effectiveTotal, quizScore };
}
