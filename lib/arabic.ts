/**
 * Utilitas teks Arab untuk evaluasi kuis Maharah Kitabah
 * serta deteksi arah tampilan RTL.
 */

const ARABIC_DIACRITICS = /[\u0610-\u061A\u064B-\u065F\u0670\u06D6-\u06ED]/g;
const ARABIC_CHAR_REGEX = /[\u0600-\u06FF]/;

/** Cek apakah string mengandung karakter Arab. */
export function hasArabicText(text: string): boolean {
  return ARABIC_CHAR_REGEX.test(text);
}

/** Hapus tatweel (ـ) agar gabungan potongan huruf tersambung rapi saat ditampilkan. */
export function joinArabicFragments(fragments: string[]): string {
  return fragments.join("").replace(/\u0640/g, "");
}

/**
 * Normalisasi teks Arab untuk pemeriksaan jawaban kuis:
 * - Hapus harakat/tashkeel & tatweel (ـ) agar siswa tidak gagal karena harakat opsional
 * - Samakan variasi Alif (أ إ آ ٱ -> ا) dan Alif Maqsurah (ى -> ي)
 * - Hapus tanda baca titik/koma di akhir dan rapikan spasi
 */
export function normalizeArabic(text: string): string {
  return text
    .normalize("NFKC")
    .replace(ARABIC_DIACRITICS, "")
    .replace(/\u0640/g, "")
    .replace(/[أإآٱ]/g, "ا")
    .replace(/ى/g, "ي")
    .replace(/[.،؛؟!]/g, "")
    .replace(/\s+/g, " ")
    .trim();
}

/** Periksa kecocokan jawaban siswa (mendukung jawaban Arab maupun Indonesia). */
export function isAnswerMatch(userInput: string, expected: string): boolean {
  if (hasArabicText(expected)) {
    return normalizeArabic(userInput) === normalizeArabic(expected);
  }
  return userInput.trim().toLowerCase() === expected.trim().toLowerCase();
}
