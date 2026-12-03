"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowRight,
  Award,
  Check,
  Clock,
  Crown,
  LogOut,
  PauseCircle,
  PenLine,
  RotateCcw,
  Sparkles,
  Swords,
  Trophy,
  User,
  Users,
  X,
  Zap,
} from "lucide-react";
import AppShell from "@/components/AppShell";
import EnergyBadge from "@/components/EnergyBadge";
import GuideModal from "@/components/GuideModal";
import {
  drawNonRepeatingSentences,
  getSeenJisrCount,
  JISR_SENTENCES,
  type JisrSentence,
} from "@/data/jisr-sentences";
import { normalizeArabic } from "@/lib/arabic";
import {
  computeTeamStandings,
  enterGameRoomBreak,
  formatScoreId,
  formatTeamDisplayName,
  incrementRoomTeamScore,
  joinGameRoom,
  subscribeGameRoom,
  subscribeServerTimeOffset,
  TEAM_MAP,
  TEAMS,
  type GameRoom,
  type TeamId,
  type TeamMode,
} from "@/lib/realtime";
import { playCorrect, playSuccess, playTap, playWrong } from "@/lib/sfx";
import {
  GAME_ROUND_ENERGY_COST,
  markGuideSeen,
  refundEnergy,
  spendEnergy,
} from "@/lib/student";
import { useStudent } from "@/lib/useStudent";

type GameMode = "solo" | "class";

const STUDENT_ROOM_STORAGE_KEY = "alkuttab_student_room_code";
const PAID_ROUND_STORAGE_KEY = "alkuttab_jisr_paid_round";
const ROUND_SOLVED_STORAGE_KEY = "alkuttab_jisr_round_solved";

const SOLO_SPANS_PER_SESSION = 7;
const CLASS_MAX_SPANS_PER_ROUND = 10;
const AUTO_ADVANCE_MS = 1500;
const WRONG_PENALTY_MS = 2000;

interface Card {
  id: number;
  text: string;
}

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
  for (let t = 0; t < 8 && out.every((c, i) => c.text === words[i]); t++) {
    out = shuffle(base);
  }
  return out;
}

function formatCountdown(ms: number): string {
  const totalSec = Math.max(0, Math.ceil(ms / 1000));
  const m = Math.floor(totalSec / 60);
  const s = totalSec % 60;
  return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
}

function readStoredPaidRound(): string {
  if (typeof window === "undefined") return "";
  return window.sessionStorage.getItem(PAID_ROUND_STORAGE_KEY) ?? "";
}

function readStoredRoundSolved(ticketKey: string): number {
  if (typeof window === "undefined" || !ticketKey) return 0;
  try {
    const raw = window.sessionStorage.getItem(ROUND_SOLVED_STORAGE_KEY);
    if (!raw) return 0;
    const parsed = JSON.parse(raw) as { key?: string; count?: number };
    if (parsed.key === ticketKey && typeof parsed.count === "number") {
      return Math.max(0, Math.min(CLASS_MAX_SPANS_PER_ROUND, parsed.count));
    }
  } catch {
    // Abaikan
  }
  return 0;
}

function writeStoredRoundTicket(ticketKey: string, solvedCount: number): void {
  if (typeof window === "undefined") return;
  if (!ticketKey) {
    window.sessionStorage.removeItem(PAID_ROUND_STORAGE_KEY);
    window.sessionStorage.removeItem(ROUND_SOLVED_STORAGE_KEY);
    return;
  }
  window.sessionStorage.setItem(PAID_ROUND_STORAGE_KEY, ticketKey);
  window.sessionStorage.setItem(
    ROUND_SOLVED_STORAGE_KEY,
    JSON.stringify({ key: ticketKey, count: solvedCount })
  );
}

/**
 * Ilustrasi arsitektur jembatan batu pasir melengkung dengan ornamen Islami,
 * menampilkan progres proporsional 0 sampai `total` bentang (7 untuk Uji Mandiri,
 * 10 untuk Tantangan Kelas) dari kanan ke kiri mengikuti arah baca Arab.
 */
function BridgeArchitectureScene({
  built,
  total,
}: {
  built: number;
  total: number;
}) {
  const safeTotal = Math.max(1, total);
  const safeBuilt = Math.max(0, Math.min(built, safeTotal));
  const ratio = safeBuilt / safeTotal;

  // Titik lengkung Bezier kuadratik parapet: P0=(118,100), P1=(450,42), P2=(782,100)
  // Medali disusun dari kanan (t=1) ke kiri (t=0) mengikuti arah Arab RTL
  const medallions = Array.from({ length: safeTotal }, (_, idx) => {
    const t = safeTotal === 1 ? 0.5 : 1 - idx / (safeTotal - 1);
    const omt = 1 - t;
    const x = omt * omt * 118 + 2 * omt * t * 450 + t * t * 782;
    const y = omt * omt * 100 + 2 * omt * t * 42 + t * t * 100;
    return { idx, x, y, lit: idx < safeBuilt };
  });

  const rightArchLit = ratio >= 1 / 3;
  const centerArchLit = ratio >= 2 / 3;
  const leftArchLit = safeBuilt >= safeTotal;

  return (
    <svg
      viewBox="0 0 900 320"
      role="img"
      aria-label={`Jembatan batu pasir melengkung: ${safeBuilt} dari ${safeTotal} bentang selesai`}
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

      {/* Tepian Terakota Bertingkat (Kiri & Kanan) */}
      <polygon points="0,218 220,218 168,266 0,266" fill="url(#terracottaTop)" />
      <polygon points="0,266 168,266 154,288 0,288" fill="url(#terracottaStep)" />
      <polygon points="0,288 154,288 134,320 0,320" fill="#812F14" />
      <line x1="0" y1="266" x2="168" y2="266" stroke="#EE906F" strokeWidth="1.4" opacity="0.65" />
      <line x1="0" y1="288" x2="154" y2="288" stroke="#D8633C" strokeWidth="1.2" opacity="0.55" />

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

      {/* Kedalaman rongga lengkung utama & lengkung samping */}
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

      {/* Panel ornamen ukiran Islami pada spandrel */}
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

      {/* Parapet Melengkung & Jalur Progres Emas */}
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
        opacity="0.55"
      />

      {/* Bingkai 3 lengkungan menyala bertahap sesuai persentase bentang */}
      <path
        d="M692 224 C694 172 718 150 738 144 C758 150 784 172 786 224"
        fill="none"
        stroke={rightArchLit ? "#C9963B" : "#9A7642"}
        strokeWidth={rightArchLit ? "4" : "2"}
      />
      <path
        d="M230 224 C264 134 636 134 670 224"
        fill="none"
        stroke={centerArchLit ? "#C9963B" : "#9A7642"}
        strokeWidth={centerArchLit ? "4.5" : "2.4"}
      />
      <path
        d="M114 224 C116 172 142 150 162 144 C182 150 206 172 208 224"
        fill="none"
        stroke={leftArchLit ? "#C9963B" : "#9A7642"}
        strokeWidth={leftArchLit ? "4" : "2"}
      />

      {/* Pilar Ujung Kiri & Kanan */}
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

      {/* Garis cahaya emas di parapet saat seluruh bentang selesai */}
      {leftArchLit && (
        <path
          d="M84 106 Q450 43 816 106"
          fill="none"
          stroke="#C9963B"
          strokeWidth="3.5"
          strokeLinecap="round"
        />
      )}

      {/* Progres Proporsional 0..total Medali Batu Kunci Emas-Lapis di Sepanjang Parapet (RTL) */}
      {medallions.map((m) => (
        <g key={m.idx} opacity={m.lit ? 1 : 0.42}>
          <circle
            cx={m.x}
            cy={m.y}
            r={safeTotal >= 10 ? 8.5 : 10.5}
            fill={m.lit ? "#1B355C" : "#EFE3CC"}
            stroke="#C9963B"
            strokeWidth={m.lit ? "2.4" : "1.6"}
          />
          <path
            d={`M${m.x} ${m.y - 4.5} L${m.x + 1.6} ${m.y - 1.6} L${m.x + 4.5} ${m.y} L${m.x + 1.6} ${m.y + 1.6} L${m.x} ${m.y + 4.5} L${m.x - 1.6} ${m.y + 1.6} L${m.x - 4.5} ${m.y} L${m.x - 1.6} ${m.y - 1.6} Z`}
            fill={m.lit ? "#F2CF7E" : "#B68F56"}
          />
        </g>
      ))}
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
  const [serverOffsetMs, setServerOffsetMs] = useState(0);
  const [nowMs, setNowMs] = useState(() => Date.now());
  const [joining, setJoining] = useState(false);
  const [joinError, setJoinError] = useState<string | null>(null);
  const [pickingTeamId, setPickingTeamId] = useState<TeamId | null>(null);
  const [teamPickError, setTeamPickError] = useState<string | null>(null);
  const [refundNotice, setRefundNotice] = useState<string | null>(null);
  const [inspectTeamId, setInspectTeamId] = useState<TeamId>("lapis");
  const [bonusBanner, setBonusBanner] = useState<{
    id: number;
    teamName: string;
    teamColor: string;
    textOnBg: string;
    amount: number;
  } | null>(null);

  // Status sesi aktif (dipakai untuk Uji Mandiri 7 kalimat & Tantangan Kelas maks 10 kalimat)
  const [phase, setPhase] = useState<"intro" | "playing" | "done">("intro");
  const [spans, setSpans] = useState<JisrSentence[]>([]);
  const [spanIdx, setSpanIdx] = useState(0);
  const [cards, setCards] = useState<Card[]>([]);
  const [slots, setSlots] = useState<(number | null)[]>([]);
  const [status, setStatus] = useState<"idle" | "wrong" | "right">("idle");
  const [penaltyMsLeft, setPenaltyMsLeft] = useState(0);
  const [classSolvedInRound, setClassSolvedInRound] = useState(0);
  const [paidRoundKey, setPaidRoundKey] = useState("");
  const [seenCount, setSeenCount] = useState(0);

  const lastRoundKeyRef = useRef<string | null>(null);
  const scoredSpanRef = useRef<string | null>(null);
  const advanceTimerRef = useRef<number | null>(null);
  const penaltyIntervalRef = useRef<number | null>(null);
  const penaltyEndsAtRef = useRef<number>(0);
  const lastBonusIdRef = useRef<number | null>(null);
  const bonusTimerRef = useRef<number | null>(null);
  const fallbackBreakRoundRef = useRef<number | null>(null);
  const autoAssignKeyRef = useRef<string | null>(null);

  const clearPlayTimers = useCallback(() => {
    if (advanceTimerRef.current) {
      window.clearTimeout(advanceTimerRef.current);
      advanceTimerRef.current = null;
    }
    if (penaltyIntervalRef.current) {
      window.clearInterval(penaltyIntervalRef.current);
      penaltyIntervalRef.current = null;
    }
    penaltyEndsAtRef.current = 0;
    setPenaltyMsLeft(0);
  }, []);

  const loadSpan = useCallback(
    (list: JisrSentence[], idx: number) => {
      clearPlayTimers();
      setCards(makeCards(list[idx].words));
      setSlots(Array(list[idx].words.length).fill(null));
      setStatus("idle");
    },
    [clearPlayTimers]
  );

  useEffect(() => {
    if (loaded && !student) router.replace("/");
  }, [loaded, student, router]);

  useEffect(() => {
    if (typeof window === "undefined") return;
    setSeenCount(getSeenJisrCount());
    const savedCode = window.sessionStorage.getItem(STUDENT_ROOM_STORAGE_KEY);
    if (savedCode) {
      setJoinedCode(savedCode);
      setGameMode("class");
    }
    const storedTicket = readStoredPaidRound();
    if (storedTicket) {
      setPaidRoundKey(storedTicket);
      setClassSolvedInRound(readStoredRoundSolved(storedTicket));
    }
  }, []);

  useEffect(() => {
    return subscribeServerTimeOffset(setServerOffsetMs);
  }, []);

  useEffect(() => {
    return () => {
      clearPlayTimers();
      if (bonusTimerRef.current) window.clearTimeout(bonusTimerRef.current);
    };
  }, [clearPlayTimers]);

  // Berlangganan ruang kelas + tangani refund tiket bila ronde berhenti sebelum 1 bentang tuntas
  useEffect(() => {
    if (!joinedCode) {
      setRoom(null);
      return;
    }
    const unsub = subscribeGameRoom(joinedCode, (nextRoom, connected) => {
      if (!connected) return;
      setRoom(nextRoom);

      const nextRoundKey = nextRoom ? `${nextRoom.code}:${nextRoom.round}` : "";
      const activeTicket = readStoredPaidRound();

      if (activeTicket) {
        const ticketMatchesCurrent = Boolean(nextRoom && activeTicket === nextRoundKey);
        const roomStopped = !nextRoom || nextRoom.status !== "playing";

        if (!ticketMatchesCurrent || roomStopped) {
          const solved = readStoredRoundSolved(activeTicket);
          if (solved === 0) {
            refundEnergy(GAME_ROUND_ENERGY_COST);
            setRefundNotice(
              `Ronde berakhir sebelum bentang terselesaikan — +${GAME_ROUND_ENERGY_COST} Energi dikembalikan.`
            );
          }
          writeStoredRoundTicket("", 0);
          setPaidRoundKey("");
          setClassSolvedInRound(0);
          clearPlayTimers();
          setPhase("intro");
          setStatus("idle");
          scoredSpanRef.current = null;
        }
      }

      if (nextRoom && lastRoundKeyRef.current && nextRoundKey !== lastRoundKeyRef.current) {
        clearPlayTimers();
        setPhase("intro");
        setStatus("idle");
        scoredSpanRef.current = null;
        fallbackBreakRoundRef.current = null;
      }
      if (nextRoom) {
        lastRoundKeyRef.current = nextRoundKey;
      }
    });
    return unsub;
  }, [joinedCode, clearPlayTimers]);

  // Otomatis lanjutkan permainan Tantangan Kelas bila siswa refresh di tengah ronde yang sudah dibayar
  useEffect(() => {
    if (gameMode !== "class" || !room || room.status !== "playing" || !student) return;
    const myPlayerInRoom = room.players?.[student.studentId];
    if (!myPlayerInRoom) return;

    const currentKey = `${room.code}:${room.round}`;
    if (paidRoundKey !== currentKey) return;

    if (phase === "intro") {
      const solved = readStoredRoundSolved(currentKey);
      setClassSolvedInRound(solved);
      if (solved >= CLASS_MAX_SPANS_PER_ROUND) {
        setPhase("done");
        return;
      }
      const remainingToDraw = CLASS_MAX_SPANS_PER_ROUND - solved;
      const list = drawNonRepeatingSentences(remainingToDraw);
      setSeenCount(getSeenJisrCount());
      setSpans(list);
      setSpanIdx(0);
      loadSpan(list, 0);
      setPhase("playing");
    }
  }, [gameMode, room, student, paidRoundKey, phase, loadSpan]);

  // Sinkronkan tab tim rincian poin dengan tim siswa saat pertama kali bergabung
  useEffect(() => {
    if (!room || !student) return;
    const team = room.players?.[student.studentId]?.team;
    if (team) {
      setInspectTeamId(team);
    }
  }, [room?.code, student?.studentId, room?.players]);

  const remainingMs =
    room && room.status === "playing" && room.roundEndsAt
      ? Math.max(
          0,
          Math.min(
            room.roundDurationSec * 1000,
            room.roundEndsAt - (nowMs + serverOffsetMs)
          )
        )
      : 0;

  // Hitung mundur ronde Tantangan Kelas tersinkronisasi server
  useEffect(() => {
    if (!room || room.status !== "playing" || !room.roundEndsAt) {
      return;
    }

    let fallbackTimer: number | null = null;
    const tick = () => {
      const currentNow = Date.now();
      setNowMs(currentNow);
      const left = Math.max(0, (room.roundEndsAt ?? 0) - (currentNow + serverOffsetMs));

      if (left <= 0 && fallbackBreakRoundRef.current !== room.round) {
        fallbackBreakRoundRef.current = room.round;
        clearPlayTimers();
        // Fallback aman 1,5 detik bila layar guru sempat tertidur agar status tetap masuk `break`
        fallbackTimer = window.setTimeout(() => {
          void enterGameRoomBreak(room.code, room.round);
        }, 1500);
      }
    };

    tick();
    const id = window.setInterval(tick, 250);
    return () => {
      window.clearInterval(id);
      if (fallbackTimer) window.clearTimeout(fallbackTimer);
    };
  }, [room?.code, room?.status, room?.round, room?.roundEndsAt, serverOffsetMs, clearPlayTimers]);

  // Jika guru mengalihkan mode dari `manual` kembali ke `auto` saat siswa belum memilih kelompok,
  // otomatis gabungkan siswa secara seimbang agar tidak tertahan di layar pilih kelompok.
  useEffect(() => {
    if (
      gameMode !== "class" ||
      !room ||
      !student ||
      room.teamMode === "manual" ||
      room.players?.[student.studentId] ||
      joining ||
      pickingTeamId
    ) {
      return;
    }
    const key = `${room.code}:${student.studentId}`;
    if (autoAssignKeyRef.current === key) return;
    autoAssignKeyRef.current = key;

    void joinGameRoom(room.code, {
      studentId: student.studentId,
      name: student.name,
    }).then((res) => {
      if (res.ok && res.team) {
        setRoom(res.room);
        setInspectTeamId(res.team);
      }
    });
  }, [gameMode, room, student, joining, pickingTeamId]);

  // Spanduk perayaan saat guru memberi poin bonus (+1/+2)
  useEffect(() => {
    const notice = room?.lastBonusNotice;
    if (!notice) return;
    if (lastBonusIdRef.current === null) {
      lastBonusIdRef.current = notice.id;
      if (Date.now() - notice.at > 10_000) return;
    } else if (lastBonusIdRef.current === notice.id) {
      return;
    }

    lastBonusIdRef.current = notice.id;
    const meta = TEAM_MAP[notice.team];
    if (!meta) return;

    playSuccess();
    setBonusBanner({
      id: notice.id,
      teamName: formatTeamDisplayName(notice.team, room?.teamMode),
      teamColor: meta.color,
      textOnBg: meta.textOnBg,
      amount: notice.amount,
    });

    if (bonusTimerRef.current) window.clearTimeout(bonusTimerRef.current);
    bonusTimerRef.current = window.setTimeout(() => setBonusBanner(null), 5500);
  }, [room?.lastBonusNotice, room?.teamMode]);

  const standings = useMemo(() => (room ? computeTeamStandings(room) : []), [room]);

  if (!loaded || !student) {
    return <div className="min-h-svh" aria-busy="true" />;
  }

  const energy = student.energy;
  const canPlay = energy >= GAME_ROUND_ENERGY_COST;
  const myPlayer = room?.players?.[student.studentId];
  const myTeamId: TeamId | null = myPlayer?.team ?? null;
  const myTeamMeta = myTeamId ? TEAM_MAP[myTeamId] : null;
  const activeTeamMode: TeamMode = room?.teamMode === "manual" ? "manual" : "auto";
  const isManualMode = activeTeamMode === "manual";
  const inClassLobby = gameMode === "class";
  const needsInitialManualPick = Boolean(
    inClassLobby &&
      room &&
      !myTeamMeta &&
      isManualMode &&
      (room.status === "waiting" || room.status === "playing" || room.status === "break")
  );
  const isClassPlaying =
    inClassLobby && Boolean(room && myTeamId && room.status === "playing");
  const isTimeUp = isClassPlaying && room?.roundEndsAt !== null && remainingMs <= 0;
  const isTimerUrgent = isClassPlaying && remainingMs > 0 && remainingMs <= 15_000;
  const currentRoundKey = room ? `${room.code}:${room.round}` : "";
  const hasPaidCurrentRound = Boolean(
    isClassPlaying && currentRoundKey && paidRoundKey === currentRoundKey
  );

  const memberCountByTeam: Record<TeamId, number> = {
    lapis: 0,
    terakota: 0,
    emas: 0,
    plum: 0,
  };
  if (room?.players) {
    for (const p of Object.values(room.players)) {
      if (p?.team && memberCountByTeam[p.team] !== undefined) {
        memberCountByTeam[p.team] += 1;
      }
    }
  }

  const handleJoinRoom = async (e: React.FormEvent) => {
    e.preventDefault();
    if (joining) return;
    setJoining(true);
    setJoinError(null);
    setTeamPickError(null);
    try {
      const res = await joinGameRoom(roomInput, {
        studentId: student.studentId,
        name: student.name,
      });
      if (!res.ok) {
        setJoinError(res.error);
        return;
      }
      playTap();
      autoAssignKeyRef.current = null;
      lastBonusIdRef.current = res.room.lastBonusNotice?.id ?? null;
      lastRoundKeyRef.current = `${res.room.code}:${res.room.round}`;
      setJoinedCode(res.room.code);
      setRoom(res.room);
      if (res.team) {
        setInspectTeamId(res.team);
      }
      clearPlayTimers();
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

  const handleSelectManualTeam = async (targetTeamId: TeamId) => {
    if (!room || pickingTeamId) return;
    if (myTeamId === targetTeamId) return;
    if (myTeamId && room.status !== "waiting") return;

    setPickingTeamId(targetTeamId);
    setTeamPickError(null);
    try {
      const res = await joinGameRoom(
        room.code,
        {
          studentId: student.studentId,
          name: student.name,
        },
        targetTeamId
      );
      if (!res.ok) {
        setTeamPickError(res.error);
        return;
      }
      playTap();
      setRoom(res.room);
      if (res.team) {
        setInspectTeamId(res.team);
      }
    } finally {
      setPickingTeamId(null);
    }
  };

  const handleLeaveRoom = () => {
    clearPlayTimers();
    writeStoredRoundTicket("", 0);
    setPaidRoundKey("");
    setClassSolvedInRound(0);
    setJoinedCode("");
    setRoom(null);
    setRoomInput("");
    setJoinError(null);
    setTeamPickError(null);
    setBonusBanner(null);
    lastRoundKeyRef.current = null;
    scoredSpanRef.current = null;
    autoAssignKeyRef.current = null;
    setPhase("intro");
    setStatus("idle");
    if (typeof window !== "undefined") {
      window.sessionStorage.removeItem(STUDENT_ROOM_STORAGE_KEY);
    }
  };

  const switchGameMode = (next: GameMode) => {
    if (next === gameMode) return;
    playTap();
    clearPlayTimers();
    setGameMode(next);
    setPhase("intro");
    setStatus("idle");
    scoredSpanRef.current = null;
  };

  const startSoloSession = () => {
    const { ok } = spendEnergy(GAME_ROUND_ENERGY_COST);
    if (!ok) return;
    playTap();
    setRefundNotice(null);
    const list = drawNonRepeatingSentences(SOLO_SPANS_PER_SESSION);
    setSeenCount(getSeenJisrCount());
    setSpans(list);
    setSpanIdx(0);
    scoredSpanRef.current = null;
    loadSpan(list, 0);
    setPhase("playing");
  };

  const enterClassRound = () => {
    if (!room || !isClassPlaying || isTimeUp) return;
    const ticketKey = `${room.code}:${room.round}`;

    if (paidRoundKey !== ticketKey) {
      const { ok } = spendEnergy(GAME_ROUND_ENERGY_COST);
      if (!ok) return;
      writeStoredRoundTicket(ticketKey, 0);
      setPaidRoundKey(ticketKey);
      setClassSolvedInRound(0);
    }

    playTap();
    setRefundNotice(null);
    const alreadySolved = readStoredRoundSolved(ticketKey);
    if (alreadySolved >= CLASS_MAX_SPANS_PER_ROUND) {
      setPhase("done");
      return;
    }

    const list = drawNonRepeatingSentences(CLASS_MAX_SPANS_PER_ROUND - alreadySolved);
    setSeenCount(getSeenJisrCount());
    setSpans(list);
    setSpanIdx(0);
    scoredSpanRef.current = null;
    loadSpan(list, 0);
    setPhase("playing");
  };

  const sentence = spans[spanIdx];

  const advanceToNextSpan = () => {
    clearPlayTimers();
    if (spanIdx + 1 < spans.length) {
      const nextIdx = spanIdx + 1;
      setSpanIdx(nextIdx);
      loadSpan(spans, nextIdx);
    } else {
      playSuccess();
      setPhase("done");
    }
  };

  const triggerWrongPenalty = () => {
    if (penaltyIntervalRef.current) {
      window.clearInterval(penaltyIntervalRef.current);
    }
    const endsAt = Date.now() + WRONG_PENALTY_MS;
    penaltyEndsAtRef.current = endsAt;
    setPenaltyMsLeft(WRONG_PENALTY_MS);

    penaltyIntervalRef.current = window.setInterval(() => {
      const left = Math.max(0, penaltyEndsAtRef.current - Date.now());
      setPenaltyMsLeft(left);
      if (left <= 0 && penaltyIntervalRef.current) {
        window.clearInterval(penaltyIntervalRef.current);
        penaltyIntervalRef.current = null;
      }
    }, 100);
  };

  const handleCheckBridge = () => {
    if (
      !sentence ||
      slots.some((s) => s === null) ||
      status === "right" ||
      penaltyMsLeft > 0 ||
      isTimeUp
    ) {
      return;
    }

    const ok = slots.every(
      (id, i) =>
        id !== null &&
        normalizeArabic(cards.find((c) => c.id === id)!.text) ===
          normalizeArabic(sentence.words[i])
    );

    if (!ok) {
      setStatus("wrong");
      playWrong();
      triggerWrongPenalty();
      return;
    }

    setStatus("right");
    playCorrect();

    if (isClassPlaying && room && myTeamId) {
      const spanKey = `${room.code}:${room.round}:${sentence.id}:${spanIdx}`;
      if (scoredSpanRef.current !== spanKey) {
        scoredSpanRef.current = spanKey;
        const nextSolved = Math.min(
          CLASS_MAX_SPANS_PER_ROUND,
          classSolvedInRound + 1
        );
        setClassSolvedInRound(nextSolved);
        writeStoredRoundTicket(`${room.code}:${room.round}`, nextSolved);
        void incrementRoomTeamScore(room.code, myTeamId, student.studentId);
      }
    }

    // Lencana patternLabel tampil ~1,5 detik lalu otomatis lanjut ke kalimat berikutnya
    if (advanceTimerRef.current) window.clearTimeout(advanceTimerRef.current);
    advanceTimerRef.current = window.setTimeout(() => {
      advanceTimerRef.current = null;
      advanceToNextSpan();
    }, AUTO_ADVANCE_MS);
  };

  const tapCard = (id: number) => {
    if (status === "right" || isTimeUp || slots.includes(id)) return;
    const at = slots.indexOf(null);
    if (at === -1) return;
    playTap();
    const next = [...slots];
    next[at] = id;
    setSlots(next);
    setStatus("idle");
  };

  const tapSlot = (i: number) => {
    if (status === "right" || isTimeUp || slots[i] === null) return;
    playTap();
    const next = [...slots];
    next[i] = null;
    setSlots(next);
    setStatus("idle");
  };

  const resetSpan = () => {
    if (!sentence || status === "right" || isTimeUp) return;
    playTap();
    setSlots(Array(sentence.words.length).fill(null));
    setStatus("idle");
  };

  // Hitung progres bentang untuk ilustrasi jembatan SVG
  const soloBuilt =
    phase === "done"
      ? SOLO_SPANS_PER_SESSION
      : phase === "playing"
        ? spanIdx + (status === "right" ? 1 : 0)
        : 0;
  const classBuilt = classSolvedInRound;
  const bridgeBuilt = inClassLobby ? classBuilt : soloBuilt;
  const bridgeTotal = inClassLobby ? CLASS_MAX_SPANS_PER_ROUND : SOLO_SPANS_PER_SESSION;

  const classSentenceNumber = Math.min(
    CLASS_MAX_SPANS_PER_ROUND,
    classSolvedInRound + (status === "right" ? 0 : 1)
  );
  const allFilled = slots.length > 0 && slots.every((s) => s !== null);
  const hasAnyFilled = slots.some((s) => s !== null);
  const penaltySeconds = Math.ceil(penaltyMsLeft / 1000);

  const getKeystoneArchStyle = (idx: number, totalSlots: number) => {
    if (totalSlots < 2 || totalSlots > 4) return undefined;
    const mid = (totalSlots - 1) / 2;
    const offset = idx - mid;
    const rotateDeg = offset * -3.5;
    const dropPx = Math.abs(offset) * Math.abs(offset) * 5;
    return {
      ["--arch-transform" as string]: `translateY(${dropPx}px) rotate(${rotateDeg}deg)`,
    };
  };

  const showSoloGameplay = !inClassLobby;
  const showClassGameplay = isClassPlaying && hasPaidCurrentRound && !isTimeUp;
  const showInteractiveBridge =
    (showSoloGameplay && phase === "playing") ||
    (showClassGameplay && phase === "playing");

  // Data klasemen & kontribusi untuk fase `break` dan `final`
  const bestScore = standings[0]?.finalScore ?? 0;
  const bestSpans = standings[0]?.totalSpans ?? 0;
  const leaders =
    bestScore > 0 || bestSpans > 0
      ? standings.filter(
          (s) =>
            Math.abs(s.finalScore - bestScore) <= 1e-9 && s.totalSpans === bestSpans
        )
      : [];
  const myStanding = standings.find((s) => s.team.id === myTeamId) ?? null;
  const isMyTopContributor = Boolean(
    myStanding && myStanding.topContributorIds.includes(student.studentId)
  );
  const inspectedStanding =
    standings.find((s) => s.team.id === inspectTeamId) ?? standings[0] ?? null;

  return (
    <AppShell
      activeSection="game"
      onOpenGuide={() => setGuideOpen(true)}
      topRight={<EnergyBadge value={energy} />}
    >
      {/* Pemilih Mode di Bagian Atas: Uji Mandiri vs Tantangan Kelas */}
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

        {inClassLobby && room && (
          <div className="flex flex-wrap items-center gap-2">
            {myTeamMeta && (
              <span
                className="inline-flex items-center gap-2 rounded-full border border-black/10 px-3.5 py-1.5 text-xs font-bold shadow-xs"
                style={{
                  background: myTeamMeta.color,
                  color: myTeamMeta.textOnBg,
                }}
              >
                {formatTeamDisplayName(myTeamMeta.id, activeTeamMode)}
                {myPlayer && myPlayer.points > 0 ? ` · ${myPlayer.points} bentang` : ""}
              </span>
            )}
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

      {/* Spanduk Perayaan Bonus Poin Guru di HP Siswa */}
      {inClassLobby && bonusBanner && (
        <div
          key={bonusBanner.id}
          role="status"
          aria-live="polite"
          className="rise mb-4 flex items-center justify-between gap-3 rounded-2xl border-2 border-brass bg-ivory px-4 py-3 shadow-[var(--shadow-paper-lift)]"
        >
          <div className="flex items-center gap-3">
            <span
              className="grid h-9 w-9 shrink-0 place-items-center rounded-full border border-black/10"
              style={{
                background: bonusBanner.teamColor,
                color: bonusBanner.textOnBg,
              }}
            >
              <Sparkles className="h-4.5 w-4.5" strokeWidth={2.1} />
            </span>
            <p className="text-xs font-bold text-lapis sm:text-sm">
              {bonusBanner.teamName} meraih{" "}
              <span className="text-terracotta-deep">
                +{bonusBanner.amount} Poin Bonus
              </span>{" "}
              dari Guru!
            </p>
          </div>
          <button
            type="button"
            onClick={() => setBonusBanner(null)}
            aria-label="Tutup pemberitahuan bonus"
            className="grid h-8 w-8 shrink-0 place-items-center rounded-full text-ink-soft hover:bg-parchment-deep"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      )}

      <section
        aria-label="Arena Jisr Al-Kalam"
        className="rise paper overflow-hidden border-brass/55 bg-parchment/95 shadow-[var(--shadow-paper-lift)]"
      >
        {/* Pita Atas Arena: Progres / Timer + Kaligrafi جِسْرُ الْكَلَامِ */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-rule/70 bg-parchment/90 px-4 py-3 sm:px-7">
          <div className="flex flex-wrap items-center gap-2">
            {showSoloGameplay && phase === "playing" ? (
              <>
                <span className="inline-flex items-center rounded-full border border-brass/50 bg-ivory px-3.5 py-1 text-xs font-bold text-lapis tabular-nums sm:text-sm">
                  Bentang {spanIdx + 1} / {spans.length}
                </span>
                {sentence && (
                  <span className="rounded-full border border-rule bg-parchment px-2.5 py-1 text-[0.7rem] font-semibold text-brass-deep">
                    Tingkat {sentence.tier}
                  </span>
                )}
              </>
            ) : isClassPlaying && room ? (
              <>
                <span
                  aria-live="polite"
                  className={`inline-flex items-center gap-1.5 rounded-full border px-3.5 py-1 font-mono text-sm font-extrabold tabular-nums sm:text-base ${
                    isTimerUrgent
                      ? "border-terracotta bg-terracotta text-ivory"
                      : "border-brass bg-lapis text-brass"
                  }`}
                >
                  <Clock className="h-4 w-4 shrink-0" strokeWidth={2.2} />
                  {formatCountdown(remainingMs)}
                </span>
                {hasPaidCurrentRound && (
                  <span className="inline-flex items-center rounded-full border border-brass/50 bg-ivory px-3 py-1 text-xs font-bold text-lapis tabular-nums">
                    Kalimat {classSentenceNumber} / {CLASS_MAX_SPANS_PER_ROUND}
                  </span>
                )}
              </>
            ) : inClassLobby && room ? (
              <span className="inline-flex items-center gap-1.5 rounded-full border border-brass/50 bg-ivory px-3.5 py-1 text-xs font-semibold text-lapis">
                <Users className="h-3.5 w-3.5 text-brass-deep" />
                Ruang {room.code} · Ronde {room.round}
              </span>
            ) : (
              <span className="inline-flex items-center gap-1.5 rounded-full border border-brass/50 bg-ivory px-3.5 py-1 text-xs font-semibold text-ink-soft">
                <Zap className="h-3.5 w-3.5 text-brass-deep" fill="currentColor" />
                {SOLO_SPANS_PER_SESSION} Kalimat · {GAME_ROUND_ENERGY_COST} Energi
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

        {/* Strip Ringkas Skor Akhir 4 Tim saat Playing di Tantangan Kelas */}
        {inClassLobby && room && myTeamMeta && room.status === "playing" && (
          <div className="border-b border-rule/70 bg-ivory/85 px-4 py-2.5 sm:px-7">
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
              {standings.map((entry) => {
                const isMine = entry.team.id === myTeamMeta.id;
                return (
                  <div
                    key={entry.team.id}
                    className={`flex items-center justify-between rounded-xl border px-3 py-1.5 text-xs ${
                      isMine
                        ? "border-brass bg-parchment font-bold text-lapis"
                        : "border-rule/80 bg-ivory text-ink-soft"
                    }`}
                  >
                    <span className="inline-flex items-center gap-1.5">
                      <span className="text-[0.68rem] font-extrabold text-brass-deep tabular-nums">
                        #{entry.rank}
                      </span>
                      <span
                        aria-hidden
                        className="h-2.5 w-2.5 rounded-full"
                        style={{ background: entry.team.color }}
                      />
                      {entry.team.name}
                    </span>
                    <span className="font-extrabold text-lapis tabular-nums">
                      {formatScoreId(entry.finalScore)}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* Panggung Arsitektur Jembatan Batu Pasir + Overlay Slot Batu Kunci */}
        {(!inClassLobby ||
          !room ||
          !myTeamMeta ||
          room.status === "waiting" ||
          room.status === "playing") && (
          <div className="relative bg-[#FAF5EB]">
            <BridgeArchitectureScene
              built={
                inClassLobby && room?.status !== "playing" ? 0 : bridgeBuilt
              }
              total={bridgeTotal}
            />

            {showInteractiveBridge && sentence && (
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
                        disabled={!card || status === "right" || isTimeUp}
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
        )}

        {refundNotice && (
          <div
            role="status"
            aria-live="polite"
            className="mx-4 mt-4 flex items-center justify-between gap-2 rounded-xl border border-brass bg-brass/15 px-4 py-2.5 text-xs font-semibold text-lapis-deep sm:mx-8"
          >
            <span>{refundNotice}</span>
            <button
              type="button"
              onClick={() => setRefundNotice(null)}
              aria-label="Tutup pemberitahuan pengembalian Energi"
              className="grid h-7 w-7 shrink-0 place-items-center rounded-full hover:bg-brass/25"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
        )}

        {/* ── TANTANGAN KELAS: FORM GABUNG RUANG ── */}
        {inClassLobby && (!room || (!myTeamMeta && !needsInitialManualPick)) && (
          <div className="px-6 py-8 text-center sm:px-10 sm:py-10">
            <h2 className="text-xl font-bold text-lapis sm:text-2xl">
              Gabung Ruang Tantangan Kelas
            </h2>
            <p className="mx-auto mt-2 max-w-[48ch] text-sm leading-relaxed text-ink-soft sm:text-base">
              Masukkan 4 karakter kode ruang dari proyektor guru. Kamu akan otomatis masuk ke
              salah satu dari 4 tim: Lapis, Terakota, Emas, atau Plum.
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

        {/* ── TANTANGAN KELAS: PILIH KELOMPOK MANUAL (AWAL MASUK DI WAITING / LATE JOIN DI PLAYING) ── */}
        {needsInitialManualPick && room && (
          <div className="px-4 py-7 text-center sm:px-10 sm:py-10">
            {room.status !== "waiting" && (
              <span className="mb-3 inline-flex items-center gap-1.5 rounded-full border border-brass bg-lapis px-3.5 py-1 text-xs font-bold text-brass">
                <Clock className="h-3.5 w-3.5" />
                {room.status === "playing"
                  ? `Ronde ${room.round} Sedang Berlangsung`
                  : `Jeda Ronde ${room.round}`}
              </span>
            )}
            <h2 className="text-xl font-bold text-lapis sm:text-2xl">
              Pilih Kelompokmu (1–4)
            </h2>
            <p className="mx-auto mt-2 max-w-[48ch] text-sm leading-relaxed text-ink-soft">
              {room.status === "waiting"
                ? "Ketuk salah satu kartu kelompok di bawah sesuai arahan guru sebelum ronde dimulai."
                : "Ronde sudah dimulai. Pilih kelompokmu satu kali untuk langsung bergabung (pilihan langsung terkunci)."}
            </p>

            <div
              role="radiogroup"
              aria-label="Pilih Kelompok 1 sampai 4"
              className="mx-auto mt-5 grid max-w-md grid-cols-2 gap-3"
            >
              {TEAMS.map((t) => {
                const isPickingThis = pickingTeamId === t.id;
                return (
                  <button
                    key={t.id}
                    type="button"
                    role="radio"
                    aria-checked={false}
                    disabled={Boolean(pickingTeamId)}
                    onClick={() => void handleSelectManualTeam(t.id)}
                    style={{
                      borderColor: `${t.color}80`,
                    }}
                    className="group flex min-h-[4.75rem] flex-col items-start justify-between rounded-2xl border-2 bg-ivory px-3.5 py-3 text-left shadow-[var(--shadow-paper)] transition-all hover:-translate-y-0.5 hover:shadow-[var(--shadow-paper-lift)] active:translate-y-0 disabled:opacity-60"
                  >
                    <div className="flex w-full items-center justify-between gap-2">
                      <span
                        className="inline-flex items-center rounded-full px-2 py-0.5 text-[0.7rem] font-extrabold"
                        style={{
                          background: t.color,
                          color: t.textOnBg,
                        }}
                      >
                        Kelompok {t.groupNumber}
                      </span>
                      <span
                        aria-hidden
                        className="h-3 w-3 shrink-0 rounded-full border border-black/10"
                        style={{ background: t.color }}
                      />
                    </div>
                    <div className="mt-2">
                      <p className="text-sm font-extrabold text-lapis sm:text-base">
                        {isPickingThis ? "Masuk…" : `Tim ${t.name}`}
                      </p>
                      <p className="text-[0.72rem] font-medium text-ink-soft tabular-nums">
                        {memberCountByTeam[t.id]} siswa
                      </p>
                    </div>
                  </button>
                );
              })}
            </div>

            {teamPickError && (
              <p
                role="alert"
                className="mx-auto mt-4 max-w-md rounded-xl border border-terracotta/50 bg-terracotta/10 px-4 py-2.5 text-xs font-semibold text-terracotta-deep"
              >
                {teamPickError}
              </p>
            )}
          </div>
        )}

        {/* ── TANTANGAN KELAS FASE 1: WAITING ── */}
        {inClassLobby && room && myTeamMeta && room.status === "waiting" && (
          <div className="px-4 py-8 text-center sm:px-10 sm:py-10">
            <span
              className="inline-flex items-center gap-2 rounded-full border border-black/10 px-4 py-1.5 text-xs font-bold sm:text-sm"
              style={{
                background: myTeamMeta.color,
                color: myTeamMeta.textOnBg,
              }}
            >
              {isManualMode
                ? `Kamu di Kelompok ${myTeamMeta.groupNumber} · Tim ${myTeamMeta.name} — Menunggu guru memulai`
                : `Kamu bergabung di Tim ${myTeamMeta.name}`}
            </span>
            <h2 className="mt-4 text-xl font-bold text-lapis sm:text-2xl">
              Menunggu guru memulai Ronde {room.round}…
            </h2>

            {isManualMode && (
              <div className="mx-auto mt-5 max-w-md">
                <div
                  role="radiogroup"
                  aria-label="Ubah pilihan Kelompok 1 sampai 4 sebelum ronde dimulai"
                  className="grid grid-cols-2 gap-3"
                >
                  {TEAMS.map((t) => {
                    const isSelected = myTeamMeta.id === t.id;
                    const isPickingThis = pickingTeamId === t.id;
                    return (
                      <button
                        key={t.id}
                        type="button"
                        role="radio"
                        aria-checked={isSelected}
                        disabled={Boolean(pickingTeamId)}
                        onClick={() => void handleSelectManualTeam(t.id)}
                        style={
                          isSelected
                            ? {
                                background: t.color,
                                color: t.textOnBg,
                                borderColor: t.color,
                              }
                            : {
                                borderColor: `${t.color}66`,
                              }
                        }
                        className={`flex min-h-[4.75rem] flex-col items-start justify-between rounded-2xl border-2 px-3.5 py-3 text-left transition-all disabled:opacity-65 ${
                          isSelected
                            ? "shadow-[var(--shadow-paper-lift)] ring-2 ring-brass ring-offset-2 ring-offset-parchment"
                            : "bg-ivory shadow-[var(--shadow-paper)] hover:-translate-y-0.5 active:translate-y-0"
                        }`}
                      >
                        <div className="flex w-full items-center justify-between gap-2">
                          <span
                            className="inline-flex items-center rounded-full px-2 py-0.5 text-[0.7rem] font-extrabold"
                            style={
                              isSelected
                                ? {
                                    background: "rgba(255, 253, 249, 0.2)",
                                    color: t.textOnBg,
                                  }
                                : {
                                    background: t.color,
                                    color: t.textOnBg,
                                  }
                            }
                          >
                            Kelompok {t.groupNumber}
                          </span>
                          {isSelected ? (
                            <span
                              className="grid h-5 w-5 shrink-0 place-items-center rounded-full"
                              style={{
                                background: "rgba(255, 253, 249, 0.24)",
                                color: t.textOnBg,
                              }}
                            >
                              <Check className="h-3.5 w-3.5" strokeWidth={2.8} />
                            </span>
                          ) : (
                            <span
                              aria-hidden
                              className="h-3 w-3 shrink-0 rounded-full border border-black/10"
                              style={{ background: t.color }}
                            />
                          )}
                        </div>
                        <div className="mt-2">
                          <p
                            className={`text-sm font-extrabold sm:text-base ${
                              isSelected ? "" : "text-lapis"
                            }`}
                          >
                            {isPickingThis ? "Memindah…" : `Tim ${t.name}`}
                          </p>
                          <p
                            className={`text-[0.72rem] font-medium tabular-nums ${
                              isSelected ? "opacity-85" : "text-ink-soft"
                            }`}
                          >
                            {memberCountByTeam[t.id]} siswa
                          </p>
                        </div>
                      </button>
                    );
                  })}
                </div>
                <p className="mt-3 text-xs text-ink-soft">
                  Salah ketuk? Ketuk kelompok lain di atas sebelum guru memulai Ronde{" "}
                  {room.round}.
                </p>
                {teamPickError && (
                  <p
                    role="alert"
                    className="mt-3 rounded-xl border border-terracotta/50 bg-terracotta/10 px-4 py-2.5 text-xs font-semibold text-terracotta-deep"
                  >
                    {teamPickError}
                  </p>
                )}
              </div>
            )}

            <p className="mx-auto mt-3 max-w-[50ch] text-sm leading-relaxed text-ink-soft">
              Tiket masuk ronde hanya <strong>{GAME_ROUND_ENERGY_COST} Energi</strong> sekali
              untuk menyusun hingga <strong>{CLASS_MAX_SPANS_PER_ROUND} kalimat</strong>{" "}
              beruntun. Pemenang ditentukan secara adil dari skor rata-rata tim ditambah bonus
              guru.
            </p>
          </div>
        )}

        {/* ── TANTANGAN KELAS FASE 2: PLAYING (BELUM BAYAR TIKET RONDE INI) ── */}
        {isClassPlaying && room && myTeamMeta && !hasPaidCurrentRound && !isTimeUp && (
          <div className="px-6 py-8 text-center sm:px-10 sm:py-10">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-brass bg-lapis px-4 py-1 text-xs font-bold text-brass">
              <Clock className="h-3.5 w-3.5" />
              Ronde {room.round} Berlangsung · Sisa {formatCountdown(remainingMs)}
            </span>
            <h2 className="mt-4 text-xl font-bold text-lapis sm:text-2xl">
              {canPlay
                ? `Ayo bantu ${formatTeamDisplayName(myTeamMeta.id, activeTeamMode)}!`
                : "Energimu belum cukup untuk tiket ronde ini"}
            </h2>
            <p className="mx-auto mt-2 max-w-[52ch] text-sm leading-relaxed text-ink-soft sm:text-base">
              {canPlay
                ? `Bayar tiket masuk ${GAME_ROUND_ENERGY_COST} Energi sekali saja untuk menyusun hingga ${CLASS_MAX_SPANS_PER_ROUND} kalimat sebelum waktu habis. Energi otomatis kembali bila ronde berhenti sebelum kamu menyelesaikan 1 bentang.`
                : `Tiket masuk Ronde ${room.round} memerlukan ${GAME_ROUND_ENERGY_COST} Energi, sedangkan Energimu saat ini ${energy}. Kerjakan Kuis atau kirim PR Mode Tulis Bebas di Papan Khat.`}
            </p>
            <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
              {canPlay ? (
                <button type="button" onClick={enterClassRound} className="btn-terracotta">
                  Masuk Ronde {room.round}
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

        {/* ── TANTANGAN KELAS FASE 2: WAKTU HABIS (TRANSISI KE JEDA) ── */}
        {isClassPlaying && room && isTimeUp && (
          <div className="px-6 py-8 text-center sm:px-10 sm:py-10">
            <span className="inline-flex items-center gap-2 rounded-full border border-brass bg-brass/20 px-4 py-1.5 text-xs font-bold text-lapis-deep">
              <PauseCircle className="h-4 w-4 text-brass-deep" />
              Waktu Ronde {room.round} Habis (00:00)
            </span>
            <h2 className="mt-4 text-xl font-bold text-lapis sm:text-2xl">
              Menyiapkan klasemen jeda…
            </h2>
            <p className="mx-auto mt-2 max-w-[46ch] text-sm text-ink-soft">
              Permainan terkunci otomatis. Klasemen sementara akan segera tampil.
            </p>
          </div>
        )}

        {/* ── TANTANGAN KELAS FASE 2: TUNTAS 10/10 KALIMAT SEBELUM WAKTU HABIS ── */}
        {showClassGameplay && room && myTeamMeta && phase === "done" && (
          <div className="px-6 py-8 text-center sm:px-10 sm:py-10">
            <span className="mx-auto grid h-14 w-14 place-items-center rounded-full bg-lapis text-brass">
              <Check className="h-7 w-7" strokeWidth={2.5} />
            </span>
            <h2 className="mt-4 text-xl font-bold text-lapis sm:text-2xl">
              Seluruh {CLASS_MAX_SPANS_PER_ROUND} Kalimat Ronde {room.round} Tuntas!
            </h2>
            <p className="mx-auto mt-2 max-w-[50ch] text-sm leading-relaxed text-ink-soft">
              Luar biasa! Kamu telah menyumbang bentang maksimal untuk{" "}
              <strong className="text-lapis">
                {formatTeamDisplayName(myTeamMeta.id, activeTeamMode)}
              </strong>{" "}
              di ronde ini.
              Tunggu hitung mundur selesai ({formatCountdown(remainingMs)}) untuk melihat
              klasemen jeda.
            </p>
          </div>
        )}

        {/* ── TANTANGAN KELAS FASE 3 (BREAK) & FASE 4 (FINAL): KLASEMEN + TRANSPARANSI POIN PER SISWA ── */}
        {inClassLobby &&
          room &&
          myTeamMeta &&
          (room.status === "break" || room.status === "final") && (
            <div className="space-y-6 px-4 py-6 sm:px-8 sm:py-8">
              {/* Spanduk Status Jeda atau Panggung Juara Final */}
              <div
                className={`rounded-2xl border-2 p-5 text-center sm:p-6 ${
                  room.status === "final"
                    ? "border-brass bg-lapis text-parchment shadow-[var(--shadow-paper-lift)]"
                    : "border-brass/75 bg-ivory shadow-[var(--shadow-paper)]"
                }`}
              >
                {room.status === "final" ? (
                  <>
                    <span
                      className="mx-auto grid h-14 w-14 place-items-center rounded-full bg-brass text-lapis-deep"
                      style={{
                        boxShadow: "0 0 0 4px #1b355c, 0 0 0 5px #c9963b",
                      }}
                    >
                      <Trophy className="h-7 w-7" strokeWidth={2} />
                    </span>
                    <p className="mt-3 text-xs font-bold uppercase tracking-wider text-brass">
                      Pertandingan Selesai · {room.round} Ronde
                    </p>
                    <h2 className="mt-1 text-2xl font-bold sm:text-3xl">
                      {leaders.length > 0
                        ? `Juara Tantangan Kelas: ${leaders
                            .map((l) => formatTeamDisplayName(l.team.id, activeTeamMode))
                            .join(" & ")}`
                        : "Juara Tantangan Kelas"}
                    </h2>
                    {leaders.length > 0 && (
                      <p className="mt-1.5 text-sm text-parchment/85">
                        Skor Akhir{" "}
                        <strong className="text-brass">
                          {formatScoreId(leaders[0].finalScore)} poin
                        </strong>{" "}
                        (Rata-rata {formatScoreId(leaders[0].averageScore)} + Bonus Guru{" "}
                        {leaders[0].bonusPoints})
                      </p>
                    )}
                  </>
                ) : (
                  <>
                    <span className="inline-flex items-center gap-1.5 rounded-full border border-brass bg-brass/20 px-3.5 py-1 text-xs font-bold text-lapis-deep">
                      <PauseCircle className="h-3.5 w-3.5 text-brass-deep" />
                      Jeda Ronde {room.round} · Klasemen Sementara
                    </span>
                    <h2 className="mt-3 text-xl font-bold text-lapis sm:text-2xl">
                      {leaders.length > 0
                        ? `Pemimpin Sementara: ${leaders
                            .map((l) => formatTeamDisplayName(l.team.id, activeTeamMode))
                            .join(" & ")}`
                        : "Klasemen Sementara"}
                    </h2>
                    <p className="mx-auto mt-1 max-w-[50ch] text-xs text-ink-soft sm:text-sm">
                      Permainan dijeda. Dengarkan arahan guru sambil melihat klasemen adil dan
                      rincian poin seluruh peserta.
                    </p>
                  </>
                )}
              </div>

              {/* Kartu Kontribusi Pribadi Siswa */}
              {myPlayer && myStanding && (
                <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-brass/70 bg-[#FBF3E0] px-4 py-3.5 sm:px-5">
                  <div className="flex items-center gap-3">
                    <span
                      className="grid h-10 w-10 shrink-0 place-items-center rounded-full border border-black/10 text-sm font-extrabold"
                      style={{
                        background: myTeamMeta.color,
                        color: myTeamMeta.textOnBg,
                      }}
                    >
                      #{myStanding.rank}
                    </span>
                    <div>
                      <p className="text-xs font-semibold text-ink-soft">
                        Kontribusi Pribadimu ·{" "}
                        {formatTeamDisplayName(myTeamMeta.id, activeTeamMode)}
                      </p>
                      <p className="text-base font-extrabold text-lapis tabular-nums sm:text-lg">
                        Kontribusimu: {myPlayer.points} bentang
                      </p>
                    </div>
                  </div>
                  {isMyTopContributor && (
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-lapis px-3 py-1 text-xs font-bold text-brass">
                      <Award className="h-3.5 w-3.5" strokeWidth={2.2} />
                      Kontributor Teratas Tim
                    </span>
                  )}
                </div>
              )}

              {/* Klasemen 4 Tim berbasis Skor Akhir (Rata-rata + Bonus Guru) */}
              <div>
                <div className="mb-2.5 flex flex-wrap items-baseline justify-between gap-2">
                  <h3 className="text-sm font-bold text-lapis sm:text-base">
                    Klasemen 4 Tim (Skor Adil)
                  </h3>
                  <span className="text-[0.72rem] text-ink-soft">
                    Rata-rata bentang + Bonus Guru
                  </span>
                </div>

                <div className="grid gap-2.5 sm:grid-cols-2">
                  {standings.map((entry) => {
                    const isMine = entry.team.id === myTeamMeta.id;
                    const isFirst =
                      (bestScore > 0 || bestSpans > 0) &&
                      Math.abs(entry.finalScore - bestScore) <= 1e-9 &&
                      entry.totalSpans === bestSpans;
                    return (
                      <div
                        key={entry.team.id}
                        className={`rounded-xl border p-3.5 ${
                          isMine
                            ? "border-2 border-brass bg-ivory shadow-xs"
                            : "border-rule bg-parchment/60"
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2">
                          <div className="flex items-center gap-2">
                            <span
                              className={`inline-flex h-6 min-w-6 items-center justify-center rounded-full px-1.5 text-[0.7rem] font-extrabold tabular-nums ${
                                isFirst
                                  ? "bg-lapis text-brass"
                                  : "border border-rule bg-ivory text-ink-soft"
                              }`}
                            >
                              #{entry.rank}
                            </span>
                            <span
                              aria-hidden
                              className="h-3 w-3 rounded-full"
                              style={{ background: entry.team.color }}
                            />
                            <span className="text-sm font-bold text-lapis">
                              {formatTeamDisplayName(entry.team.id, activeTeamMode)}
                              {isMine ? " (Timmu)" : ""}
                            </span>
                            {isFirst && (
                              <Crown className="h-3.5 w-3.5 text-brass-deep" />
                            )}
                          </div>
                          <span className="text-base font-extrabold text-lapis tabular-nums">
                            {formatScoreId(entry.finalScore)}{" "}
                            <span className="text-[0.7rem] font-semibold text-ink-soft">
                              poin
                            </span>
                          </span>
                        </div>
                        <p className="mt-1.5 text-[0.72rem] text-ink-soft tabular-nums">
                          Rata-rata {formatScoreId(entry.averageScore)} + Bonus Guru{" "}
                          {entry.bonusPoints} · Total {entry.totalSpans} bentang (
                          {entry.memberCount} anggota)
                        </p>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Panel Transparansi Rincian Poin per Siswa (Bisa Memilih Tiap Tim) */}
              <div className="rounded-2xl border border-rule bg-ivory p-4 sm:p-5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h3 className="text-sm font-bold text-lapis sm:text-base">
                    Rincian Poin per Siswa
                  </h3>
                  <span className="text-[0.7rem] text-ink-soft">
                    Pilih tim untuk melihat kontribusi tiap anggota
                  </span>
                </div>

                <div
                  role="tablist"
                  aria-label="Pilih tim untuk rincian poin siswa"
                  className="mt-3 flex flex-wrap gap-1.5"
                >
                  {standings.map((entry) => {
                    const active = inspectedStanding?.team.id === entry.team.id;
                    return (
                      <button
                        key={entry.team.id}
                        type="button"
                        role="tab"
                        aria-selected={active}
                        onClick={() => {
                          playTap();
                          setInspectTeamId(entry.team.id);
                        }}
                        className={`inline-flex min-h-9 items-center gap-1.5 rounded-full border px-3 text-xs font-bold transition-colors ${
                          active
                            ? "border-lapis bg-lapis text-parchment"
                            : "border-rule bg-parchment text-ink-soft hover:border-brass hover:text-lapis"
                        }`}
                      >
                        <span
                          aria-hidden
                          className="h-2.5 w-2.5 rounded-full border border-white/30"
                          style={{ background: entry.team.color }}
                        />
                        {entry.team.name} ({entry.memberCount})
                      </button>
                    );
                  })}
                </div>

                {inspectedStanding && (
                  <div className="mt-3.5">
                    {inspectedStanding.members.length === 0 ? (
                      <p className="rounded-xl border border-dashed border-rule bg-parchment/50 py-4 text-center text-xs text-ink-soft">
                        Belum ada siswa di Tim {inspectedStanding.team.name}.
                      </p>
                    ) : (
                      <ul className="space-y-1.5">
                        {inspectedStanding.members.map((m) => {
                          const isMe = m.studentId === student.studentId;
                          const isTop = inspectedStanding.topContributorIds.includes(
                            m.studentId
                          );
                          return (
                            <li
                              key={m.studentId}
                              className={`flex items-center justify-between gap-2 rounded-xl border px-3 py-2 text-xs sm:text-sm ${
                                isMe
                                  ? "border-brass bg-[#FBF3E0] font-bold text-lapis"
                                  : "border-rule/80 bg-parchment/50 text-ink"
                              }`}
                            >
                              <span className="flex min-w-0 items-center gap-1.5">
                                <span className="truncate">
                                  {m.name}
                                  {isMe ? " (Kamu)" : ""}
                                </span>
                                {isTop && (
                                  <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-lapis px-2 py-0.5 text-[0.62rem] font-bold text-brass">
                                    <Award className="h-2.5 w-2.5" strokeWidth={2.2} />
                                    Teratas
                                  </span>
                                )}
                              </span>
                              <span className="shrink-0 font-bold text-lapis tabular-nums">
                                {m.points} bentang
                              </span>
                            </li>
                          );
                        })}
                      </ul>
                    )}
                  </div>
                )}
              </div>
            </div>
          )}

        {/* ── MODE UJI MANDIRI: INTRO ── */}
        {showSoloGameplay && phase === "intro" && (
          <div className="px-6 py-8 text-center sm:px-10 sm:py-10">
            <h2 className="text-xl font-bold text-lapis sm:text-2xl">
              {canPlay ? "Siap membangun 7 bentang jembatan?" : "Energimu belum cukup"}
            </h2>
            <p className="mx-auto mt-2 max-w-[52ch] text-sm leading-relaxed text-ink-soft sm:text-base">
              {canPlay
                ? `Susun ${SOLO_SPANS_PER_SESSION} kalimat acak dari bank ${JISR_SENTENCES.length} kalimat lintas bab tanpa pengulangan. Satu sesi Uji Mandiri memerlukan ${GAME_ROUND_ENERGY_COST} Energi.`
                : `Satu sesi memerlukan ${GAME_ROUND_ENERGY_COST} Energi, sedangkan Energimu saat ini ${energy}. Kerjakan Kuis atau kirim PR Mode Tulis Bebas di Papan Khat (Energi cair otomatis setelah dinilai guru).`}
            </p>
            {seenCount > 0 && (
              <p className="mt-2 text-xs font-semibold text-brass-deep tabular-nums">
                Dek kalimat anti-berulang: {seenCount} / {JISR_SENTENCES.length} kalimat sudah
                dijelajahi pada putaran ini
              </p>
            )}
            <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
              {canPlay ? (
                <button type="button" onClick={startSoloSession} className="btn-terracotta">
                  Mulai Uji Mandiri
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

        {/* ── INTERAKSI PENYUSUNAN KALIMAT (UJI MANDIRI 7 KALIMAT & TANTANGAN KELAS 10 KALIMAT) ── */}
        {showInteractiveBridge && sentence && (
          <div className="px-4 pb-8 pt-5 sm:px-8">
            <p className="text-center text-sm font-semibold text-lapis sm:text-base">
              Arti kalimat:{" "}
              <span className="font-bold text-ink">{sentence.translation}</span>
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
                      disabled={used || status === "right" || isTimeUp}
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
                <div>
                  <p className="text-sm font-bold">
                    Susunan jembatan belum tepat. Ketuk kata di lengkungan untuk menukarnya.
                  </p>
                  {penaltyMsLeft > 0 && (
                    <p className="mt-0.5 text-xs font-semibold tabular-nums">
                      Jeda cermat: tunggu {penaltySeconds} detik sebelum memeriksa kembali…
                    </p>
                  )}
                </div>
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
                className="rise mx-auto mt-5 flex max-w-2xl flex-wrap items-center justify-between gap-3 rounded-xl border border-brass bg-lapis px-5 py-3.5 text-parchment shadow-sm"
              >
                <div className="space-y-1">
                  <p className="flex items-center gap-2.5 font-bold">
                    <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-brass text-lapis-deep">
                      <Check className="h-4 w-4" strokeWidth={2.8} />
                    </span>
                    Bentang jembatan terpasang sempurna!
                  </p>
                  <div className="flex flex-wrap items-center gap-2 pl-10">
                    <span className="inline-flex items-center rounded-full border border-brass/70 bg-lapis-deep px-2.5 py-0.5 text-xs font-bold text-brass">
                      Pola: {sentence.patternLabel}
                    </span>
                    {isClassPlaying && myTeamMeta && (
                      <span className="text-xs font-semibold text-parchment/90">
                        +1 bentang untuk{" "}
                        {formatTeamDisplayName(myTeamMeta.id, activeTeamMode)}
                      </span>
                    )}
                  </div>
                </div>

                <button
                  type="button"
                  onClick={advanceToNextSpan}
                  className="btn-terracotta !min-h-10 !px-4 text-xs"
                >
                  {spanIdx + 1 >= spans.length ? "Selesai" : "Lanjut"}
                  <ArrowRight className="h-3.5 w-3.5" strokeWidth={2.2} />
                </button>
              </div>
            )}

            {status !== "right" && (
              <div className="mt-5 flex flex-wrap items-center justify-center gap-3">
                <button
                  type="button"
                  onClick={handleCheckBridge}
                  disabled={!allFilled || penaltyMsLeft > 0 || isTimeUp}
                  className="btn-terracotta min-w-56 tabular-nums"
                >
                  {penaltyMsLeft > 0
                    ? `Tunggu ${penaltySeconds} detik…`
                    : "Periksa Jembatan"}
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

        {/* ── MODE UJI MANDIRI: RINGKASAN SESI 7 KALIMAT ── */}
        {showSoloGameplay && phase === "done" && (
          <div className="px-6 py-8 text-center sm:px-10 sm:py-10">
            <span
              className="mx-auto grid h-16 w-16 place-items-center rounded-full bg-lapis text-brass"
              style={{
                boxShadow: "0 0 0 4px #faf5eb, 0 0 0 5px rgb(201 150 59 / 0.65)",
              }}
            >
              <Trophy className="h-8 w-8" strokeWidth={1.7} />
            </span>
            <h2 className="mt-5 text-xl font-bold text-lapis sm:text-2xl">
              Jembatan 7 Bentang Selesai Dibangun!
            </h2>
            <p className="mx-auto mt-2 max-w-[50ch] text-sm leading-relaxed text-ink-soft sm:text-base">
              Kamu menuntaskan <strong className="text-lapis">{spans.length} kalimat</strong>{" "}
              dengan tepat. Sisa Energimu saat ini{" "}
              <strong className="font-bold text-lapis">{energy}</strong>.
            </p>

            {/* Daftar Ringkas Pola yang Dikuasai di Sesi Ini */}
            <div className="mx-auto mt-5 flex max-w-xl flex-wrap justify-center gap-1.5">
              {Array.from(new Set(spans.map((s) => s.patternLabel))).map((label) => (
                <span
                  key={label}
                  className="rounded-full border border-brass/50 bg-ivory px-3 py-1 text-xs font-semibold text-lapis"
                >
                  {label}
                </span>
              ))}
            </div>

            <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
              {canPlay ? (
                <button type="button" onClick={startSoloSession} className="btn-terracotta">
                  Main 7 Kalimat Baru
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
              <button
                type="button"
                onClick={() => setPhase("intro")}
                className="btn-paper"
              >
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
