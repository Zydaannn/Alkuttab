"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowRight,
  Check,
  Crown,
  LogOut,
  PenLine,
  RotateCcw,
  Swords,
  User,
  Users,
  Zap,
} from "lucide-react";
import AppShell from "@/components/AppShell";
import EnergyBadge from "@/components/EnergyBadge";
import GuideModal from "@/components/GuideModal";
import { CHAPTERS } from "@/data/chapters";
import { normalizeArabic } from "@/lib/arabic";
import {
  incrementRoomTeamScore,
  joinGameRoom,
  subscribeGameRoom,
  TEAM_MAP,
  TEAMS,
  type GameRoom,
  type TeamId,
} from "@/lib/realtime";
import {
  GAME_ROUND_ENERGY_COST,
  markGuideSeen,
  refundEnergy,
  spendEnergy,
} from "@/lib/student";
import { playCorrect, playSuccess, playTap, playWrong } from "@/lib/sfx";
import { useStudent } from "@/lib/useStudent";

type GameMode = "solo" | "class";
const STUDENT_ROOM_STORAGE_KEY = "alkuttab_student_room_code";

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

/** Kumpulan kalimat 2–5 kata dari pola kalimat + mufrodat bab (Jumlah Ismiyah: هِوَايَتِي + hobi). */
const POOL: Sentence[] = [
  ...chapter.patterns
    .flatMap((p) =>
      p.examples.map((ex) => ({ words: splitSentence(ex.arabic), meaning: ex.meaning }))
    )
    .filter((s) => s.words.length >= 2 && s.words.length <= 5),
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

/**
 * Ilustrasi arsitektur jembatan batu pasir melengkung dengan ornamen Islami,
 * membentang di atas sungai biru lapis berlapis dan tepian terakota bertingkat.
 */
function BridgeArchitectureScene({
  built,
  total,
}: {
  built: number;
  total: number;
}) {
  return (
    <svg
      viewBox="0 0 900 320"
      role="img"
      aria-label={`Jembatan batu pasir melengkung: ${built} dari ${total} bentang selesai`}
      className="h-auto w-full select-none"
      preserveAspectRatio="xMidYMax slice"
    >
      <defs>
        <linearGradient id="skyParchment" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#FAF5EB" />
          <stop offset="100%" stopColor="#F3E8D4" />
        </linearGradient>

        <linearGradient id="lapisRiver" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#2E5790" />
          <stop offset="45%" stopColor="#1B355C" />
          <stop offset="100%" stopColor="#122440" />
        </linearGradient>

        <linearGradient id="sandstoneFace" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#F2E4C8" />
          <stop offset="55%" stopColor="#E4CBA0" />
          <stop offset="100%" stopColor="#CCA972" />
        </linearGradient>

        <linearGradient id="sandstoneParapet" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#F5EAD2" />
          <stop offset="100%" stopColor="#DEC292" />
        </linearGradient>

        <linearGradient id="vaultShadow" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#8E6C3E" />
          <stop offset="100%" stopColor="#654927" />
        </linearGradient>

        <linearGradient id="terracottaTop" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="#D8633C" />
          <stop offset="100%" stopColor="#C1512C" />
        </linearGradient>

        <linearGradient id="terracottaStep" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#B84B27" />
          <stop offset="100%" stopColor="#94381A" />
        </linearGradient>

        <pattern id="islamicFiligree" width="36" height="36" patternUnits="userSpaceOnUse">
          <path
            d="M18 2 L23 13 L34 18 L23 23 L18 34 L13 23 L2 18 L13 13 Z"
            fill="none"
            stroke="#B68F56"
            strokeWidth="0.9"
            strokeOpacity="0.45"
          />
          <circle
            cx="18"
            cy="18"
            r="6"
            fill="none"
            stroke="#B68F56"
            strokeWidth="0.7"
            strokeOpacity="0.35"
          />
        </pattern>
      </defs>

      {/* Latar langit perkamen + ornamen samar */}
      <rect width="900" height="320" fill="url(#skyParchment)" />
      <rect width="900" height="218" fill="url(#islamicFiligree)" opacity="0.22" />

      {/* Sungai Biru Lapis Berlapis */}
      <rect x="0" y="218" width="900" height="102" fill="url(#lapisRiver)" />
      {/* Lapisan gelombang sungai */}
      <path
        d="M120 236 Q260 230 450 237 T780 236 L820 264 Q600 258 450 266 T100 264 Z"
        fill="#264B80"
        opacity="0.55"
      />
      <path
        d="M90 276 Q300 270 460 278 T810 276 L840 304 Q600 296 450 306 T80 304 Z"
        fill="#162E52"
        opacity="0.7"
      />
      {[
        { x: 245, y: 244, w: 96 },
        { x: 430, y: 256, w: 120 },
        { x: 310, y: 288, w: 130 },
        { x: 525, y: 294, w: 100 },
      ].map((r, i) => (
        <path
          key={i}
          d={`M${r.x} ${r.y} Q${r.x + r.w * 0.25} ${r.y - 3} ${r.x + r.w * 0.5} ${r.y} T${r.x + r.w} ${r.y}`}
          fill="none"
          stroke="#9BB5D9"
          strokeOpacity="0.38"
          strokeWidth="1.6"
          strokeLinecap="round"
        />
      ))}

      {/* Tepian Terakota Bertingkat (Kiri) */}
      <polygon points="0,218 220,218 168,266 0,266" fill="url(#terracottaTop)" />
      <polygon points="0,266 168,266 154,288 0,288" fill="url(#terracottaStep)" />
      <polygon points="0,288 154,288 134,320 0,320" fill="#812F14" />
      <line x1="0" y1="266" x2="168" y2="266" stroke="#EE906F" strokeWidth="1.4" opacity="0.65" />
      <line x1="0" y1="288" x2="154" y2="288" stroke="#D8633C" strokeWidth="1.2" opacity="0.55" />

      {/* Tepian Terakota Bertingkat (Kanan) */}
      <polygon points="680,218 900,218 900,266 732,266" fill="url(#terracottaTop)" />
      <polygon points="732,266 900,266 900,288 746,288" fill="url(#terracottaStep)" />
      <polygon points="746,288 900,288 900,320 766,320" fill="#812F14" />
      <line x1="732" y1="266" x2="900" y2="266" stroke="#EE906F" strokeWidth="1.4" opacity="0.65" />
      <line x1="746" y1="288" x2="900" y2="288" stroke="#D8633C" strokeWidth="1.2" opacity="0.55" />

      {/* Bayangan lengkung jembatan di atas air */}
      <path
        d="M210 218 Q450 238 690 218 L665 232 Q450 248 235 232 Z"
        fill="#0E1D34"
        opacity="0.5"
      />

      {/* Kedalaman rongga lengkung utama & lengkung samping (vault stone) */}
      <path
        d="M218 228 C258 138 642 138 682 228 L664 228 C628 154 272 154 236 228 Z"
        fill="url(#vaultShadow)"
      />
      <path
        d="M114 224 C116 172 142 150 162 144 C182 150 206 172 208 224 L196 224 C194 182 178 164 162 158 C146 164 128 182 126 224 Z"
        fill="url(#vaultShadow)"
      />
      <path
        d="M692 224 C694 172 718 150 738 144 C758 150 784 172 786 224 L774 224 C772 182 754 164 738 158 C722 164 706 182 704 224 Z"
        fill="url(#vaultShadow)"
      />

      {/* Badan Utama Jembatan Batu Pasir Melengkung */}
      <path
        d="M84 114 Q450 52 816 114 L816 224 L786 224 C784 172 758 150 738 144 C718 150 694 172 692 224 L670 224 C636 134 264 134 230 224 L208 224 C206 172 182 150 162 144 C142 150 116 172 114 224 L84 224 Z"
        fill="url(#sandstoneFace)"
        stroke="#A4814C"
        strokeWidth="1.8"
      />

      {/* Panel ornamen ukiran Islami pada spandrel jembatan */}
      <path
        d="M236 146 Q335 112 450 105 Q565 112 664 146 L656 176 Q550 132 450 128 Q350 132 244 176 Z"
        fill="url(#islamicFiligree)"
        stroke="#B68F56"
        strokeWidth="1"
        opacity="0.7"
      />
      <path
        d="M110 130 L212 120 L212 206 C198 160 176 144 162 138 C146 144 124 160 110 206 Z"
        fill="url(#islamicFiligree)"
        opacity="0.55"
      />
      <path
        d="M688 120 L790 130 L790 206 C776 160 754 144 738 138 C724 144 702 160 688 206 Z"
        fill="url(#islamicFiligree)"
        opacity="0.55"
      />

      {/* Susunan Parapet Melengkung & Lis Batu Atas */}
      <path
        d="M84 96 Q450 32 816 96 L816 116 Q450 54 84 116 Z"
        fill="url(#sandstoneParapet)"
        stroke="#A4814C"
        strokeWidth="1.8"
      />
      <path
        d="M84 106 Q450 43 816 106"
        fill="none"
        stroke="#C9963B"
        strokeWidth="1.4"
        opacity="0.7"
      />

      {/* Bingkai lengkungan utama & samping */}
      <path
        d="M230 224 C264 134 636 134 670 224"
        fill="none"
        stroke="#9A7642"
        strokeWidth="2.4"
      />
      <path
        d="M114 224 C116 172 142 150 162 144 C182 150 206 172 208 224"
        fill="none"
        stroke="#9A7642"
        strokeWidth="2"
      />
      <path
        d="M692 224 C694 172 718 150 738 144 C758 150 784 172 786 224"
        fill="none"
        stroke="#9A7642"
        strokeWidth="2"
      />

      {/* Pilar Ujung Jembatan Kiri & Kanan */}
      <g>
        <rect x="66" y="92" width="38" height="136" fill="url(#sandstoneFace)" stroke="#A4814C" strokeWidth="1.8" />
        <rect x="60" y="84" width="50" height="10" rx="2" fill="url(#sandstoneParapet)" stroke="#A4814C" strokeWidth="1.6" />
        <line x1="72" y1="126" x2="98" y2="126" stroke="#B68F56" strokeWidth="1.2" />
        <line x1="72" y1="176" x2="98" y2="176" stroke="#B68F56" strokeWidth="1.2" />
      </g>
      <g>
        <rect x="796" y="92" width="38" height="136" fill="url(#sandstoneFace)" stroke="#A4814C" strokeWidth="1.8" />
        <rect x="790" y="84" width="50" height="10" rx="2" fill="url(#sandstoneParapet)" stroke="#A4814C" strokeWidth="1.6" />
        <line x1="802" y1="126" x2="828" y2="126" stroke="#B68F56" strokeWidth="1.2" />
        <line x1="802" y1="176" x2="828" y2="176" stroke="#B68F56" strokeWidth="1.2" />
      </g>

      {/* Progres Visual 3 Bentang Jembatan (menyala emas-lapis dari kanan ke kiri mengikuti arah Arab) */}
      {/* Bentang 1: Lengkungan Kanan */}
      <g opacity={built >= 1 ? 1 : 0.28}>
        <path
          d="M692 224 C694 172 718 150 738 144 C758 150 784 172 786 224"
          fill="none"
          stroke={built >= 1 ? "#C9963B" : "#9A7642"}
          strokeWidth={built >= 1 ? "4" : "2"}
        />
        <circle
          cx="738"
          cy="128"
          r="11"
          fill={built >= 1 ? "#1B355C" : "#EFE3CC"}
          stroke="#C9963B"
          strokeWidth="2.2"
        />
        <path
          d="M738 121 L740.5 125.5 L745 128 L740.5 130.5 L738 135 L735.5 130.5 L731 128 L735.5 125.5 Z"
          fill={built >= 1 ? "#F2CF7E" : "#B68F56"}
        />
      </g>

      {/* Bentang 2: Lengkungan Utama Tengah */}
      <g opacity={built >= 2 ? 1 : 0.28}>
        <path
          d="M230 224 C264 134 636 134 670 224"
          fill="none"
          stroke={built >= 2 ? "#C9963B" : "#9A7642"}
          strokeWidth={built >= 2 ? "4.5" : "2.4"}
        />
        <circle
          cx="450"
          cy="118"
          r="13"
          fill={built >= 2 ? "#1B355C" : "#EFE3CC"}
          stroke="#C9963B"
          strokeWidth="2.4"
        />
        <path
          d="M450 110 L453 115 L458 118 L453 121 L450 126 L447 121 L442 118 L447 115 Z"
          fill={built >= 2 ? "#F2CF7E" : "#B68F56"}
        />
      </g>

      {/* Bentang 3: Lengkungan Kiri + Lis Emas Penuh */}
      <g opacity={built >= 3 ? 1 : 0.28}>
        <path
          d="M114 224 C116 172 142 150 162 144 C182 150 206 172 208 224"
          fill="none"
          stroke={built >= 3 ? "#C9963B" : "#9A7642"}
          strokeWidth={built >= 3 ? "4" : "2"}
        />
        <circle
          cx="162"
          cy="128"
          r="11"
          fill={built >= 3 ? "#1B355C" : "#EFE3CC"}
          stroke="#C9963B"
          strokeWidth="2.2"
        />
        <path
          d="M162 121 L164.5 125.5 L169 128 L164.5 130.5 L162 135 L159.5 130.5 L155 128 L159.5 125.5 Z"
          fill={built >= 3 ? "#F2CF7E" : "#B68F56"}
        />
      </g>

      {/* Garis cahaya emas di parapet saat seluruh bentang selesai */}
      {built >= total && total > 0 && (
        <path
          d="M84 106 Q450 43 816 106"
          fill="none"
          stroke="#C9963B"
          strokeWidth="3.5"
          strokeLinecap="round"
        />
      )}
    </svg>
  );
}

export default function GamePage() {
  const router = useRouter();
  const { student, loaded } = useStudent();
  const [guideOpen, setGuideOpen] = useState(false);

  const [gameMode, setGameMode] = useState<GameMode>("solo");
  const [roomInput, setRoomInput] = useState("");
  const [joinedCode, setJoinedCode] = useState("");
  const [room, setRoom] = useState<GameRoom | null>(null);
  const [joining, setJoining] = useState(false);
  const [joinError, setJoinError] = useState<string | null>(null);
  const [refundNotice, setRefundNotice] = useState<string | null>(null);
  const lastRoundRef = useRef<number | null>(null);
  const scoredSpanRef = useRef<string | null>(null);
  const classTurnPaidRef = useRef(false);
  const classTurnSolvedRef = useRef(0);

  const [phase, setPhase] = useState<"intro" | "playing" | "done">("intro");
  const [spans, setSpans] = useState<Sentence[]>([]);
  const [spanIdx, setSpanIdx] = useState(0);
  const [cards, setCards] = useState<Card[]>([]);
  const [slots, setSlots] = useState<(number | null)[]>([]);
  const [status, setStatus] = useState<"idle" | "wrong" | "right">("idle");

  useEffect(() => {
    if (loaded && !student) router.replace("/");
  }, [loaded, student, router]);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const savedCode = window.sessionStorage.getItem(STUDENT_ROOM_STORAGE_KEY);
    if (savedCode) {
      setJoinedCode(savedCode);
      setGameMode("class");
    }
  }, []);

  useEffect(() => {
    if (!joinedCode) {
      setRoom(null);
      return;
    }
    const unsub = subscribeGameRoom(joinedCode, (nextRoom, connected) => {
      if (!connected) return;
      setRoom(nextRoom);

      const roundChanged =
        Boolean(nextRoom) &&
        lastRoundRef.current !== null &&
        nextRoom!.round !== lastRoundRef.current;
      const roomStopped = !nextRoom || nextRoom.status !== "playing";

      if ((roundChanged || roomStopped) && classTurnPaidRef.current) {
        if (classTurnSolvedRef.current === 0) {
          refundEnergy(GAME_ROUND_ENERGY_COST);
          setRefundNotice(
            `Ronde dihentikan guru sebelum bentang selesai — +${GAME_ROUND_ENERGY_COST} Energi dikembalikan.`
          );
        }
        classTurnPaidRef.current = false;
        classTurnSolvedRef.current = 0;
      }

      if (roundChanged) {
        setPhase("intro");
        setStatus("idle");
        scoredSpanRef.current = null;
      }
      if (nextRoom) {
        lastRoundRef.current = nextRoom.round;
      }
    });
    return unsub;
  }, [joinedCode]);

  if (!loaded || !student) {
    return <div className="min-h-svh" aria-busy="true" />;
  }

  const energy = student.energy;
  const canPlay = energy >= GAME_ROUND_ENERGY_COST;
  const myPlayer = room?.players?.[student.studentId];
  const myTeamId: TeamId | null = myPlayer?.team ?? null;
  const myTeamMeta = myTeamId ? TEAM_MAP[myTeamId] : null;
  const inClassLobby = gameMode === "class";
  const isClassReadyToPlay =
    inClassLobby && Boolean(room && myTeamId && room.status === "playing");

  const handleJoinRoom = async (e: React.FormEvent) => {
    e.preventDefault();
    if (joining) return;
    setJoining(true);
    setJoinError(null);
    try {
      const res = await joinGameRoom(roomInput, {
        studentId: student.studentId,
        name: student.name,
      });
      if (!res.ok) {
        setJoinError(res.error);
        return;
      }
      setJoinedCode(res.room.code);
      setRoom(res.room);
      lastRoundRef.current = res.room.round;
      setPhase("intro");
      setStatus("idle");
      scoredSpanRef.current = null;
      if (typeof window !== "undefined") {
        window.sessionStorage.setItem(STUDENT_ROOM_STORAGE_KEY, res.room.code);
      }
    } finally {
      setJoining(false);
    }
  };

  const handleLeaveRoom = () => {
    setJoinedCode("");
    setRoom(null);
    setRoomInput("");
    setJoinError(null);
    lastRoundRef.current = null;
    scoredSpanRef.current = null;
    setPhase("intro");
    setStatus("idle");
    if (typeof window !== "undefined") {
      window.sessionStorage.removeItem(STUDENT_ROOM_STORAGE_KEY);
    }
  };

  const switchGameMode = (next: GameMode) => {
    if (next === gameMode) return;
    setGameMode(next);
    setPhase("intro");
    setStatus("idle");
    scoredSpanRef.current = null;
  };

  const loadSpan = (list: Sentence[], idx: number) => {
    setCards(makeCards(list[idx].words));
    setSlots(Array(list[idx].words.length).fill(null));
    setStatus("idle");
  };

  const startRound = () => {
    const { ok } = spendEnergy(GAME_ROUND_ENERGY_COST);
    if (!ok) return;
    setRefundNotice(null);
    if (isClassReadyToPlay) {
      classTurnPaidRef.current = true;
      classTurnSolvedRef.current = 0;
    } else {
      classTurnPaidRef.current = false;
      classTurnSolvedRef.current = 0;
    }
    const list = shuffle(POOL).slice(0, SPANS_PER_ROUND);
    setSpans(list);
    setSpanIdx(0);
    scoredSpanRef.current = null;
    loadSpan(list, 0);
    setPhase("playing");
  };

  const sentence = spans[spanIdx];

  const handleCheckBridge = () => {
    if (!sentence || slots.some((s) => s === null) || status === "right") return;
    const ok = slots.every(
      (id, i) =>
        id !== null &&
        normalizeArabic(cards.find((c) => c.id === id)!.text) ===
          normalizeArabic(sentence.words[i])
    );
    setStatus(ok ? "right" : "wrong");
    if (ok) {
      playCorrect();
    } else {
      playWrong();
    }

    if (ok && isClassReadyToPlay && room && myTeamId) {
      const spanKey = `${room.code}:${room.round}:${spanIdx}:${sentence.words.join(" ")}`;
      if (scoredSpanRef.current !== spanKey) {
        scoredSpanRef.current = spanKey;
        classTurnSolvedRef.current += 1;
        void incrementRoomTeamScore(room.code, myTeamId, student.studentId);
      }
    }
  };

  const tapCard = (id: number) => {
    if (status === "right" || slots.includes(id)) return;
    const at = slots.indexOf(null);
    if (at === -1) return;
    playTap();
    const next = [...slots];
    next[at] = id;
    setSlots(next);
    setStatus("idle");
  };

  const tapSlot = (i: number) => {
    if (status === "right" || slots[i] === null) return;
    playTap();
    const next = [...slots];
    next[i] = null;
    setSlots(next);
    setStatus("idle");
  };

  const resetSpan = () => {
    if (!sentence) return;
    setSlots(Array(sentence.words.length).fill(null));
    setStatus("idle");
  };

  const advance = () => {
    if (spanIdx + 1 < spans.length) {
      setSpanIdx(spanIdx + 1);
      loadSpan(spans, spanIdx + 1);
    } else {
      classTurnPaidRef.current = false;
      classTurnSolvedRef.current = 0;
      playSuccess();
      setPhase("done");
    }
  };

  const built = phase === "done" ? spans.length : spanIdx + (status === "right" ? 1 : 0);
  const isLast = spanIdx + 1 >= spans.length;
  const allFilled = slots.length > 0 && slots.every((s) => s !== null);
  const hasAnyFilled = slots.some((s) => s !== null);

  // Sudut kemiringan lembut batu kunci mengikuti lengkung jembatan (hanya di layar sm+ agar rapi di HP)
  const getKeystoneArchStyle = (idx: number, totalSlots: number) => {
    if (totalSlots < 2 || totalSlots > 4) return undefined;
    const mid = (totalSlots - 1) / 2;
    const offset = idx - mid; // dalam RTL: index 0 di kanan
    const rotateDeg = offset * -3.5;
    const dropPx = Math.abs(offset) * Math.abs(offset) * 5;
    return {
      ["--arch-transform" as string]: `translateY(${dropPx}px) rotate(${rotateDeg}deg)`,
    };
  };

  const showGameplay = !inClassLobby || isClassReadyToPlay;

  return (
    <AppShell
      activeSection="game"
      onOpenGuide={() => setGuideOpen(true)}
      topRight={<EnergyBadge value={energy} />}
    >
      {/* Pemilih Mode di Bagian Atas: Latihan Solo vs Duel Kelas */}
      <div className="rise mb-4 flex flex-wrap items-center justify-between gap-3">
        <div
          role="radiogroup"
          aria-label="Mode permainan Jisr Al-Kalam"
          className="grid w-full grid-cols-2 rounded-2xl border border-rule bg-ivory p-1 shadow-[var(--shadow-paper)] sm:inline-flex sm:w-auto"
        >
          <button
            type="button"
            role="radio"
            aria-checked={gameMode === "solo"}
            onClick={() => switchGameMode("solo")}
            className={`inline-flex min-h-11 items-center justify-center gap-2 rounded-xl px-4 text-xs font-semibold transition-all sm:px-5 sm:text-sm ${
              gameMode === "solo"
                ? "bg-lapis text-parchment shadow-sm"
                : "text-ink-soft hover:text-lapis"
            }`}
          >
            <User className="h-4 w-4" strokeWidth={2} />
            Uji Mandiri
          </button>
          <button
            type="button"
            role="radio"
            aria-checked={gameMode === "class"}
            onClick={() => switchGameMode("class")}
            className={`inline-flex min-h-11 items-center justify-center gap-2 rounded-xl px-4 text-xs font-semibold transition-all sm:px-5 sm:text-sm ${
              gameMode === "class"
                ? "bg-lapis text-parchment shadow-sm"
                : "text-ink-soft hover:text-lapis"
            }`}
          >
            <Swords className="h-4 w-4" strokeWidth={2} />
            Tantangan Kelas
          </button>
        </div>

        {inClassLobby && room && myTeamMeta && (
          <div className="flex flex-wrap items-center gap-2">
            <span
              className="inline-flex items-center gap-2 rounded-full border border-black/10 px-3.5 py-1.5 text-xs font-bold shadow-xs"
              style={{
                background: myTeamMeta.color,
                color: myTeamMeta.textOnBg,
              }}
            >
              Tim {myTeamMeta.name}
              {myPlayer && myPlayer.points > 0 ? ` · +${myPlayer.points} poin` : ""}
            </span>
            <button
              type="button"
              onClick={handleLeaveRoom}
              className="inline-flex min-h-9 items-center gap-1.5 rounded-full border border-rule bg-ivory px-3 text-xs font-semibold text-ink-soft hover:border-terracotta hover:text-terracotta-deep"
            >
              <LogOut className="h-3.5 w-3.5" />
              Keluar ({room.code})
            </button>
          </div>
        )}
      </div>

      <section
        aria-label="Arena Jisr Al-Kalam"
        className="rise paper overflow-hidden border-brass/55 bg-parchment/95 shadow-[var(--shadow-paper-lift)]"
      >
        {/* Pita Atas Arena: Indikator Bentang + Kaligrafi جِسْرُ الكَلَامِ */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-rule/70 bg-parchment/90 px-4 py-3 sm:px-7">
          <div className="flex items-center gap-2.5">
            {showGameplay && phase === "playing" ? (
              <span className="inline-flex items-center rounded-full border border-brass/50 bg-ivory px-3.5 py-1 text-xs font-bold text-ink-soft tabular-nums sm:text-sm">
                Bentang {spanIdx + 1} / {spans.length}
              </span>
            ) : inClassLobby && room ? (
              <span className="inline-flex items-center gap-1.5 rounded-full border border-brass/50 bg-ivory px-3.5 py-1 text-xs font-semibold text-lapis">
                <Users className="h-3.5 w-3.5 text-brass-deep" />
                Ruang {room.code} · Ronde {room.round}
              </span>
            ) : (
              <span className="inline-flex items-center gap-1.5 rounded-full border border-brass/50 bg-ivory px-3.5 py-1 text-xs font-semibold text-ink-soft">
                <Zap className="h-3.5 w-3.5 text-brass-deep" fill="currentColor" />
                {SPANS_PER_ROUND} Bentang · {GAME_ROUND_ENERGY_COST} Energi
              </span>
            )}
          </div>

          <h1
            lang="ar"
            dir="rtl"
            className="font-calligraphy text-3xl font-bold leading-loose sm:text-4xl"
          >
            <span className="text-brass-deep">جِسْرُ</span>{" "}
            <span className="text-lapis">الْكَلَامِ</span>
          </h1>
        </div>

        {/* Strip Progres 4 Tim Realtime saat tergabung di Ruang Kelas */}
        {inClassLobby && room && myTeamMeta && (
          <div className="border-b border-rule/70 bg-ivory/80 px-4 py-2.5 sm:px-7">
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
              {TEAMS.map((t) => {
                const score = room.teams[t.id]?.score ?? 0;
                const isMine = t.id === myTeamMeta.id;
                return (
                  <div
                    key={t.id}
                    className={`flex items-center justify-between rounded-xl border px-3 py-1.5 text-xs ${
                      isMine
                        ? "border-brass bg-parchment font-bold text-lapis"
                        : "border-rule/80 bg-ivory text-ink-soft"
                    }`}
                  >
                    <span className="inline-flex items-center gap-1.5">
                      <span
                        aria-hidden
                        className="h-2.5 w-2.5 rounded-full"
                        style={{ background: t.color }}
                      />
                      {t.name}
                    </span>
                    <span className="font-extrabold text-lapis tabular-nums">
                      {score}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* Panggung Arsitektur Jembatan Batu Pasir + Slot Batu Kunci */}
        <div className="relative bg-[#FAF5EB]">
          <BridgeArchitectureScene
            built={!showGameplay || phase === "intro" ? 0 : built}
            total={!showGameplay || phase === "intro" ? SPANS_PER_ROUND : spans.length}
          />

          {/* Overlay Slot Batu Kunci Emas di atas lengkungan jembatan */}
          {showGameplay && phase === "playing" && sentence && (
            <div
              className={`pointer-events-none inset-x-0 flex flex-col items-center justify-start px-3 pb-3 sm:absolute sm:pb-0 ${
                slots.length >= 5 ? "pt-2 sm:top-[6%] sm:pt-0" : "pt-2 sm:top-[12%] sm:pt-0"
              }`}
            >
              <div
                dir="rtl"
                aria-label="Slot batu kunci jembatan"
                className={`pointer-events-auto flex flex-wrap items-center justify-center ${
                  slots.length >= 5 ? "gap-1.5 sm:gap-2" : "gap-2 sm:gap-3"
                }`}
              >
                {slots.map((id, i) => {
                  const card = id === null ? null : cards.find((c) => c.id === id)!;
                  const archStyle = getKeystoneArchStyle(i, slots.length);
                  const compactSlot = slots.length >= 5;

                  let tileCls =
                    "border-2 border-brass bg-gradient-to-b from-[#EDE0C4] to-[#D7BA8B] shadow-[inset_0_2px_6px_rgb(143_106_31/0.35),0_4px_10px_rgb(27_53_92/0.2)]";
                  if (card) {
                    if (status === "right") {
                      tileCls =
                        "border-2 border-brass bg-lapis text-parchment shadow-[0_0_0_3px_#C9963B,0_6px_14px_rgb(27_53_92/0.35)]";
                    } else if (status === "wrong") {
                      tileCls =
                        "border-2 border-terracotta bg-[#FDF1EC] text-terracotta-deep shadow-[0_0_0_3px_rgb(216_99_60/0.35),0_4px_10px_rgb(27_53_92/0.2)]";
                    } else {
                      tileCls =
                        "border-2 border-[#BFA374] bg-ivory text-lapis shadow-[0_0_0_3px_#DFC79E,0_4px_12px_rgb(27_53_92/0.24)] hover:-translate-y-0.5";
                    }
                  }

                  return (
                    <button
                      key={i}
                      type="button"
                      onClick={() => tapSlot(i)}
                      disabled={!card || status === "right"}
                      style={archStyle}
                      aria-label={
                        card
                          ? `Slot ${i + 1}: ${card.text}, ketuk untuk mengembalikan`
                          : `Slot ${i + 1} kosong`
                      }
                      className={`flex items-center justify-center rounded-xl py-1 transition-all ${
                        compactSlot
                          ? "min-h-12 min-w-[4.5rem] px-2.5 sm:min-h-14 sm:min-w-[5.5rem] sm:px-3"
                          : "min-h-14 min-w-[5.25rem] px-3.5 sm:min-h-[4rem] sm:min-w-[6.75rem] sm:px-4"
                      } ${archStyle ? "sm:[transform:var(--arch-transform)]" : ""} ${tileCls}`}
                    >
                      {card ? (
                        <span
                          lang="ar"
                          dir="rtl"
                          className={`font-bold leading-loose ${
                            compactSlot ? "text-2xl" : "text-2xl sm:text-[1.7rem]"
                          }`}
                        >
                          {card.text}
                        </span>
                      ) : (
                        <span className="h-2 w-2 rounded-full bg-brass/55" aria-hidden />
                      )}
                    </button>
                  );
                })}
              </div>
            </div>
          )}
        </div>

        {refundNotice && (
          <div
            role="status"
            aria-live="polite"
            className="mx-4 mt-4 rounded-xl border border-brass bg-brass/15 px-4 py-2.5 text-center text-xs font-semibold text-lapis-deep sm:mx-8"
          >
            {refundNotice}
          </div>
        )}

        {/* Bagian Bawah Sungai */}
        {inClassLobby && (!room || !myTeamMeta) && (
          <div className="px-6 py-8 text-center sm:px-10 sm:py-10">
            <h2 className="text-xl font-bold text-lapis sm:text-2xl">
              Gabung Ruang Duel Kelas
            </h2>
            <p className="mx-auto mt-2 max-w-[46ch] text-sm leading-relaxed text-ink-soft sm:text-base">
              Masukkan 4 karakter kode ruang yang ditampilkan guru di proyektor. Kamu akan
              otomatis masuk ke salah satu dari 4 tim: Lapis, Terakota, Emas, atau Plum.
            </p>

            <form
              onSubmit={handleJoinRoom}
              className="mx-auto mt-6 flex max-w-sm flex-col items-center gap-3 sm:flex-row"
            >
              <label htmlFor="room-code-input" className="sr-only">
                Kode ruang kelas
              </label>
              <input
                id="room-code-input"
                type="text"
                value={roomInput}
                onChange={(e) => setRoomInput(e.target.value.toUpperCase())}
                maxLength={6}
                placeholder="KODE"
                autoCapitalize="characters"
                className="h-13 w-full flex-1 rounded-xl border border-rule bg-ivory px-4 text-center font-mono text-2xl font-extrabold tracking-[0.25em] text-lapis uppercase outline-none focus:border-lapis focus:ring-2 focus:ring-lapis/20"
              />
              <button
                type="submit"
                disabled={joining || roomInput.trim().length < 4}
                className="btn-terracotta w-full shrink-0 sm:w-auto"
              >
                {joining ? "Masuk…" : "Gabung Ruang"}
              </button>
            </form>

            {joinError && (
              <p
                role="alert"
                className="mx-auto mt-3 max-w-md rounded-xl border border-terracotta/50 bg-terracotta/10 px-4 py-2.5 text-xs font-semibold text-terracotta-deep"
              >
                {joinError}
              </p>
            )}

            {joinedCode && !room && !joinError && (
              <p className="mt-3 text-xs text-ink-soft">
                Ruang <strong>{joinedCode}</strong> belum aktif atau sudah ditutup guru.{" "}
                <button
                  type="button"
                  onClick={handleLeaveRoom}
                  className="font-semibold text-terracotta-deep underline"
                >
                  Masukkan kode lain
                </button>
              </p>
            )}
          </div>
        )}

        {inClassLobby && room && myTeamMeta && room.status === "waiting" && (
          <div className="px-6 py-8 text-center sm:px-10 sm:py-10">
            <span
              className="inline-flex items-center gap-2 rounded-full border border-black/10 px-4 py-1.5 text-sm font-bold"
              style={{
                background: myTeamMeta.color,
                color: myTeamMeta.textOnBg,
              }}
            >
              Kamu bergabung di Tim {myTeamMeta.name}
            </span>
            <h2 className="mt-4 text-xl font-bold text-lapis sm:text-2xl">
              Menunggu guru memulai ronde…
            </h2>
            <p className="mx-auto mt-2 max-w-[48ch] text-sm leading-relaxed text-ink-soft">
              Bersiaplah! Begitu guru menekan <strong>Mulai Ronde</strong>, arena akan
              otomatis terbuka dan setiap kalimat benar langsung menyumbang poin untuk Tim{" "}
              {myTeamMeta.name}.
            </p>
          </div>
        )}

        {inClassLobby && room && myTeamMeta && room.status === "finished" && (() => {
          const best = Math.max(...TEAMS.map((t) => room.teams[t.id]?.score ?? 0));
          const winners = TEAMS.filter((t) => (room.teams[t.id]?.score ?? 0) === best);
          return (
            <div className="px-6 py-8 text-center sm:px-10 sm:py-10">
              <span className="mx-auto inline-flex items-center gap-2 rounded-full border border-brass bg-brass/20 px-4 py-1.5 text-xs font-bold text-lapis-deep">
                <Crown className="h-4 w-4 text-brass-deep" />
                Ronde {room.round} Selesai
              </span>
              <h2 className="mt-4 text-xl font-bold text-lapis sm:text-2xl">
                {best > 0
                  ? `Pemenang sementara: Tim ${winners.map((w) => w.name).join(" & ")}`
                  : "Ronde berakhir"}
              </h2>
              <p className="mx-auto mt-2 max-w-[48ch] text-sm text-ink-soft">
                Menunggu guru memulai ronde berikutnya atau mereset permainan.
              </p>
            </div>
          );
        })()}

        {showGameplay && phase === "intro" && (
          <div className="px-6 py-8 text-center sm:px-10 sm:py-10">
            <h2 className="text-xl font-bold text-lapis sm:text-2xl">
              {canPlay
                ? inClassLobby && myTeamMeta
                  ? `Siap bantu Tim ${myTeamMeta.name}?`
                  : "Siap membangun jembatan?"
                : "Energimu belum cukup"}
            </h2>
            <p className="mx-auto mt-2 max-w-[50ch] text-sm leading-relaxed text-ink-soft sm:text-base">
              {canPlay
                ? inClassLobby && myTeamMeta
                  ? `Susun kepingan kata Arab ke atas lengkungan batu pasir. Setiap bentang benar langsung menambah +1 poin untuk Tim ${myTeamMeta.name}.`
                  : `Susun kepingan kata Arab ke atas lengkungan batu pasir. Satu ronde berisi ${SPANS_PER_ROUND} bentang jembatan dan memakai ${GAME_ROUND_ENERGY_COST} Energi.`
                : `Satu ronde memerlukan ${GAME_ROUND_ENERGY_COST} Energi, sedangkan Energimu saat ini ${energy}. Kerjakan Kuis atau kirim PR Mode Tulis Bebas di Papan Khat (Energi cair otomatis setelah dinilai guru).`}
            </p>
            <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
              {canPlay ? (
                <button type="button" onClick={startRound} className="btn-terracotta">
                  Mulai Ronde
                  <span className="inline-flex items-center gap-1 rounded-full bg-black/15 px-2.5 py-0.5 text-xs">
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

        {showGameplay && phase === "playing" && sentence && (
          <div className="px-4 pb-8 pt-5 sm:px-8">
            <p className="text-center text-sm font-semibold text-lapis">
              Arti kalimat:{" "}
              <span className="font-bold text-ink">{sentence.meaning}</span>
            </p>

            {/* Baki Perkamen Pilihan Kartu Kata */}
            <div className="mx-auto mt-4 max-w-2xl rounded-2xl border border-[#D4BF9B] bg-[#EFE3CC]/90 p-3 shadow-inner sm:p-4">
              <div dir="rtl" className="flex flex-wrap justify-center gap-2.5">
                {cards.map((c) => {
                  const used = slots.includes(c.id);
                  return (
                    <button
                      key={c.id}
                      type="button"
                      onClick={() => tapCard(c.id)}
                      disabled={used || status === "right"}
                      className={`flex min-h-14 min-w-[5.25rem] items-center justify-center rounded-xl border px-4 py-1 transition-all sm:min-w-[6.5rem] ${
                        used
                          ? "border-[#D8C6A3]/60 bg-parchment/45 text-ink-soft/30 shadow-none"
                          : "border-[#D8C6A3] bg-ivory text-lapis shadow-[0_3px_0_#C8B189] hover:-translate-y-0.5 hover:border-brass active:translate-y-0.5 active:shadow-none"
                      }`}
                    >
                      <span lang="ar" dir="rtl" className="text-2xl font-bold leading-loose">
                        {c.text}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            {status === "wrong" && (
              <div
                role="alert"
                className="mx-auto mt-4 flex max-w-2xl flex-wrap items-center justify-between gap-3 rounded-xl border border-terracotta/50 bg-terracotta/10 px-4 py-3 text-terracotta-deep"
              >
                <p className="text-sm font-bold">
                  Susunan jembatan belum tepat. Ketuk kata di lengkungan untuk menukarnya.
                </p>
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
                className="mx-auto mt-5 flex max-w-2xl flex-wrap items-center justify-between gap-3 rounded-xl border border-brass bg-lapis px-5 py-3.5 text-parchment shadow-sm"
              >
                <div>
                  <p className="flex items-center gap-2.5 font-bold">
                    <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-brass text-lapis-deep">
                      <Check className="h-4 w-4" strokeWidth={2.8} />
                    </span>
                    Bentang jembatan terpasang sempurna.
                  </p>
                  {inClassLobby && myTeamMeta && (
                    <p className="mt-1 pl-10 text-xs font-semibold text-brass">
                      +1 poin langsung masuk ke Tim {myTeamMeta.name}!
                    </p>
                  )}
                </div>
                <button type="button" onClick={advance} className="btn-terracotta !min-h-11 !px-5">
                  {isLast ? "Selesaikan Jembatan" : "Bentang Berikutnya"}
                  <ArrowRight className="h-4 w-4" strokeWidth={2.2} />
                </button>
              </div>
            )}

            {status !== "right" && (
              <div className="mt-5 flex flex-wrap items-center justify-center gap-3">
                <button
                  type="button"
                  onClick={handleCheckBridge}
                  disabled={!allFilled}
                  className="btn-terracotta min-w-56"
                >
                  Periksa Jembatan
                </button>

                {hasAnyFilled && (
                  <button type="button" onClick={resetSpan} className="btn-paper">
                    <RotateCcw className="h-4 w-4" strokeWidth={1.9} />
                    Ulang
                  </button>
                )}
              </div>
            )}

            {status === "idle" && (
              <p className="mt-3 text-center text-xs text-ink-soft">
                Ketuk kartu di baki untuk menaruhnya di lengkungan jembatan, lalu tekan{" "}
                <strong className="font-semibold text-lapis">Periksa Jembatan</strong>.
              </p>
            )}
          </div>
        )}

        {showGameplay && phase === "done" && (
          <div className="px-6 py-8 text-center sm:px-10 sm:py-10">
            <h2 className="text-xl font-bold text-lapis sm:text-2xl">
              Jembatan selesai dibangun
            </h2>
            <p className="mx-auto mt-2 max-w-[48ch] text-sm leading-relaxed text-ink-soft sm:text-base">
              Kamu menyusun {spans.length} kalimat dengan benar. Energimu saat ini{" "}
              <strong className="font-bold text-lapis">{energy}</strong>.
            </p>
            <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
              {canPlay ? (
                <button type="button" onClick={startRound} className="btn-terracotta">
                  Main Lagi
                  <span className="inline-flex items-center gap-1 rounded-full bg-black/15 px-2.5 py-0.5 text-xs">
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
