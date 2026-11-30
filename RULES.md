# RULES.md — Standar Kode, Desain & Workflow Alkuttab (الكُتَّاب) v2

## 1. Hierarki Aturan (Jika Menggunakan Skill Desain Seperti Impeccable)
- Gunakan skill desain (seperti *Impeccable*) untuk mengoptimalkan kualitas tipografi, proporsi jarak (*whitespace*), kedalaman visual, kontras, dan mikro-interaksi agar 100% bebas dari tampilan generik (*AI slop*).
- Namun, **palet warna Lapis–Terakota (anti-hijau), tata letak Mobile-First, teks Arab RTL, dan arsitektur data modular di file ini bersifat MUTLAK** dan tidak boleh ditimpa oleh default skill mana pun.

## 2. Tech Stack & Prinsip Biaya Nol (Free Tier)
- Framework: **Next.js (App Router) + TypeScript + Tailwind CSS + `lucide-react`**.
- Database *realtime*: **Firebase Realtime Database** (hanya dipasang mulai Tahap 5).
- DILARANG menginstal Remotion di repositori ini (video panduan cukup file `.mp4` statis di `/public/videos/`).
- DILARANG memakai Web Speech API (`speechSynthesis`) atau live TTS API. Semua audio membaca file `.mp3` lokal dari `/public/audio/`.

## 3. Design System "Lapis Manuskrip & Editorial Terakota" (STRICTLY NO GREEN)
- **PANTANGAN KERAS:** DILARANG memakai warna hijau/toska/emerald dalam bentuk apa pun (termasuk untuk status sukses—gunakan biru lapis atau emas kuningan lembut sebagai penanda selesai/aktif), DILARANG membuat gaya *dashboard admin* datar generik, dan DILARANG memakai gaya kartun 3D imut / neon.
- **Arah Estetika Hybrid:** Perpaduan kehangatan *editorial illustrated book* dengan ketenangan *contemporary Islamic museum gallery*. Gunakan permukaan bertekstur kertas halus, garis tepi tipis (*hairline border*), bayangan lembut yang realistis, dan tombol aksi berdimensi (*tactile button*) yang terasa mantap disentuh jari.
- **Palet Warna Wajib:**
  - Background Utama: `#FAF5EB` (Krem Perkamen Hangat) dengan tekstur *grain* kertas sangat tipis dan ornamen garis geometris Islami ultra-samar (opacity 3–5%).
  - Surface / Kartu: `#FFFDF9` (Gading Bersih) dengan border `#E6DAC6`.
  - Primary (Aksen Elegan, Judul & Elemen Utama): `#1B355C` & `#122440` (Biru Lapis Lazuli).
  - Action / CTA Utama: `#D8633C` (Terakota Hangat) dengan hover `#BF502B`.
  - Accent / Highlight Energi & Ornamen: `#C9963B` (Emas Kuningan Redup).
  - Teks Utama: `#1E1B18` (Tinta Arang Hangat) & Teks Sekunder `#665E54`.
- **Tipografi & Judul Murni Arab:**
  - Load Google Fonts: `Amiri` (untuk judul kaligrafi & teks Arab editorial), `Noto Naskh Arabic` (untuk isi mufrodat, soal, dan teks belajar agar harakat jelas), `Fraunces` atau `Playfair Display` (opsional untuk tajuk editorial halus), serta `Plus Jakarta Sans` (untuk antarmuka UI Indonesia).
  - Logo utama bertuliskan **الكُتَّاب** (dengan harakat jelas).
  - Setiap teks Arab WAJIB memiliki `dir="rtl"`, `lang="ar"`, ukuran minimal `text-2xl`, dan `leading-loose`.
  - **Judul Bab Murni Arab (Bentuk Ma'rifah Normal, TANPA huruf Latin & TANPA dhamir):**
    - Bab 1: **الهِوَايَةُ** (Aktif)
    - Bab 2: **السَّاعَةُ** (Segera Hadir)
    - Bab 3: **اليَوْمِيَّاتُ** (Segera Hadir)

## 4. Arsitektur Halaman & Slot 3D Scroll Sequence
- **Halaman Gerbang (`/` — Landing Page):**
  - Menyediakan komponen `<ManuscriptScrollHero />` berbasis HTML5 `<canvas>` yang membaca urutan gambar `.webp` dari folder `/public/sequence/` (`frame-001.webp` dst.) yang dikendalikan oleh *scroll* pengguna.
  - **Fallback Cerdas:** Jika folder `/public/sequence/` belum terisi gambar *sequence*, otomatis menampilkan gambar statis `/public/hero-kitab.png` (dengan efek *parallax* halus dan *radial blend* ke `#FAF5EB`) tanpa *error* 404 di konsol.
  - Di akhir *scroll*, tampilkan kartu masuk **Nama Siswa** (`studentId` unik otomatis di `localStorage`) + tombol Terakota **"Mulai Belajar"** yang membawa siswa ke `/belajar`. Jika siswa sudah pernah mengisi nama, tampilkan tombol pintas halus di header (*"Lanjut Belajar →"*).
  - Tombol kecil **"Masuk Guru"** tetap di pojok kanan atas menuju verifikasi `/api/verify-pin` (PIN bawaan `2026`, dapat diubah via env `TEACHER_PIN`).
- **Halaman Belajar (`/belajar` dan `/bab/[slug]`):**
  - Bebas animasi 3D berat; tetap satu tema Lapis–Terakota–Perkamen.
  - Mobile-First: Bottom Navigation Bar di layar HP (area sentuh minimal `44x44px`), navigasi samping tipis hanya muncul di desktop.

## 5. Aturan Whiteboard, Isolasi Bab & Git Safety
- Whiteboard Papan Khat wajib memakai HTML5 `<canvas>` dengan Pointer Events, `touch-action: none`, `window.devicePixelRatio`, dan `getBoundingClientRect()`.
- Semua data bab wajib dibaca dari `/data/chapters/` (dengan dukungan opsional `customWidget?: string` di `/components/widgets/`).
- Bekerja bertahap satu per satu, selalu verifikasi `next build` tanpa error, lalu berhenti menunggu konfirmasi user.