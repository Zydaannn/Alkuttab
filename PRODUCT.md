# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

- **Primary users:** Grade 8 students (35–40 students concurrently on their own smartphones during a classroom session) learning Arabic writing (*Maharah Kitabah*).
- **Secondary users:** Teachers facilitating the class, monitoring live student progress, and hosting the realtime classroom game on a shared projector screen.

## Product Purpose

**Alkuttab (الكُتَّاب)** is a game-based Arabic writing (*Maharah Kitabah*) learning web app that combines structured chapter materials, an interactive tracing whiteboard (*Papan Khat*), comprehension quizzes that generate virtual Energy, and a realtime 4-team competitive classroom game (*Jisr Al-Kalam*) in a single web application.

Success means 35–40 Grade 8 students can join without login friction on their own phones, practice Arabic vocabulary and writing independently, earn Energy through 5 *Kitabah* indicators, and compete together in *Jisr Al-Kalam* during the classroom trial (target date: December 3, 2026) while the teacher monitors progress and exports scores.

## Positioning

Unlike generic flashcard or quiz apps, Alkuttab connects structured Arabic *Maharah Kitabah* practice directly to a live 4-team classroom territory game (*Jisr Al-Kalam*): students earn Energy from 5 writing-specific indicators (letter assembly, sentence ordering, local-audio dictation with an on-screen Arabic virtual keyboard, guided copying, and pattern identification) and spend that Energy to build bridges toward a central Oasis—refilling Energy mid-game via rapid writing prompts and resolving team collisions through 15-second head-to-head *Kitabah* duels.

## Operating Context

- **Classroom trial environment:** 35–40 students simultaneously on personal smartphones (mobile-first), plus a teacher device/projector for the Teacher Room and *Jisr Al-Kalam* arena view.
- **Zero-friction student entry:** Students enter only a nickname (no email/password); a unique `studentId` is generated in `localStorage` to prevent collisions between identical names.
- **PIN-gated Teacher Room:** Accessed via a "Masuk Guru" entry verified against `/api/verify-pin` (default PIN `2026`, configurable via `TEACHER_PIN`). Includes live learning monitoring, *Jisr Al-Kalam* room/timer/projector controls, `.csv` score export, and a placeholder "Kelola Materi" tab ("Segera Hadir").
- **First-run onboarding modal:** Shown automatically once per device via `localStorage` and re-openable via a `?` icon; plays a short `.mp4` guide when present in `/public/videos/` or falls back to a 3-step illustrated guide.
- **Modular chapter architecture:** All learning content is separated from UI components under `/data/chapters/`. Prototype ships with Bab 1 (**الهِوَايَةُ**) active and 2 upcoming locked chapters (**السَّاعَةُ**, **اليَوْمِيَّاتُ**).

## Capabilities and Constraints

- **Core learning loop:**
  - *Mufrodat* cards (vocalized Arabic text, meaning, light illustration, local `.mp3` audio) and short *Jumlah Ismiyah* / *Fi'liyah* examples.
  - *Papan Khat* HTML5 `<canvas>` tracing whiteboard with Pointer Events (`touch-action: none`, `devicePixelRatio`), watermark tracing, "Tampilkan Contoh" self-check, erase, and ink color switching. No automated handwriting OCR.
  - 5-indicator *Kitabah* quiz with on-screen Arabic virtual keyboard and Energy rewards.
  - *Jisr Al-Kalam* realtime 4-team 2D grid game powered by Firebase Realtime Database (integrated in Stage 5).
- **Zero-cost / static media constraints:**
  - Next.js (App Router), TypeScript, Tailwind CSS, `lucide-react`, Firebase Realtime Database (free tier).
  - No Remotion installed in the repo (guide videos are static `.mp4` files in `/public/videos/`).
  - No Web Speech API (`speechSynthesis`) or live TTS APIs; all audio plays local `.mp3` files from `/public/audio/`.
- **Undecided product facts:**
  - Exact replacement color for the 4th team in *Jisr Al-Kalam* (must be non-green; e.g., Plum/Burgundy or Slate).
  - Additional product updates or design refinements prepared separately by the owner.

## Brand Commitments

- **Name & wordmark:** Alkuttab — primary Arabic logo **الكُتَّاب** with clear harakat.
- **UI & content languages:** Indonesian for application UI; Arabic with clear harakat (`dir="rtl"`, `lang="ar"`) for all learning content.
- **Pure Arabic chapter titles (ma'rifah form, no Latin transliteration, no attached pronouns):**
  - Bab 1: **الهِوَايَةُ** (Active)
  - Bab 2: **السَّاعَةُ** (Coming Soon)
  - Bab 3: **اليَوْمِيَّاتُ** (Coming Soon)
- **Binding visual constraint — strictly no green:** No green, teal, or emerald anywhere in the app (including success states and the 4th team in *Jisr Al-Kalam*, which must use a non-green team color).
- **Binding aesthetic reference:** Documented in `RULES.md` ("Lapis Manuskrip & Editorial Terakota" — warm parchment, lapis lazuli, terracotta, muted brass, no flat generic admin dashboards, no cute 3D cartoon or neon styles).

## Evidence on Hand

- Product requirements: `PRD.md`
- Engineering & design standards: `RULES.md`
- Chapter data modules: `data/chapters/bab-1-hiwayati.ts`, `data/chapters/bab-2-as-saah.ts`, `data/chapters/bab-3-yaumiyyatuna.ts`, `data/chapters/index.ts`, `data/chapters/types.ts`
- Local audio assets: `public/audio/muf-01.mp3` through `muf-10.mp3`, `dict-01.mp3`, `dict-02.mp3`
- Hero fallback image: `public/hero-kitab.jpg`
- **Absences not to fabricate:** No testimonials, school/institution endorsements, external benchmarks, or live student metrics exist yet. Guide `.mp4` videos in `public/videos/` and 3D scroll sequence frames in `public/sequence/` are not yet populated (fallbacks must handle their absence cleanly).

## Product Principles

1. **Zero-friction classroom readiness:** 35–40 students must be able to enter with just a nickname on their own phones and start learning within seconds.
2. **Writing-first gamification:** Every game action in *Jisr Al-Kalam* ties back to authentic *Maharah Kitabah* practice rather than trivia detached from Arabic writing.
3. **Offline-safe, zero-cost media:** Rely on local static audio/video/image assets with graceful fallbacks rather than paid or flaky browser TTS/runtime APIs.
4. **Content-isolated modularity:** Keep all chapter data in `/data/chapters/` so adding future chapters never breaks UI layouts.
5. **Respect Arabic typography and reading flow:** Vocalized Arabic text is always properly marked RTL and sized for legibility on mobile screens.

## Accessibility & Inclusion

- **Mobile-first touch targets:** Minimum `44x44px` touch areas for mobile navigation and interactive controls.
- **Arabic legibility:** All Arabic text must set `dir="rtl"` and `lang="ar"`, use clear harakat, minimum `text-2xl` sizing, and generous line height (`leading-loose`).
