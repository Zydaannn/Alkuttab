"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowRight, Check, PenLine, RotateCcw, Zap } from "lucide-react";
import AppShell from "@/components/AppShell";
import EnergyBadge from "@/components/EnergyBadge";
import GuideModal from "@/components/GuideModal";
import { CHAPTERS } from "@/data/chapters";
import { normalizeArabic } from "@/lib/arabic";
import { GAME_ROUND_ENERGY_COST, markGuideSeen, spendEnergy } from "@/lib/student";
import { useStudent } from "@/lib/useStudent";

interface Sentence {
  words: string[];
  meaning: string;
}
interface Card {
  id: number;
  text: string;
}

const SPANS_PER_ROUND = 3;

const chapter = CHAPTERS.find((c) => c.status === "active") ?? CHAPTERS[0];

function splitSentence(arabic: string): string[] {
  return arabic
    .replace(/[.،؟!]+$/u, "")
    .trim()
    .split(/\s+/);
}

/** Kumpulan kalimat dari pola kalimat + mufrodat bab (Jumlah Ismiyah: هِوَايَتِي + hobi). */
const POOL: Sentence[] = [
  ...chapter.patterns.flatMap((p) =>
    p.examples.map((ex) => ({ words: splitSentence(ex.arabic), meaning: ex.meaning }))
  ),
  ...chapter.mufrodat.map((m) => ({
    words: ["هِوَايَتِي", ...splitSentence(m.arabic)],
    meaning: `Hobiku adalah ${m.meaning.split("/")[0].trim().toLowerCase()}.`,
  })),
];

function shuffle<T>(arr: T[]): T[] {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

function makeCards(words: string[]): Card[] {
  const base = words.map((text, id) => ({ id, text }));
  let out = shuffle(base);
  for (let t = 0; t < 6 && out.every((c, i) => c.text === words[i]); t++) out = shuffle(base);
  return out;
}

/** Pemandangan jembatan batu pasir di atas sungai biru lapis. */
function BridgeScene({ built, current, total }: { built: number; current: number; total: number }) {
  const spanW = 112;
  const startX = 92;
  return (
    <svg
      viewBox="0 0 600 170"
      role="img"
      aria-label={`Jembatan: ${built} dari ${total} bentang selesai`}
      className="h-auto w-full"
    >
      <defs>
        <linearGradient id="river" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#2A4A7C" />
          <stop offset="1" stopColor="#122440" />
        </linearGradient>
        <linearGradient id="stone" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#ECD3A6" />
          <stop offset="1" stopColor="#D2AD72" />
        </linearGradient>
      </defs>
      <rect x="0" y="0" width="600" height="170" fill="#F3E7D0" />
      <rect x="0" y="92" width="600" height="78" fill="url(#river)" />
      {[0, 1, 2].map((i) => (
        <path
          key={i}
          d={`M${40 + i * 190} ${122 + (i % 2) * 14} q18 -8 36 0 t36 0 t36 0`}
          fill="none"
          stroke="#8FA9D1"
          strokeOpacity="0.45"
          strokeWidth="2"
          strokeLinecap="round"
        />
      ))}
      {/* tepi sungai */}
      <path d="M0 78 H92 V170 H0 Z" fill="url(#stone)" stroke="#B8925A" strokeWidth="1.5" />
      <path d={`M${startX + spanW * total} 78 H600 V170 H${startX + spanW * total} Z`} fill="url(#stone)" stroke="#B8925A" strokeWidth="1.5" />
      {Array.from({ length: total }).map((_, i) => {
        const x = startX + i * spanW;
        const done = i < built;
        const active = i === current && !done;
        return (
          <g key={i}>
            {done ? (
              <>
                <path
                  d={`M${x} 78 H${x + spanW} V100 H${x + spanW} Q${x + spanW / 2} 150 ${x} 100 Z`}
                  fill="url(#stone)"
                  stroke="#B8925A"
                  strokeWidth="1.5"
                />
                <path d={`M${x} 78 H${x + spanW}`} stroke="#8F6A1F" strokeWidth="3" />
                {[1, 2, 3].map((k) => (
                  <path key={k} d={`M${x + (spanW / 4) * k} 78 V90`} stroke="#B8925A" strokeWidth="1" />
                ))}
              </>
            ) : (
              <path
                d={`M${x} 78 H${x + spanW}`}
                stroke={active ? "#D8633C" : "#C9963B"}
                strokeWidth={active ? 4 : 2.5}
                strokeDasharray="7 7"
                strokeLinecap="round"
              />
            )}
          </g>
        );
      })}
    </svg>
  );
}

export default function GamePage() {
  const router = useRouter();
  const { student, loaded } = useStudent();
  const [guideOpen, setGuideOpen] = useState(false);

  const [phase, setPhase] = useState<"intro" | "playing" | "done">("intro");
  const [spans, setSpans] = useState<Sentence[]>([]);
  const [spanIdx, setSpanIdx] = useState(0);
  const [cards, setCards] = useState<Card[]>([]);
  const [slots, setSlots] = useState<(number | null)[]>([]);
  const [status, setStatus] = useState<"idle" | "wrong" | "right">("idle");

  useEffect(() => {
    if (loaded && !student) router.replace("/");
  }, [loaded, student, router]);

  if (!loaded || !student) {
    return <div className="min-h-svh" aria-busy="true" />;
  }

  const energy = student.energy;
  const canPlay = energy >= GAME_ROUND_ENERGY_COST;

  const loadSpan = (list: Sentence[], idx: number) => {
    setCards(makeCards(list[idx].words));
    setSlots(Array(list[idx].words.length).fill(null));
    setStatus("idle");
  };

  const startRound = () => {
    const { ok } = spendEnergy(GAME_ROUND_ENERGY_COST);
    if (!ok) return;
    const list = shuffle(POOL).slice(0, SPANS_PER_ROUND);
    setSpans(list);
    setSpanIdx(0);
    loadSpan(list, 0);
    setPhase("playing");
  };

  const sentence = spans[spanIdx];

  const check = (next: (number | null)[]) => {
    const ok = next.every(
      (id, i) =>
        id !== null &&
        normalizeArabic(cards.find((c) => c.id === id)!.text) ===
          normalizeArabic(sentence.words[i])
    );
    setStatus(ok ? "right" : "wrong");
  };

  const tapCard = (id: number) => {
    if (status === "right" || slots.includes(id)) return;
    const at = slots.indexOf(null);
    if (at === -1) return;
    const next = [...slots];
    next[at] = id;
    setSlots(next);
    if (next.every((s) => s !== null)) check(next);
    else setStatus("idle");
  };

  const tapSlot = (i: number) => {
    if (status === "right" || slots[i] === null) return;
    const next = [...slots];
    next[i] = null;
    setSlots(next);
    setStatus("idle");
  };

  const resetSpan = () => {
    setSlots(Array(sentence.words.length).fill(null));
    setStatus("idle");
  };

  const advance = () => {
    if (spanIdx + 1 < spans.length) {
      setSpanIdx(spanIdx + 1);
      loadSpan(spans, spanIdx + 1);
    } else {
      setPhase("done");
    }
  };

  const built = phase === "done" ? spans.length : spanIdx + (status === "right" ? 1 : 0);
  const isLast = spanIdx + 1 >= spans.length;

  return (
    <AppShell
      activeSection="game"
      onOpenGuide={() => setGuideOpen(true)}
      topRight={<EnergyBadge value={energy} />}
    >
      <header className="rise">
        <h1
          lang="ar"
          dir="rtl"
          className="font-calligraphy text-4xl font-bold leading-loose text-lapis sm:text-5xl"
        >
          جِسْرُ الكَلَامِ
        </h1>
        <p className="mt-1 max-w-[58ch] text-sm leading-relaxed text-ink-soft sm:text-base">
          Susun kata menjadi kalimat yang benar untuk menyelesaikan jembatan batu di atas sungai.
        </p>
        <div aria-hidden className="mt-4 h-px w-24 bg-brass" />
      </header>

      <section className="rise paper mt-8 overflow-hidden" style={{ animationDelay: "100ms" }}>
        <BridgeScene
          built={phase === "intro" ? 0 : built}
          current={spanIdx}
          total={phase === "intro" ? SPANS_PER_ROUND : spans.length}
        />

        {phase === "intro" && (
          <div className="px-6 py-8 text-center sm:px-10 sm:py-10">
            <h2 className="text-xl font-bold text-lapis sm:text-2xl">
              {canPlay ? "Siap membangun jembatan?" : "Energimu belum cukup"}
            </h2>
            <p className="mx-auto mt-2 max-w-[48ch] text-sm leading-relaxed text-ink-soft sm:text-base">
              {canPlay
                ? `Satu ronde berisi ${SPANS_PER_ROUND} bentang jembatan dan memakai ${GAME_ROUND_ENERGY_COST} Energi.`
                : `Satu ronde memerlukan ${GAME_ROUND_ENERGY_COST} Energi, sedangkan Energimu ${energy}. Tulis di Papan Khat untuk mengisi ulang +15 Energi.`}
            </p>
            <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
              {canPlay ? (
                <button type="button" onClick={startRound} className="btn-terracotta">
                  Mulai Ronde
                  <span className="inline-flex items-center gap-1 rounded-full bg-black/15 px-2 py-0.5 text-xs">
                    <Zap className="h-3 w-3" fill="currentColor" />−{GAME_ROUND_ENERGY_COST}
                  </span>
                </button>
              ) : (
                <Link href="/latihan?tab=papan-khat" className="btn-terracotta">
                  <PenLine className="h-4 w-4" strokeWidth={2} />
                  Isi Energi di Papan Khat
                </Link>
              )}
            </div>
          </div>
        )}

        {phase === "playing" && sentence && (
          <div className="px-4 pb-7 pt-5 sm:px-8">
            <div className="flex items-center justify-between text-xs font-semibold text-ink-soft">
              <span>
                Bentang {spanIdx + 1} dari {spans.length}
              </span>
              <span className="text-ink">Arti: {sentence.meaning}</span>
            </div>

            {/* Slot jembatan (tap untuk mengembalikan kartu) */}
            <div
              dir="rtl"
              aria-label="Slot jembatan"
              className="mt-4 flex flex-wrap justify-center gap-2 rounded-2xl border border-brass/50 p-4"
              style={{
                background:
                  "linear-gradient(180deg, #F6EBD3 0%, #F6EBD3 55%, #2A4A7C 55%, #122440 100%)",
              }}
            >
              {slots.map((id, i) => {
                const card = id === null ? null : cards.find((c) => c.id === id)!;
                return (
                  <button
                    key={i}
                    type="button"
                    onClick={() => tapSlot(i)}
                    disabled={!card || status === "right"}
                    aria-label={card ? `Slot ${i + 1}: ${card.text}, ketuk untuk mengembalikan` : `Slot ${i + 1} kosong`}
                    className={`flex min-h-14 min-w-16 items-center justify-center rounded-lg border-2 px-3 transition-all ${
                      card
                        ? status === "wrong"
                          ? "border-terracotta bg-gradient-to-b from-[#F2D9C8] to-[#E3B79C] text-lapis-deep"
                          : "border-[#B8925A] bg-gradient-to-b from-[#ECD3A6] to-[#D2AD72] text-lapis-deep shadow-[0_3px_0_#B8925A]"
                        : "border-dashed border-brass bg-parchment/80"
                    }`}
                  >
                    {card && (
                      <span lang="ar" dir="rtl" className="text-2xl font-bold leading-loose">
                        {card.text}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>

            {/* Bank kartu kata */}
            <div dir="rtl" className="mt-5 flex flex-wrap justify-center gap-2.5">
              {cards.map((c) => {
                const used = slots.includes(c.id);
                return (
                  <button
                    key={c.id}
                    type="button"
                    onClick={() => tapCard(c.id)}
                    disabled={used || status === "right"}
                    className={`flex min-h-14 min-w-16 items-center justify-center rounded-xl border px-4 transition-all ${
                      used
                        ? "border-rule bg-parchment/40 text-ink-soft/30"
                        : "border-rule bg-ivory text-lapis shadow-sm hover:-translate-y-0.5 hover:border-brass active:translate-y-0"
                    }`}
                  >
                    <span lang="ar" dir="rtl" className="text-2xl font-bold leading-loose">
                      {c.text}
                    </span>
                  </button>
                );
              })}
            </div>

            {status === "wrong" && (
              <div
                role="alert"
                className="mt-5 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-terracotta/50 bg-terracotta/10 px-4 py-3 text-terracotta-deep"
              >
                <p className="text-sm font-bold">Susunannya belum tepat. Ketuk kata untuk menukarnya.</p>
                <button type="button" onClick={resetSpan} className="btn-paper">
                  <RotateCcw className="h-4 w-4" />
                  Susun ulang
                </button>
              </div>
            )}

            {status === "right" && (
              <div
                role="status"
                aria-live="polite"
                className="mt-5 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-brass bg-lapis px-4 py-3 text-parchment"
              >
                <p className="flex items-center gap-2 font-bold">
                  <span className="grid h-8 w-8 place-items-center rounded-full bg-brass text-lapis-deep">
                    <Check className="h-4 w-4" strokeWidth={2.8} />
                  </span>
                  Bentang jembatan terpasang.
                </p>
                <button type="button" onClick={advance} className="btn-terracotta !min-h-11 !px-5">
                  {isLast ? "Selesaikan Jembatan" : "Bentang Berikutnya"}
                  <ArrowRight className="h-4 w-4" strokeWidth={2.2} />
                </button>
              </div>
            )}

            {status === "idle" && (
              <p className="mt-5 text-center text-xs text-ink-soft">
                Ketuk kartu kata untuk menaruhnya di jembatan. Ketuk lagi di jembatan untuk
                mengembalikannya.
              </p>
            )}
          </div>
        )}

        {phase === "done" && (
          <div className="px-6 py-8 text-center sm:px-10 sm:py-10">
            <h2 className="text-xl font-bold text-lapis sm:text-2xl">Jembatan selesai dibangun</h2>
            <p className="mx-auto mt-2 max-w-[48ch] text-sm leading-relaxed text-ink-soft sm:text-base">
              Kamu menyusun {spans.length} kalimat dengan benar. Energimu sekarang {energy}.
            </p>
            <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
              {canPlay ? (
                <button type="button" onClick={startRound} className="btn-terracotta">
                  Main Lagi
                  <span className="inline-flex items-center gap-1 rounded-full bg-black/15 px-2 py-0.5 text-xs">
                    <Zap className="h-3 w-3" fill="currentColor" />−{GAME_ROUND_ENERGY_COST}
                  </span>
                </button>
              ) : (
                <Link href="/latihan?tab=papan-khat" className="btn-terracotta">
                  <PenLine className="h-4 w-4" strokeWidth={2} />
                  Isi Energi di Papan Khat
                </Link>
              )}
              <button type="button" onClick={() => setPhase("intro")} className="btn-paper">
                Kembali
              </button>
            </div>
          </div>
        )}
      </section>

      <GuideModal
        open={guideOpen}
        onClose={() => {
          markGuideSeen();
          setGuideOpen(false);
        }}
      />
    </AppShell>
  );
}
