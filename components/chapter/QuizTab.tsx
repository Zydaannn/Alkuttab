"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  Award,
  Check,
  CheckCircle2,
  Gamepad2,
  Lightbulb,
  PenLine,
  RotateCcw,
  Square,
  Volume2,
  Zap,
} from "lucide-react";
import type { QuizQuestion } from "@/data/chapters";
import { hasArabicText, isAnswerMatch, joinArabicFragments } from "@/lib/arabic";
import { playCorrect, playSuccess, playTap, playWrong } from "@/lib/sfx";
import { INITIAL_STUDENT_ENERGY, rewardQuizEnergy } from "@/lib/student";
import { useSingleAudio } from "@/lib/useSingleAudio";
import { useStudent } from "@/lib/useStudent";
import ArabicKeyboard from "./ArabicKeyboard";
import TeacherBadge from "./TeacherBadge";

interface Props {
  chapterId: string;
  questions: QuizQuestion[];
}

type FeedbackState =
  | { status: "idle" }
  | { status: "correct"; rewarded: boolean; energyGained: number }
  | { status: "wrong" };

export default function QuizTab({ chapterId, questions }: Props) {
  const { student } = useStudent();
  const { playingId, errorId, toggle: toggleAudio, stop: stopAudio } = useSingleAudio();

  const [rawIndex, setIndex] = useState(0);
  // Jika guru menghapus soal saat siswa sedang mengerjakan, indeks dijaga tetap valid.
  const index = Math.min(rawIndex, Math.max(0, questions.length - 1));
  const [selectedIndices, setSelectedIndices] = useState<number[]>([]);
  const [typedText, setTypedText] = useState("");
  const [selectedOption, setSelectedOption] = useState<string | null>(null);
  const [showHint, setShowHint] = useState(false);
  const [feedback, setFeedback] = useState<FeedbackState>({ status: "idle" });
  const [sessionEarned, setSessionEarned] = useState(0);
  const [showSummary, setShowSummary] = useState(false);
  const [useNativeKeyboard, setUseNativeKeyboard] = useState(false);
  const [pasteBlockedNotice, setPasteBlockedNotice] = useState(false);
  const textInputRef = useRef<HTMLInputElement>(null);

  const toggleNativeKeyboard = () => {
    setUseNativeKeyboard((prev) => {
      const next = !prev;
      if (next) {
        window.setTimeout(() => textInputRef.current?.focus(), 40);
      } else {
        textInputRef.current?.blur();
      }
      return next;
    });
  };

  const completedKeys = student?.completedQuizKeys ?? [];
  const question = questions[index];
  const currentQuestionId = question?.id ?? null;

  // Reset input & feedback otomatis ketika soal berganti (termasuk saat guru menghapus soal secara realtime).
  const [trackedQuestionId, setTrackedQuestionId] = useState<string | null>(currentQuestionId);
  if (currentQuestionId !== trackedQuestionId) {
    setTrackedQuestionId(currentQuestionId);
    setSelectedIndices([]);
    setTypedText("");
    setSelectedOption(null);
    setShowHint(false);
    setPasteBlockedNotice(false);
    setFeedback({ status: "idle" });
  }

  useEffect(() => {
    stopAudio();
  }, [currentQuestionId, stopAudio]);

  if (!question) {
    return (
      <div className="paper p-8 text-center">
        <p className="text-ink-soft">Belum ada soal kuis untuk bab ini.</p>
      </div>
    );
  }

  const questionKey = `${chapterId}:${question.id}`;
  const isCompletedBefore = completedKeys.includes(questionKey);
  const masteredCount = questions.filter((q) =>
    completedKeys.includes(`${chapterId}:${q.id}`)
  ).length;

  const resetInputs = () => {
    stopAudio();
    setSelectedIndices([]);
    setTypedText("");
    setSelectedOption(null);
    setShowHint(false);
    setPasteBlockedNotice(false);
    setFeedback({ status: "idle" });
  };

  const goToQuestion = (nextIdx: number) => {
    resetInputs();
    setShowSummary(false);
    setIndex(nextIdx);
  };

  // Hitung teks jawaban saat ini sesuai jenis indikator
  const getCurrentAnswer = (): string => {
    if (question.indicator === 1) {
      const frags = selectedIndices.map((i) => question.fragments?.[i] ?? "");
      return joinArabicFragments(frags);
    }
    if (question.indicator === 2) {
      return selectedIndices.map((i) => question.fragments?.[i] ?? "").join(" ");
    }
    if (question.indicator === 3 || question.indicator === 4) {
      return typedText;
    }
    return selectedOption ?? "";
  };

  const currentAnswer = getCurrentAnswer();
  const canCheck = currentAnswer.trim().length > 0;
  const isLocked = feedback.status === "correct";

  const handleCheck = () => {
    if (!canCheck || isLocked) return;

    if (isAnswerMatch(currentAnswer, question.answer)) {
      const { rewarded } = rewardQuizEnergy(question.energyReward, questionKey);
      if (rewarded) {
        setSessionEarned((prev) => prev + question.energyReward);
      }
      playCorrect();
      setFeedback({
        status: "correct",
        rewarded,
        energyGained: rewarded ? question.energyReward : 0,
      });
    } else {
      playWrong();
      setFeedback({ status: "wrong" });
    }
  };

  const handleNext = () => {
    if (index + 1 < questions.length) {
      goToQuestion(index + 1);
    } else {
      stopAudio();
      playSuccess();
      setShowSummary(true);
    }
  };

  const handleTapFragment = (fragIdx: number) => {
    if (isLocked) return;
    playTap();
    setFeedback({ status: "idle" });
    setSelectedIndices((prev) =>
      prev.includes(fragIdx) ? prev.filter((i) => i !== fragIdx) : [...prev, fragIdx]
    );
  };

  if (showSummary) {
    return (
      <section aria-label="Ringkasan kuis" className="paper px-6 py-10 text-center sm:px-10 sm:py-12">
        <span
          className="mx-auto grid h-16 w-16 place-items-center rounded-full bg-lapis text-brass"
          style={{
            boxShadow:
              "0 0 0 4px #faf5eb, 0 0 0 5px rgb(201 150 59 / 0.65)",
          }}
        >
          <Award className="h-8 w-8" strokeWidth={1.7} />
        </span>

        <h2 className="mt-6 text-2xl font-bold text-lapis sm:text-3xl">
          Latihan Kuis Selesai
        </h2>
        <p className="mx-auto mt-2 max-w-[46ch] text-sm leading-relaxed text-ink-soft sm:text-base">
          Kamu telah menguasai{" "}
          <strong className="font-bold text-lapis">
            {masteredCount} dari {questions.length} soal
          </strong>{" "}
          pada 5 indikator Maharah Kitabah.
        </p>

        <div className="mx-auto mt-6 inline-flex flex-wrap items-center justify-center gap-3">
          <span className="inline-flex items-center gap-2 rounded-full border border-brass bg-brass/15 px-4 py-2 text-sm font-bold text-lapis-deep">
            <Zap className="h-4 w-4 text-brass-deep" fill="currentColor" />
            {sessionEarned > 0
              ? `+${sessionEarned} Energi diperoleh sesi ini`
              : `Total Energi kamu: ${student?.energy ?? INITIAL_STUDENT_ENERGY}`}
          </span>
        </div>

        <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
          <Link href="/latihan?tab=papan-khat" className="btn-terracotta">
            <PenLine className="h-4 w-4" strokeWidth={2} />
            Lanjut ke Papan Khat
          </Link>
          <Link href="/game" className="btn-paper">
            <Gamepad2 className="h-4 w-4" strokeWidth={2} />
            Main Jisr Al-Kalam
          </Link>
          <button
            type="button"
            onClick={() => goToQuestion(0)}
            className="btn-paper"
          >
            <RotateCcw className="h-4 w-4" strokeWidth={2} />
            Ulangi dari Soal 1
          </button>
        </div>
      </section>
    );
  }

  return (
    <section aria-label="Kuis 5 indikator Maharah Kitabah" className="space-y-5">
      {/* Navigasi nomor soal & progres */}
      <div className="paper p-4 sm:p-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-2">
            <span className="rounded-full bg-lapis px-3 py-1 text-xs font-semibold text-parchment">
              Indikator {question.indicator} · {question.indicatorLabel}
            </span>
            {question.source === "teacher" && <TeacherBadge />}
            <span className="text-xs font-semibold text-ink-soft tabular-nums">
              Soal {index + 1}/{questions.length}
            </span>
          </div>

          <span className="inline-flex items-center gap-1 rounded-full border border-brass/70 bg-brass/15 px-3 py-1 text-xs font-bold text-lapis-deep">
            <Zap className="h-3.5 w-3.5 text-brass-deep" fill="currentColor" />
            {isCompletedBefore ? "Sudah diklaim" : `+${question.energyReward} Energi`}
          </span>
        </div>

        <div
          role="tablist"
          aria-label="Daftar nomor soal"
          className="mt-4 flex flex-wrap gap-1.5"
        >
          {questions.map((q, idx) => {
            const done = completedKeys.includes(`${chapterId}:${q.id}`);
            const current = idx === index;
            return (
              <button
                key={q.id}
                type="button"
                role="tab"
                aria-selected={current}
                aria-label={`Soal ${idx + 1}${done ? ", sudah dikuasai" : ""}`}
                onClick={() => goToQuestion(idx)}
                className={`relative flex h-10 min-w-10 items-center justify-center rounded-lg border text-xs font-bold tabular-nums transition-colors ${
                  current
                    ? "border-lapis bg-lapis text-parchment shadow-xs"
                    : done
                      ? "border-brass/70 bg-brass/15 text-lapis-deep hover:border-lapis"
                      : "border-rule bg-parchment text-ink-soft hover:border-brass hover:text-lapis"
                }`}
              >
                {done && !current ? <Check className="h-4 w-4 text-brass-deep" strokeWidth={2.5} /> : idx + 1}
                {q.source === "teacher" && (
                  <span
                    aria-hidden
                    className="absolute right-1 top-1 h-1.5 w-1.5 rounded-full bg-brass"
                    title="Materi Guru"
                  />
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* Kartu Soal Aktif */}
      <div className="paper p-4 sm:p-8">
        <p className="text-base font-bold leading-relaxed text-lapis sm:text-lg">
          {question.prompt}
        </p>

        {/* Indikator 1: Menyusun Huruf menjadi Kata */}
        {question.indicator === 1 && question.fragments && (
          <div className="mt-6 space-y-5">
            <div className="min-h-24 rounded-xl border border-dashed border-brass/80 bg-parchment/70 p-4 text-center">
              {selectedIndices.length > 0 ? (
                <>
                  <p
                    lang="ar"
                    dir="rtl"
                    className="text-3xl font-bold leading-loose text-lapis sm:text-4xl"
                  >
                    {currentAnswer}
                  </p>
                  <div dir="rtl" className="mt-2 flex flex-wrap justify-center gap-2">
                    {selectedIndices.map((fragIdx, orderIdx) => (
                      <button
                        key={`sel-${fragIdx}-${orderIdx}`}
                        type="button"
                        disabled={isLocked}
                        onClick={() => handleTapFragment(fragIdx)}
                        className="inline-flex min-h-11 min-w-11 items-center justify-center rounded-lg border border-lapis/40 bg-lapis/10 px-3 text-2xl leading-loose text-lapis transition-colors hover:border-terracotta hover:bg-terracotta/10 disabled:opacity-70"
                      >
                        <span lang="ar" dir="rtl">
                          {question.fragments?.[fragIdx]}
                        </span>
                      </button>
                    ))}
                  </div>
                </>
              ) : (
                <p className="py-4 text-sm text-ink-soft">
                  Ketuk potongan huruf di bawah sesuai urutannya (dari kanan ke kiri).
                </p>
              )}
            </div>

            <div dir="rtl" className="flex flex-wrap justify-center gap-2.5">
              {question.fragments.map((frag, fragIdx) => {
                const used = selectedIndices.includes(fragIdx);
                return (
                  <button
                    key={`bank-${fragIdx}`}
                    type="button"
                    disabled={used || isLocked}
                    onClick={() => handleTapFragment(fragIdx)}
                    className={`flex min-h-14 min-w-16 items-center justify-center rounded-xl border px-4 transition-all ${
                      used
                        ? "border-rule bg-parchment/40 text-ink-soft/35"
                        : "border-rule bg-ivory text-lapis shadow-sm hover:-translate-y-0.5 hover:border-brass active:translate-y-0"
                    }`}
                  >
                    <span lang="ar" dir="rtl" className="text-3xl font-bold leading-loose">
                      {frag}
                    </span>
                  </button>
                );
              })}
            </div>

            {selectedIndices.length > 0 && !isLocked && (
              <div className="text-center">
                <button
                  type="button"
                  onClick={() => {
                    setSelectedIndices([]);
                    setFeedback({ status: "idle" });
                  }}
                  className="inline-flex min-h-11 items-center gap-1.5 px-3 text-xs font-semibold text-ink-soft hover:text-terracotta-deep"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  Susun ulang huruf
                </button>
              </div>
            )}
          </div>
        )}

        {/* Indikator 2: Menyusun Kata Acak menjadi Kalimat */}
        {question.indicator === 2 && question.fragments && (
          <div className="mt-6 space-y-5">
            <div
              dir="rtl"
              className="flex min-h-24 flex-wrap items-center justify-center gap-2.5 rounded-xl border border-dashed border-brass/80 bg-parchment/70 p-4"
            >
              {selectedIndices.length > 0 ? (
                selectedIndices.map((fragIdx, orderIdx) => (
                  <button
                    key={`word-sel-${fragIdx}-${orderIdx}`}
                    type="button"
                    disabled={isLocked}
                    onClick={() => handleTapFragment(fragIdx)}
                    className="inline-flex min-h-12 items-center justify-center rounded-xl border border-lapis bg-lapis px-4 text-parchment shadow-xs transition-colors hover:bg-lapis-deep disabled:opacity-80"
                  >
                    <span lang="ar" dir="rtl" className="text-2xl font-bold leading-loose">
                      {question.fragments?.[fragIdx]}
                    </span>
                  </button>
                ))
              ) : (
                <p dir="ltr" className="text-sm text-ink-soft">
                  Ketuk kata-kata di bawah secara berurutan untuk membentuk kalimat.
                </p>
              )}
            </div>

            <div dir="rtl" className="flex flex-wrap justify-center gap-2.5">
              {question.fragments.map((word, fragIdx) => {
                const used = selectedIndices.includes(fragIdx);
                return (
                  <button
                    key={`word-bank-${fragIdx}`}
                    type="button"
                    disabled={used || isLocked}
                    onClick={() => handleTapFragment(fragIdx)}
                    className={`inline-flex min-h-12 items-center justify-center rounded-xl border px-4 transition-all ${
                      used
                        ? "border-rule bg-parchment/40 text-ink-soft/35"
                        : "border-rule bg-ivory text-lapis shadow-sm hover:-translate-y-0.5 hover:border-brass active:translate-y-0"
                    }`}
                  >
                    <span lang="ar" dir="rtl" className="text-2xl font-bold leading-loose">
                      {word}
                    </span>
                  </button>
                );
              })}
            </div>

            {selectedIndices.length > 0 && !isLocked && (
              <div className="text-center">
                <button
                  type="button"
                  onClick={() => {
                    setSelectedIndices([]);
                    setFeedback({ status: "idle" });
                  }}
                  className="inline-flex min-h-11 items-center gap-1.5 px-3 text-xs font-semibold text-ink-soft hover:text-terracotta-deep"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  Susun ulang kalimat
                </button>
              </div>
            )}
          </div>
        )}

        {/* Indikator 3: Dikte Audio + Keyboard Arab */}
        {question.indicator === 3 && question.audioPath && (
          <div className="mt-6">
            <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-rule bg-parchment/80 p-4 sm:p-5">
              <div>
                <p className="text-sm font-bold text-lapis">Audio Dikte</p>
                <p className="mt-0.5 text-xs text-ink-soft">
                  Putar sesering yang kamu perlukan, lalu ketik huruf Arabnya.
                </p>
              </div>
              <button
                type="button"
                onClick={() => toggleAudio(question.id, question.audioPath!)}
                aria-pressed={playingId === question.id}
                className={`inline-flex h-12 items-center gap-2 rounded-full border px-5 text-sm font-semibold transition-colors ${
                  playingId === question.id
                    ? "border-lapis bg-lapis text-parchment"
                    : "border-brass bg-ivory text-lapis hover:bg-brass/15"
                }`}
              >
                {playingId === question.id ? (
                  <>
                    <Square className="h-3.5 w-3.5 fill-current" />
                    <span>Sedang Diputar…</span>
                  </>
                ) : (
                  <>
                    <Volume2 className="h-4 w-4" strokeWidth={2} />
                    <span>Putar Audio</span>
                  </>
                )}
              </button>
            </div>

            {errorId === question.id && (
              <p
                role="alert"
                className="mt-2 text-xs font-medium text-terracotta-deep"
              >
                Audio belum tersedia. Pastikan suara perangkat aktif lalu coba lagi.
              </p>
            )}

            <div className="mt-4">
              <label htmlFor="quiz-arabic-input" className="sr-only">
                Jawaban bahasa Arab
              </label>
              <input
                ref={textInputRef}
                id="quiz-arabic-input"
                type="text"
                inputMode={useNativeKeyboard ? "text" : "none"}
                dir="rtl"
                lang="ar"
                value={typedText}
                disabled={isLocked}
                onChange={(e) => {
                  setTypedText(e.target.value);
                  setFeedback({ status: "idle" });
                }}
                placeholder="اكتب إجابتك هنا..."
                className="w-full rounded-xl border border-rule bg-ivory px-4 py-3 text-right text-2xl font-bold leading-loose text-lapis outline-none transition-colors focus:border-lapis focus:ring-2 focus:ring-lapis/20 disabled:opacity-80 sm:text-3xl"
              />
              <ArabicKeyboard
                disabled={isLocked}
                useNativeKeyboard={useNativeKeyboard}
                onToggleNativeKeyboard={toggleNativeKeyboard}
                onChar={(ch) => {
                  setTypedText((prev) => prev + ch);
                  setFeedback({ status: "idle" });
                }}
                onBackspace={() => {
                  setTypedText((prev) => prev.slice(0, -1));
                  setFeedback({ status: "idle" });
                }}
                onClear={() => {
                  setTypedText("");
                  setFeedback({ status: "idle" });
                }}
              />
            </div>
          </div>
        )}

        {/* Indikator 4: Menyalin Teks + Keyboard Arab */}
        {question.indicator === 4 && question.arabicPrompt && (
          <div className="mt-6">
            <div className="select-none rounded-xl border border-brass/50 bg-parchment/85 px-5 py-4 text-center">
              <p className="text-xs font-semibold text-brass-deep">Contoh yang disalin</p>
              <p
                lang="ar"
                dir="rtl"
                className="mt-1 select-none text-3xl font-bold leading-loose text-lapis sm:text-4xl"
              >
                {question.arabicPrompt}
              </p>
            </div>

            <div className="mt-4">
              <label htmlFor="quiz-copy-input" className="sr-only">
                Salin teks Arab di sini
              </label>
              <input
                ref={textInputRef}
                id="quiz-copy-input"
                type="text"
                inputMode={useNativeKeyboard ? "text" : "none"}
                dir="rtl"
                lang="ar"
                value={typedText}
                disabled={isLocked}
                onPaste={(e) => {
                  e.preventDefault();
                  setPasteBlockedNotice(true);
                }}
                onDrop={(e) => e.preventDefault()}
                onChange={(e) => {
                  setTypedText(e.target.value);
                  setPasteBlockedNotice(false);
                  setFeedback({ status: "idle" });
                }}
                placeholder="انسخ الكلمة هنا..."
                className="w-full rounded-xl border border-rule bg-ivory px-4 py-3 text-right text-2xl font-bold leading-loose text-lapis outline-none transition-colors focus:border-lapis focus:ring-2 focus:ring-lapis/20 disabled:opacity-80 sm:text-3xl"
              />
              {pasteBlockedNotice && (
                <p className="mt-1.5 text-xs font-medium text-terracotta-deep">
                  Ketik hurufnya langsung memakai Keyboard Arab agar latihan menulismu terhitung.
                </p>
              )}
              <ArabicKeyboard
                disabled={isLocked}
                useNativeKeyboard={useNativeKeyboard}
                onToggleNativeKeyboard={toggleNativeKeyboard}
                onChar={(ch) => {
                  setTypedText((prev) => prev + ch);
                  setPasteBlockedNotice(false);
                  setFeedback({ status: "idle" });
                }}
                onBackspace={() => {
                  setTypedText((prev) => prev.slice(0, -1));
                  setFeedback({ status: "idle" });
                }}
                onClear={() => {
                  setTypedText("");
                  setFeedback({ status: "idle" });
                }}
              />
            </div>
          </div>
        )}

        {/* Indikator 5: Identifikasi Pola / Bentuk Kata */}
        {question.indicator === 5 && question.options && (
          <div className="mt-6 space-y-5">
            {question.arabicPrompt && (
              <div className="rounded-xl border border-brass/50 bg-parchment/85 px-5 py-4 text-center">
                <p
                  lang="ar"
                  dir="rtl"
                  className="text-2xl font-bold leading-loose text-lapis sm:text-3xl"
                >
                  {question.arabicPrompt}
                </p>
              </div>
            )}

            <div className="grid gap-3 sm:grid-cols-2">
              {question.options.map((opt) => {
                const isSelected = selectedOption === opt;
                const isArabic = hasArabicText(opt);
                return (
                  <button
                    key={opt}
                    type="button"
                    disabled={isLocked}
                    onClick={() => {
                      playTap();
                      setSelectedOption(opt);
                      setFeedback({ status: "idle" });
                    }}
                    className={`flex min-h-14 items-center justify-center rounded-xl border px-4 py-3 text-center transition-all ${
                      isSelected
                        ? "border-lapis bg-lapis text-parchment shadow-sm"
                        : "border-rule bg-ivory text-ink hover:border-brass hover:bg-parchment/60"
                    } disabled:opacity-85`}
                  >
                    {isArabic ? (
                      <span lang="ar" dir="rtl" className="text-2xl font-bold leading-loose">
                        {opt}
                      </span>
                    ) : (
                      <span className="text-sm font-semibold leading-snug sm:text-base">
                        {opt}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* Petunjuk opsional */}
        {question.hint && (
          <div className="mt-5">
            {showHint ? (
              <p className="flex items-start gap-2 rounded-xl border border-brass/45 bg-brass/10 px-4 py-3 text-xs leading-relaxed text-lapis-deep sm:text-sm">
                <Lightbulb className="mt-0.5 h-4 w-4 shrink-0 text-brass-deep" strokeWidth={2} />
                <span>
                  <strong>Petunjuk:</strong> {question.hint}
                </span>
              </p>
            ) : (
              <button
                type="button"
                onClick={() => setShowHint(true)}
                className="inline-flex min-h-11 items-center gap-1.5 text-xs font-semibold text-brass-deep hover:text-lapis"
              >
                <Lightbulb className="h-4 w-4" strokeWidth={1.9} />
                Lihat petunjuk
              </button>
            )}
          </div>
        )}

        {/* Umpan Balik Langsung (Biru Lapis/Emas untuk Benar; Terakota lembut untuk Salah — NOL hijau) */}
        {feedback.status === "correct" && (
          <div
            role="status"
            aria-live="polite"
            className="mt-6 rounded-xl border border-brass bg-lapis p-5 text-parchment shadow-sm"
          >
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <CheckCircle2 className="h-6 w-6 shrink-0 text-brass" strokeWidth={2} />
                <div>
                  <p className="font-bold">Tepat sekali!</p>
                  <p className="text-xs text-parchment/85">
                    {feedback.rewarded
                      ? `+${feedback.energyGained} Energi ditambahkan ke akunmu.`
                      : "Soal ini sudah kamu kuasai sebelumnya. Ingin menambah Energi? Kirim PR Tulis Bebas di Papan Khat agar cair setelah dinilai guru."}
                  </p>
                </div>
              </div>

              {hasArabicText(question.answer) && (
                <p
                  lang="ar"
                  dir="rtl"
                  className="rounded-lg bg-lapis-deep/70 px-3.5 py-1 text-2xl font-bold leading-loose text-brass"
                >
                  {question.answer}
                </p>
              )}
            </div>
          </div>
        )}

        {feedback.status === "wrong" && (
          <div
            role="alert"
            className="mt-6 rounded-xl border border-terracotta/50 bg-terracotta/10 p-4 text-terracotta-deep"
          >
            <p className="text-sm font-bold">Belum tepat, coba periksa lagi ya.</p>
            <p className="mt-0.5 text-xs leading-relaxed">
              Perhatikan susunan huruf atau pola kalimatnya, atau buka petunjuk di atas.
            </p>
          </div>
        )}

        {/* Tombol Aksi Utama */}
        <div className="mt-7 flex flex-wrap items-center justify-between gap-3 border-t border-rule/80 pt-5">
          {index > 0 ? (
            <button
              type="button"
              onClick={() => goToQuestion(index - 1)}
              className="btn-paper"
            >
              Soal Sebelumnya
            </button>
          ) : (
            <span />
          )}

          {feedback.status === "correct" ? (
            <button type="button" onClick={handleNext} className="btn-terracotta">
              {index + 1 < questions.length ? "Soal Berikutnya" : "Lihat Ringkasan"}
              <ArrowRight className="h-4 w-4" strokeWidth={2.2} />
            </button>
          ) : (
            <button
              type="button"
              onClick={handleCheck}
              disabled={!canCheck}
              className="btn-terracotta"
            >
              Periksa Jawaban
            </button>
          )}
        </div>
      </div>
    </section>
  );
}
