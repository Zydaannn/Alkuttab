export type ChapterStatus = "active" | "coming-soon";

/**
 * Asal materi. `undefined` / `"builtin"` = materi bawaan sistem (terkunci);
 * `"teacher"` = materi tambahan dari CMS Guru (Alkuttab v3).
 */
export type MaterialSource = "builtin" | "teacher";

export interface MufrodatItem {
  id: string;
  arabic: string;
  transliteration: string;
  meaning: string;
  emoji: string;
  audioPath: string;
  category?: string; // Hanya diisi materi guru
  source?: MaterialSource;
}

export type TarkibRoleTone = "lapis" | "brass" | "terracotta" | "plum";

export interface TarkibWordToken {
  arabic: string;
  role: string;
  tone: TarkibRoleTone;
  explanation: string;
}

export interface SentencePattern {
  id: string;
  level: number;
  title: string;
  sentenceArabic: string;
  sentenceMeaning: string;
  tokens: TarkibWordToken[];
  usageContext: string;
  structure?: string;
  explanation?: string;
  examples: {
    arabic: string;
    transliteration: string;
    meaning: string;
  }[];
  source?: MaterialSource;
}

export type KitabahIndicator =
  | 1 // Menyusun huruf menjadi kata
  | 2 // Menyusun kata acak menjadi kalimat
  | 3 // Dikte audio + Virtual Keyboard Arab
  | 4 // Menyalin / menulis sesuai contoh
  | 5; // Mengidentifikasi bentuk kata / pola kalimat

export interface QuizQuestion {
  id: string;
  indicator: KitabahIndicator;
  indicatorLabel: string;
  prompt: string;
  arabicPrompt?: string;
  audioPath?: string;
  fragments?: string[]; // Untuk indikator 1 & 2 (huruf atau kata acak)
  options?: string[]; // Untuk indikator 5 (pilihan identifikasi)
  answer: string;
  hint?: string;
  energyReward: number;
  source?: MaterialSource;
}

export interface ChapterData {
  id: string;
  number: number;
  slug: string;
  titleLatin: string;
  titleArabic: string;
  meaning: string;
  description: string;
  status: ChapterStatus;
  accentColor: string;
  customWidget?: string; // Optional Widget Slot (RULES.md §6)
  mufrodat: MufrodatItem[];
  patterns: SentencePattern[];
  quiz: QuizQuestion[];
}
