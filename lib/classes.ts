/**
 * Alkuttab v3 — Helper multi-kelas (murni, tanpa dependensi ke Firebase/DOM)
 * agar aman diimpor dari `student.ts`, `realtime.ts`, maupun komponen UI
 * tanpa menimbulkan import melingkar.
 */

/** Kelas bawaan: seluruh data lama (siswa, Papan Khat, materi statis) hidup di sini. */
export const DEFAULT_CLASS_CODE = "DEFAULT";

export const CLASS_CODE_LENGTH = 6;

/** Tanpa huruf/angka yang mudah tertukar (I, O, 0, 1) agar kode mudah dibaca di papan tulis. */
const CLASS_CODE_CHARS = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";

export interface ClassRecord {
  code: string;
  name: string;
  teacherName: string;
  pinHash: string;
  createdAt: number;
}

/** Ringkasan kelas yang disimpan di `sessionStorage` guru. */
export interface TeacherClassSession {
  code: string;
  name: string;
  teacherName: string;
}

export const DEFAULT_TEACHER_CLASS: TeacherClassSession = {
  code: DEFAULT_CLASS_CODE,
  name: "Kelas Bawaan",
  teacherName: "",
};

/** Merapikan masukan Kode Kelas: huruf kapital, hanya A–Z / 0–9. String kosong = tidak diisi. */
export function normalizeClassCode(raw: string | null | undefined): string {
  if (typeof raw !== "string") return "";
  return raw.toUpperCase().replace(/[^A-Z0-9]/g, "");
}

/** Kode kosong atau `DEFAULT` = kelas bawaan. */
export function resolveClassCode(raw: string | null | undefined): string {
  const code = normalizeClassCode(raw);
  return code === "" ? DEFAULT_CLASS_CODE : code;
}

export function isDefaultClassCode(code: string | null | undefined): boolean {
  return resolveClassCode(code) === DEFAULT_CLASS_CODE;
}

/** Kode kelas buatan guru: tepat 6 karakter kapital/angka. */
export function isValidCustomClassCode(code: string): boolean {
  return /^[A-Z0-9]{6}$/.test(code);
}

export function generateClassCode(): string {
  let code = "";
  const bytes =
    typeof crypto !== "undefined" && typeof crypto.getRandomValues === "function"
      ? crypto.getRandomValues(new Uint8Array(CLASS_CODE_LENGTH))
      : null;
  for (let i = 0; i < CLASS_CODE_LENGTH; i++) {
    const n = bytes ? bytes[i] : Math.floor(Math.random() * 256);
    code += CLASS_CODE_CHARS[n % CLASS_CODE_CHARS.length];
  }
  return code;
}

/** PIN guru kelas: 4–6 digit angka. */
export function isValidClassPin(pin: string): boolean {
  return /^\d{4,6}$/.test(pin);
}

// ─── SHA-256 murni (sinkron, tanpa `crypto.subtle`) ──────────────────────────
// `crypto.subtle` tidak tersedia pada HTTP non-localhost (mis. uji lewat IP LAN),
// sehingga implementasi kecil ini dipakai agar hash PIN konsisten di semua perangkat.

const SHA256_K = new Uint32Array([
  0x428a2f98, 0x71374491, 0xb5c0fbcf, 0xe9b5dba5, 0x3956c25b, 0x59f111f1, 0x923f82a4,
  0xab1c5ed5, 0xd807aa98, 0x12835b01, 0x243185be, 0x550c7dc3, 0x72be5d74, 0x80deb1fe,
  0x9bdc06a7, 0xc19bf174, 0xe49b69c1, 0xefbe4786, 0x0fc19dc6, 0x240ca1cc, 0x2de92c6f,
  0x4a7484aa, 0x5cb0a9dc, 0x76f988da, 0x983e5152, 0xa831c66d, 0xb00327c8, 0xbf597fc7,
  0xc6e00bf3, 0xd5a79147, 0x06ca6351, 0x14292967, 0x27b70a85, 0x2e1b2138, 0x4d2c6dfc,
  0x53380d13, 0x650a7354, 0x766a0abb, 0x81c2c92e, 0x92722c85, 0xa2bfe8a1, 0xa81a664b,
  0xc24b8b70, 0xc76c51a3, 0xd192e819, 0xd6990624, 0xf40e3585, 0x106aa070, 0x19a4c116,
  0x1e376c08, 0x2748774c, 0x34b0bcb5, 0x391c0cb3, 0x4ed8aa4a, 0x5b9cca4f, 0x682e6ff3,
  0x748f82ee, 0x78a5636f, 0x84c87814, 0x8cc70208, 0x90befffa, 0xa4506ceb, 0xbef9a3f7,
  0xc67178f2,
]);

function rotr(x: number, n: number): number {
  return (x >>> n) | (x << (32 - n));
}

export function sha256Hex(message: string): string {
  const bytes = new TextEncoder().encode(message);
  const len = bytes.length;
  const paddedLen = ((len + 9 + 63) >> 6) << 6;
  const buf = new Uint8Array(paddedLen);
  buf.set(bytes);
  buf[len] = 0x80;
  const view = new DataView(buf.buffer);
  const bitLen = len * 8;
  view.setUint32(paddedLen - 8, Math.floor(bitLen / 0x100000000));
  view.setUint32(paddedLen - 4, bitLen >>> 0);

  const h = new Uint32Array([
    0x6a09e667, 0xbb67ae85, 0x3c6ef372, 0xa54ff53a, 0x510e527f, 0x9b05688c, 0x1f83d9ab,
    0x5be0cd19,
  ]);
  const w = new Uint32Array(64);

  for (let off = 0; off < paddedLen; off += 64) {
    for (let i = 0; i < 16; i++) w[i] = view.getUint32(off + i * 4);
    for (let i = 16; i < 64; i++) {
      const s0 = rotr(w[i - 15], 7) ^ rotr(w[i - 15], 18) ^ (w[i - 15] >>> 3);
      const s1 = rotr(w[i - 2], 17) ^ rotr(w[i - 2], 19) ^ (w[i - 2] >>> 10);
      w[i] = w[i - 16] + s0 + w[i - 7] + s1;
    }

    let a = h[0];
    let b = h[1];
    let c = h[2];
    let d = h[3];
    let e = h[4];
    let f = h[5];
    let g = h[6];
    let hh = h[7];

    for (let i = 0; i < 64; i++) {
      const S1 = rotr(e, 6) ^ rotr(e, 11) ^ rotr(e, 25);
      const ch = (e & f) ^ (~e & g);
      const t1 = (hh + S1 + ch + SHA256_K[i] + w[i]) >>> 0;
      const S0 = rotr(a, 2) ^ rotr(a, 13) ^ rotr(a, 22);
      const maj = (a & b) ^ (a & c) ^ (b & c);
      const t2 = (S0 + maj) >>> 0;
      hh = g;
      g = f;
      f = e;
      e = (d + t1) >>> 0;
      d = c;
      c = b;
      b = a;
      a = (t1 + t2) >>> 0;
    }

    h[0] += a;
    h[1] += b;
    h[2] += c;
    h[3] += d;
    h[4] += e;
    h[5] += f;
    h[6] += g;
    h[7] += hh;
  }

  return Array.from(h)
    .map((n) => n.toString(16).padStart(8, "0"))
    .join("");
}

/** Hash PIN kelas (di-salt dengan kode kelas agar PIN sama di dua kelas menghasilkan hash berbeda). */
export function hashClassPin(classCode: string, pin: string): string {
  return sha256Hex(`alkuttab:v3:${normalizeClassCode(classCode)}:${pin.trim()}`);
}
