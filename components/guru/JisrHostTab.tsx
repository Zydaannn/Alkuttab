"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import {
  AlertTriangle,
  Award,
  Check,
  Clock,
  Copy,
  Crown,
  Flag,
  Lightbulb,
  PauseCircle,
  Play,
  Plus,
  PlusCircle,
  RefreshCw,
  RotateCcw,
  Sparkles,
  Swords,
  Trophy,
  Users,
  X,
} from "lucide-react";
import {
  computeTeamStandings,
  createGameRoom,
  enterGameRoomBreak,
  finalizeGameRoom,
  formatScoreId,
  formatTeamDisplayName,
  grantTeamBonusInRoom,
  moveJisrParticipantTeam,
  resetGameRoomMatch,
  setJisrTeamMode,
  startGameRoomRound,
  subscribeGameRoom,
  subscribeServerTimeOffset,
  TEAM_MAP,
  TEAMS,
  type GameRoom,
  type RoundDurationSec,
  type TeamId,
  type TeamMode,
} from "@/lib/realtime";
import { playSuccess, playTap } from "@/lib/sfx";

const TEACHER_ROOM_STORAGE_KEY = "alkuttab_teacher_room_code";

const DURATIONS: { sec: RoundDurationSec; label: string }[] = [
  { sec: 60, label: "60 detik" },
  { sec: 90, label: "90 detik" },
  { sec: 120, label: "120 detik" },
];

interface BreakIdea {
  title: string;
  tag: string;
  prompt: string;
  bonusTip: string;
}

const BREAK_IDEAS: BreakIdea[] = [
  {
    title: "Bedah Cepat Tarkib",
    tag: "30–60 detik",
    prompt:
      "Pilih 1 kalimat yang baru muncul di ronde tadi, lalu minta 1 perwakilan tim menyebutkan mana Fi'il, Fa'il, dan Maf'ul Bih-nya di depan kelas.",
    bonusTip: "Beri +1 atau +2 Bonus untuk tim yang menjawab tepat dan lantang.",
  },
  {
    title: "Jeda Isi Energi Papan Khat",
    tag: "2 menit",
    prompt:
      "Ajak siswa yang kehabisan Energi untuk membuka tab Papan Khat (Mode Tulis Bebas) dan menulis 1 kalimat cepat, lalu nilai langsung dari Ruang Guru.",
    bonusTip: "Sekalian gunakan tombol Cadangan Energi di Pantauan Live bila perlu.",
  },
  {
    title: "Tebak Makna Terbalik",
    tag: "45 detik",
    prompt:
      "Guru menyebutkan arti bahasa Indonesia (mis. 'Aku membaca di perpustakaan'), lalu tim tercepat mengangkat tangan dan melafalkan kalimat Arabnya.",
    bonusTip: "Hadiahkan +2 Bonus untuk tim dengan pelafalan dan harakat akhir paling tepat.",
  },
  {
    title: "Yel-Yel 1 Kalimat Arab",
    tag: "1 menit",
    prompt:
      "Minta satu tim meneriakkan 1 kalimat penyemangat singkat memakai pola إِنَّ (mis. إِنَّ الطَّالِبَ الْمُجْتَهِدَ نَاجِحٌ) secara serempak dan kompak.",
    bonusTip: "Beri +1 Bonus untuk kekompakan dan keberanian tim.",
  },
  {
    title: "Tantangan Spontan",
    tag: "1 menit",
    prompt:
      "Sebutkan 1 kosakata Bab 1 (mis. السِّبَاحَةُ atau كُرَةُ الْقَدَمِ), lalu tantang tim membuat kalimat baru dengan huruf كَيْ atau ثُمَّ secara lisan.",
    bonusTip: "Tim yang berhasil menyusun kalimat benar meraih +2 Bonus Guru.",
  },
];

function formatCountdown(ms: number): string {
  const totalSec = Math.max(0, Math.ceil(ms / 1000));
  const m = Math.floor(totalSec / 60);
  const s = totalSec % 60;
  return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
}

export default function JisrHostTab() {
  const [roomCode, setRoomCode] = useState<string>("");
  const [room, setRoom] = useState<GameRoom | null>(null);
  const [durationSec, setDurationSec] = useState<RoundDurationSec>(90);
  const [serverOffsetMs, setServerOffsetMs] = useState(0);
  const [nowMs, setNowMs] = useState(() => Date.now());
  const [busy, setBusy] = useState(false);
  const [teamModeBusy, setTeamModeBusy] = useState(false);
  const [movingStudentId, setMovingStudentId] = useState<string | null>(null);
  const [bonusBusyTeam, setBonusBusyTeam] = useState<TeamId | null>(null);
  const [copied, setCopied] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [confirmAction, setConfirmAction] = useState<null | "final" | "reset" | "new-room">(
    null
  );
  const [ideaIdx, setIdeaIdx] = useState(0);
  const [bonusBanner, setBonusBanner] = useState<{
    id: number;
    teamName: string;
    teamColor: string;
    textOnBg: string;
    amount: number;
  } | null>(null);

  const autoBreakRoundRef = useRef<number | null>(null);
  const lastBonusIdRef = useRef<number | null>(null);
  const bonusTimerRef = useRef<number | null>(null);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const saved = window.sessionStorage.getItem(TEACHER_ROOM_STORAGE_KEY);
    if (saved) setRoomCode(saved);
  }, []);

  useEffect(() => {
    return subscribeServerTimeOffset(setServerOffsetMs);
  }, []);

  useEffect(() => {
    if (!roomCode) {
      setRoom(null);
      return;
    }
    const unsub = subscribeGameRoom(roomCode, (nextRoom, connected) => {
      if (!connected) {
        setErrorMsg("Koneksi ke Firebase sedang terputus.");
        return;
      }
      setErrorMsg(null);
      setRoom(nextRoom);
      if (nextRoom && nextRoom.status !== "playing") {
        autoBreakRoundRef.current = null;
      }
    });
    return unsub;
  }, [roomCode]);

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

  // Hitung mundur ronde tersinkronisasi server + otomatis beralih ke fase `break` saat 00:00
  useEffect(() => {
    if (!room || room.status !== "playing" || !room.roundEndsAt) {
      return;
    }

    const tick = () => {
      const currentNow = Date.now();
      setNowMs(currentNow);
      const left = Math.max(0, (room.roundEndsAt ?? 0) - (currentNow + serverOffsetMs));

      if (left <= 0 && autoBreakRoundRef.current !== room.round) {
        autoBreakRoundRef.current = room.round;
        void enterGameRoomBreak(room.code, room.round);
      }
    };

    tick();
    const id = window.setInterval(tick, 250);
    return () => window.clearInterval(id);
  }, [room?.code, room?.status, room?.round, room?.roundEndsAt, serverOffsetMs]);

  // Spanduk perayaan singkat saat bonus poin guru diberikan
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

  useEffect(() => {
    return () => {
      if (bonusTimerRef.current) window.clearTimeout(bonusTimerRef.current);
    };
  }, []);

  const standings = useMemo(() => (room ? computeTeamStandings(room) : []), [room]);

  const handleCreateRoom = async () => {
    setBusy(true);
    setErrorMsg(null);
    try {
      const created = await createGameRoom(10);
      if (!created) {
        setErrorMsg(
          "Gagal membuat ruang permainan. Periksa koneksi internet atau konfigurasi Firebase."
        );
        return;
      }
      lastBonusIdRef.current = null;
      autoBreakRoundRef.current = null;
      setRoomCode(created.code);
      setRoom(created);
      if (typeof window !== "undefined") {
        window.sessionStorage.setItem(TEACHER_ROOM_STORAGE_KEY, created.code);
      }
    } finally {
      setBusy(false);
    }
  };

  const handleCopyCode = async () => {
    if (!room?.code || typeof navigator === "undefined" || !navigator.clipboard) {
      return;
    }
    try {
      await navigator.clipboard.writeText(room.code);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      // Abaikan bila izin clipboard ditolak
    }
  };

  const handleStartRound = async (nextRound: number) => {
    if (!room || busy) return;
    setBusy(true);
    setErrorMsg(null);
    try {
      autoBreakRoundRef.current = null;
      const ok = await startGameRoomRound(room.code, {
        round: nextRound,
        durationSec,
        serverTimeOffsetMs: serverOffsetMs,
      });
      if (!ok) {
        setErrorMsg("Gagal memulai ronde. Periksa koneksi internet lalu coba lagi.");
      } else {
        playTap();
      }
    } finally {
      setBusy(false);
    }
  };

  const handleEarlyBreak = async () => {
    if (!room || busy) return;
    setBusy(true);
    try {
      autoBreakRoundRef.current = room.round;
      await enterGameRoomBreak(room.code, room.round);
    } finally {
      setBusy(false);
    }
  };

  const handleFinalize = async () => {
    if (!room || busy) return;
    setBusy(true);
    try {
      const ok = await finalizeGameRoom(room.code);
      if (ok) playSuccess();
    } finally {
      setBusy(false);
    }
  };

  const handleResetMatch = async () => {
    if (!room || busy) return;
    setBusy(true);
    try {
      autoBreakRoundRef.current = null;
      lastBonusIdRef.current = null;
      setBonusBanner(null);
      await resetGameRoomMatch(room.code, room);
    } finally {
      setBusy(false);
    }
  };

  const handleGrantBonus = async (teamId: TeamId, amount: 1 | 2) => {
    if (!room || bonusBusyTeam || busy) return;
    setBonusBusyTeam(teamId);
    try {
      await grantTeamBonusInRoom(room.code, teamId, amount);
    } finally {
      setBonusBusyTeam(null);
    }
  };

  const handleSetTeamMode = async (nextMode: TeamMode) => {
    if (!room || room.status !== "waiting" || teamModeBusy || busy) return;
    const currentMode: TeamMode = room.teamMode === "manual" ? "manual" : "auto";
    if (currentMode === nextMode) return;
    setTeamModeBusy(true);
    setErrorMsg(null);
    try {
      const ok = await setJisrTeamMode(room.code, nextMode);
      if (ok) {
        playTap();
      } else {
        setErrorMsg("Mode tim hanya dapat diubah sebelum ronde dimulai.");
      }
    } finally {
      setTeamModeBusy(false);
    }
  };

  const handleMoveParticipant = async (studentId: string, targetTeamId: TeamId) => {
    if (!room || room.status !== "waiting" || movingStudentId || busy) return;
    setMovingStudentId(studentId);
    setErrorMsg(null);
    try {
      const ok = await moveJisrParticipantTeam(room.code, studentId, targetTeamId);
      if (ok) {
        playTap();
      } else {
        setErrorMsg("Gagal memindahkan siswa. Pastikan permainan masih di lobi tunggu.");
      }
    } finally {
      setMovingStudentId(null);
    }
  };

  if (!roomCode || !room) {
    return (
      <div className="mx-auto flex max-w-lg flex-col items-center py-8 text-center">
        <span
          className="grid h-16 w-16 place-items-center rounded-full text-lapis"
          style={{
            background: "radial-gradient(circle at 35% 30%, #fffaf0, #f1e2c4)",
            boxShadow:
              "0 0 0 1px rgb(201 150 59 / 0.55), 0 0 0 5px #faf5eb, 0 0 0 6px rgb(201 150 59 / 0.28)",
          }}
        >
          <Swords className="h-7 w-7" strokeWidth={1.6} />
        </span>

        <h2 className="mt-6 text-xl font-bold text-lapis">
          Siap Memimpin Tantangan Kelas Jisr Al-Kalam
        </h2>
        <p className="mt-2 text-sm text-ink-soft">
          Buat kode ruang agar siswa bergabung dari HP masing-masing, terbagi rata ke 4 tim,
          dan bertanding dengan timer otomatis serta skor rata-rata yang adil.
        </p>

        <ul className="mt-5 flex flex-wrap justify-center gap-2" aria-label="Warna empat tim">
          {TEAMS.map((t) => (
            <li
              key={t.id}
              className="inline-flex items-center gap-2 rounded-full border border-rule bg-parchment px-3 py-1.5 text-sm font-medium text-ink"
            >
              <span
                aria-hidden
                className="h-3 w-3 rounded-full"
                style={{ background: t.color }}
              />
              {t.name}
            </li>
          ))}
        </ul>

        {errorMsg && (
          <p
            role="alert"
            className="mt-4 rounded-xl border border-terracotta/50 bg-terracotta/10 px-4 py-2.5 text-xs font-semibold text-terracotta-deep"
          >
            {errorMsg}
          </p>
        )}

        <button
          type="button"
          onClick={handleCreateRoom}
          disabled={busy}
          className="btn-terracotta mt-7"
        >
          <PlusCircle className="h-4 w-4" strokeWidth={2} />
          {busy ? "Membuat Ruang…" : "Buat Kode Ruang"}
        </button>
      </div>
    );
  }

  const playersCount = Object.keys(room.players ?? {}).length;
  const activeTeamMode: TeamMode = room.teamMode === "manual" ? "manual" : "auto";
  const maxFinalScore = Math.max(2, ...standings.map((s) => s.finalScore));
  const bestScore = standings[0]?.finalScore ?? 0;
  const bestSpans = standings[0]?.totalSpans ?? 0;
  const champions =
    bestScore > 0 || bestSpans > 0
      ? standings.filter(
          (s) =>
            Math.abs(s.finalScore - bestScore) <= 1e-9 && s.totalSpans === bestSpans
        )
      : [];

  const statusLabel =
    room.status === "playing"
      ? "Ronde Berlangsung"
      : room.status === "break"
        ? `Jeda Ronde ${room.round}`
        : room.status === "final"
          ? "Pertandingan Selesai (Final)"
          : "Menunggu Dimulai";

  const isTimerUrgent = room.status === "playing" && remainingMs > 0 && remainingMs <= 15_000;
  const currentIdea = BREAK_IDEAS[ideaIdx % BREAK_IDEAS.length];

  return (
    <div className="space-y-6">
      {/* Papan Kontrol Proyektor (4 Fase) */}
      <div className="rounded-2xl border border-brass/70 bg-lapis p-5 text-parchment shadow-[var(--shadow-paper)] sm:p-7">
        <div className="flex flex-wrap items-start justify-between gap-5">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="rounded-full border border-brass/60 bg-lapis-deep px-3 py-0.5 text-xs font-bold text-brass">
                Ronde {room.round}
              </span>
              <span className="rounded-full bg-parchment/15 px-3 py-0.5 text-xs font-semibold text-parchment">
                {statusLabel}
              </span>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-parchment/15 px-3 py-0.5 text-xs font-semibold text-parchment tabular-nums">
                <Users className="h-3.5 w-3.5 text-brass" />
                {playersCount} siswa bergabung
              </span>
              {activeTeamMode === "manual" && (
                <span className="rounded-full border border-brass/50 bg-brass/20 px-3 py-0.5 text-xs font-bold text-brass">
                  Pilih Kelompok (1–4)
                </span>
              )}
            </div>

            <p className="mt-3 text-xs font-medium uppercase tracking-wider text-parchment/75">
              Kode Ruang Kelas (Bagikan ke Siswa)
            </p>
            <div className="mt-1 flex flex-wrap items-center gap-3">
              <span className="font-mono text-4xl font-extrabold tracking-[0.28em] text-brass sm:text-5xl">
                {room.code}
              </span>
              <button
                type="button"
                onClick={handleCopyCode}
                className="inline-flex min-h-10 items-center gap-1.5 rounded-full border border-brass/50 bg-lapis-deep/80 px-3.5 text-xs font-semibold text-parchment transition-colors hover:border-brass"
              >
                {copied ? (
                  <>
                    <Check className="h-3.5 w-3.5 text-brass" />
                    Tersalin
                  </>
                ) : (
                  <>
                    <Copy className="h-3.5 w-3.5" />
                    Salin Kode
                  </>
                )}
              </button>
            </div>
          </div>

          {/* Timer Besar saat Playing atau Pemilih Durasi saat Waiting/Break */}
          <div className="flex flex-col items-start gap-3 sm:items-end">
            {room.status === "playing" && (
              <div
                aria-live="polite"
                className={`inline-flex items-center gap-3 rounded-2xl border px-5 py-2.5 shadow-sm ${
                  isTimerUrgent
                    ? "border-terracotta bg-terracotta/25 text-ivory"
                    : "border-brass/70 bg-lapis-deep/90 text-brass"
                }`}
              >
                <Clock className="h-6 w-6 shrink-0" strokeWidth={2.2} />
                <span className="font-mono text-4xl font-extrabold tracking-wider tabular-nums sm:text-5xl">
                  {formatCountdown(remainingMs)}
                </span>
              </div>
            )}

            {room.status === "waiting" && (
              <div
                role="radiogroup"
                aria-label="Mode pembagian tim"
                className="flex flex-wrap items-center gap-1.5"
              >
                <span className="mr-1 text-xs font-semibold text-parchment/80">
                  Mode Tim:
                </span>
                <button
                  type="button"
                  role="radio"
                  aria-checked={activeTeamMode === "auto"}
                  disabled={teamModeBusy || busy}
                  onClick={() => void handleSetTeamMode("auto")}
                  className={`min-h-9 rounded-full border px-3.5 text-xs font-bold transition-colors disabled:opacity-60 ${
                    activeTeamMode === "auto"
                      ? "border-brass bg-brass text-lapis-deep"
                      : "border-parchment/30 bg-lapis-deep/70 text-parchment/85 hover:border-brass"
                  }`}
                >
                  Acak Otomatis
                </button>
                <button
                  type="button"
                  role="radio"
                  aria-checked={activeTeamMode === "manual"}
                  disabled={teamModeBusy || busy}
                  onClick={() => void handleSetTeamMode("manual")}
                  className={`min-h-9 rounded-full border px-3.5 text-xs font-bold transition-colors disabled:opacity-60 ${
                    activeTeamMode === "manual"
                      ? "border-brass bg-brass text-lapis-deep"
                      : "border-parchment/30 bg-lapis-deep/70 text-parchment/85 hover:border-brass"
                  }`}
                >
                  Pilih Kelompok (1–4)
                </button>
              </div>
            )}

            {(room.status === "waiting" || room.status === "break") && (
              <div className="flex flex-wrap items-center gap-1.5">
                <span className="mr-1 text-xs font-semibold text-parchment/80">
                  Durasi:
                </span>
                {DURATIONS.map((d) => {
                  const selected = durationSec === d.sec;
                  return (
                    <button
                      key={d.sec}
                      type="button"
                      onClick={() => {
                        playTap();
                        setDurationSec(d.sec);
                      }}
                      aria-pressed={selected}
                      className={`min-h-9 rounded-full border px-3 text-xs font-bold transition-colors ${
                        selected
                          ? "border-brass bg-brass text-lapis-deep"
                          : "border-parchment/30 bg-lapis-deep/70 text-parchment/85 hover:border-brass"
                      }`}
                    >
                      {d.label}
                    </button>
                  );
                })}
              </div>
            )}

            {/* Tombol Aksi Host per Fase */}
            <div className="flex flex-wrap items-center gap-2">
              {room.status === "waiting" && (
                <button
                  type="button"
                  onClick={() => void handleStartRound(room.round)}
                  disabled={busy}
                  className="btn-terracotta !min-h-11 !px-5 text-sm"
                >
                  <Play className="h-4 w-4 fill-current" />
                  Mulai Ronde {room.round}
                </button>
              )}

              {room.status === "playing" && (
                <button
                  type="button"
                  onClick={() => void handleEarlyBreak()}
                  disabled={busy}
                  className="inline-flex min-h-11 items-center gap-2 rounded-full border border-brass bg-brass px-5 text-sm font-bold text-lapis-deep shadow-sm transition-colors hover:bg-parchment disabled:opacity-60"
                >
                  <PauseCircle className="h-4 w-4" strokeWidth={2.2} />
                  Masuk Jeda Lebih Awal
                </button>
              )}

              {room.status === "break" && (
                <>
                  <button
                    type="button"
                    onClick={() => void handleStartRound(room.round + 1)}
                    disabled={busy}
                    className="btn-terracotta !min-h-11 !px-5 text-sm"
                  >
                    <Play className="h-4 w-4 fill-current" />
                    Lanjut Ronde {room.round + 1}
                  </button>
                  <button
                    type="button"
                    onClick={() => setConfirmAction("final")}
                    disabled={busy}
                    className="inline-flex min-h-11 items-center gap-2 rounded-full border border-brass bg-lapis-deep px-4 text-sm font-bold text-brass transition-colors hover:bg-brass hover:text-lapis-deep disabled:opacity-60"
                  >
                    <Flag className="h-4 w-4" strokeWidth={2.2} />
                    Akhiri Pertandingan (Final)
                  </button>
                </>
              )}

              {room.status === "final" && (
                <button
                  type="button"
                  onClick={() => setConfirmAction("reset")}
                  disabled={busy}
                  className="btn-terracotta !min-h-11 !px-5 text-sm"
                >
                  <RotateCcw className="h-4 w-4" strokeWidth={2} />
                  Mulai Pertandingan Baru / Reset
                </button>
              )}

              {room.status !== "final" && (
                <button
                  type="button"
                  onClick={() => setConfirmAction("reset")}
                  disabled={busy}
                  className="inline-flex min-h-11 items-center gap-1.5 rounded-xl border border-parchment/30 bg-lapis-deep/70 px-3.5 text-xs font-semibold text-parchment transition-colors hover:border-brass disabled:opacity-60"
                >
                  <RotateCcw className="h-3.5 w-3.5" strokeWidth={2} />
                  Reset
                </button>
              )}

              <button
                type="button"
                onClick={() => setConfirmAction("new-room")}
                disabled={busy}
                className="inline-flex min-h-11 items-center gap-1.5 rounded-xl border border-parchment/30 bg-lapis-deep/70 px-3.5 text-xs font-semibold text-parchment transition-colors hover:border-brass disabled:opacity-60"
              >
                <PlusCircle className="h-3.5 w-3.5" strokeWidth={2} />
                Ruang Baru
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Spanduk Perayaan Bonus Poin Guru */}
      {bonusBanner && (
        <div
          key={bonusBanner.id}
          role="status"
          aria-live="polite"
          className="rise flex flex-wrap items-center justify-between gap-3 rounded-2xl border-2 border-brass bg-parchment px-5 py-3.5 shadow-[var(--shadow-paper-lift)]"
        >
          <div className="flex items-center gap-3">
            <span
              className="grid h-10 w-10 shrink-0 place-items-center rounded-full border border-black/10 shadow-xs"
              style={{
                background: bonusBanner.teamColor,
                color: bonusBanner.textOnBg,
              }}
            >
              <Sparkles className="h-5 w-5" strokeWidth={2.1} />
            </span>
            <p className="text-sm font-bold text-lapis sm:text-base">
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
            aria-label="Tutup spanduk bonus"
            className="grid h-8 w-8 place-items-center rounded-full text-ink-soft hover:bg-parchment-deep"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      )}

      {/* Panggung Final Juara Tantangan Kelas */}
      {room.status === "final" && (
        <div className="rise rounded-2xl border-2 border-brass bg-parchment p-6 text-center shadow-[var(--shadow-paper-lift)] sm:p-8">
          <span
            className="mx-auto grid h-16 w-16 place-items-center rounded-full bg-lapis text-brass"
            style={{
              boxShadow: "0 0 0 4px #faf5eb, 0 0 0 5px #c9963b",
            }}
          >
            <Trophy className="h-8 w-8" strokeWidth={1.8} />
          </span>
          <p className="mt-4 text-xs font-bold uppercase tracking-wider text-brass-deep">
            Pertandingan Selesai · {room.round} Ronde
          </p>
          <h2 className="mt-1 text-2xl font-bold text-lapis sm:text-3xl">
            {champions.length > 0
              ? `Juara Tantangan Kelas: ${champions
                  .map((c) => formatTeamDisplayName(c.team.id, activeTeamMode))
                  .join(" & ")}`
              : "Pertandingan Selesai"}
          </h2>
          {champions.length > 0 && (
            <p className="mx-auto mt-2 max-w-[54ch] text-sm text-ink-soft sm:text-base">
              Skor Akhir{" "}
              <strong className="font-extrabold text-lapis">
                {formatScoreId(champions[0].finalScore)} poin
              </strong>{" "}
              (Rata-rata {formatScoreId(champions[0].averageScore)} + Bonus Guru{" "}
              {champions[0].bonusPoints} · Total {champions[0].totalSpans} bentang).
            </p>
          )}
        </div>
      )}

      {/* Kartu Inspirasi Jeda Guru (Tampil saat fase `break`) */}
      {room.status === "break" && (
        <div className="rise rounded-2xl border border-brass/75 bg-[#FBF3E0] p-5 shadow-[var(--shadow-paper)] sm:p-6">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div className="flex items-start gap-3">
              <span className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-lapis text-brass">
                <Lightbulb className="h-5 w-5" strokeWidth={2} />
              </span>
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-[0.7rem] font-bold uppercase tracking-wider text-brass-deep">
                    Inspirasi Jeda Guru · Ide {(ideaIdx % BREAK_IDEAS.length) + 1}/
                    {BREAK_IDEAS.length}
                  </span>
                  <span className="rounded-full border border-brass/50 bg-ivory px-2.5 py-0.5 text-[0.68rem] font-semibold text-lapis">
                    {currentIdea.tag}
                  </span>
                </div>
                <h3 className="mt-1 text-base font-bold text-lapis sm:text-lg">
                  {currentIdea.title}
                </h3>
                <p className="mt-1 max-w-[66ch] text-sm leading-relaxed text-ink">
                  {currentIdea.prompt}
                </p>
                <p className="mt-1.5 text-xs font-semibold text-brass-deep">
                  Tip: {currentIdea.bonusTip}
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={() => {
                playTap();
                setIdeaIdx((prev) => (prev + 1) % BREAK_IDEAS.length);
              }}
              className="btn-paper shrink-0"
            >
              <RefreshCw className="h-4 w-4" strokeWidth={2} />
              Ganti Ide
            </button>
          </div>
        </div>
      )}

      {errorMsg && (
        <p
          role="alert"
          className="rounded-xl border border-terracotta/50 bg-terracotta/10 px-4 py-2.5 text-xs font-semibold text-terracotta-deep"
        >
          {errorMsg}
        </p>
      )}

      {/* Klasemen 4 Tim Adil (Rata-rata + Bonus Guru) & Transparansi Anggota */}
      <div className="space-y-4">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <div>
            <h3 className="text-base font-bold text-lapis sm:text-lg">
              {room.status === "final"
                ? "Klasemen Akhir & Kontributor"
                : room.status === "break"
                  ? `Klasemen Sementara Jeda Ronde ${room.round}`
                  : "Klasemen Adil Empat Tim (Live)"}
            </h3>
            <p className="text-xs text-ink-soft">
              Skor Akhir = (Total Bentang ÷ Anggota Tim) + Poin Bonus Guru
            </p>
          </div>
          {room.status === "break" && (
            <span className="rounded-full border border-brass/60 bg-brass/15 px-3 py-1 text-xs font-bold text-lapis-deep">
              Gunakan tombol +1 / +2 Bonus pada kartu tim di bawah
            </span>
          )}
        </div>

        <div className="grid gap-4 md:grid-cols-2">
          {standings.map((entry) => {
            const { team } = entry;
            const pct = Math.min(100, Math.round((entry.finalScore / maxFinalScore) * 100));
            const isLeader =
              (bestScore > 0 || bestSpans > 0) &&
              Math.abs(entry.finalScore - bestScore) <= 1e-9 &&
              entry.totalSpans === bestSpans;

            return (
              <div
                key={team.id}
                className={`flex flex-col rounded-2xl border p-4 shadow-[var(--shadow-paper)] sm:p-5 ${
                  isLeader
                    ? "border-2 border-brass bg-ivory ring-1 ring-inset ring-brass/30"
                    : "border-rule bg-parchment/60"
                }`}
              >
                {/* Header Kartu Tim */}
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <span
                      className={`inline-flex h-7 min-w-7 items-center justify-center rounded-full px-2 text-xs font-extrabold tabular-nums ${
                        isLeader
                          ? "bg-lapis text-brass"
                          : "border border-rule bg-ivory text-ink-soft"
                      }`}
                    >
                      #{entry.rank}
                    </span>
                    <span
                      aria-hidden
                      className="h-4 w-4 rounded-full border border-black/10"
                      style={{ background: team.color }}
                    />
                    <span className="text-base font-bold text-lapis">
                      {formatTeamDisplayName(team.id, activeTeamMode)}
                    </span>
                    {isLeader && (
                      <span className="inline-flex items-center gap-1 rounded-full bg-brass/25 px-2.5 py-0.5 text-[0.7rem] font-bold text-lapis-deep">
                        {room.status === "final" ? (
                          <>
                            <Trophy className="h-3 w-3 text-brass-deep" />
                            Juara
                          </>
                        ) : (
                          <>
                            <Crown className="h-3 w-3 text-brass-deep" />
                            Memimpin
                          </>
                        )}
                      </span>
                    )}
                  </div>

                  <div className="text-right">
                    <p className="text-xl font-extrabold leading-none text-lapis tabular-nums sm:text-2xl">
                      {formatScoreId(entry.finalScore)}{" "}
                      <span className="text-xs font-semibold text-ink-soft">poin</span>
                    </p>
                  </div>
                </div>

                {/* Rincian Transparan Rumus Skor */}
                <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-rule/80 bg-parchment/75 px-3 py-2 text-xs">
                  <span className="font-semibold text-lapis tabular-nums">
                    Rata-rata {formatScoreId(entry.averageScore)} + Bonus Guru{" "}
                    {entry.bonusPoints}
                  </span>
                  <span className="font-medium text-ink-soft tabular-nums">
                    Total {entry.totalSpans} bentang · {entry.memberCount} anggota
                  </span>
                </div>

                {/* Batang Progres Skor Akhir */}
                <div className="mt-3 h-4 w-full overflow-hidden rounded-full border border-rule bg-ivory p-0.5">
                  <div
                    className="h-full rounded-full transition-all duration-500 ease-out"
                    style={{
                      width: `${Math.max(entry.finalScore > 0 ? 6 : 0, pct)}%`,
                      background: team.color,
                    }}
                  />
                </div>

                {/* Tombol Bonus Guru (+1 / +2) saat Fase Jeda */}
                {room.status === "break" && (
                  <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-rule/70 pt-3">
                    <span className="text-xs font-semibold text-ink-soft">
                      Beri Poin Bonus:
                    </span>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        disabled={bonusBusyTeam === team.id || busy}
                        onClick={() => void handleGrantBonus(team.id, 1)}
                        className="inline-flex min-h-9 items-center gap-1 rounded-full border border-brass/80 bg-ivory px-3 text-xs font-bold text-lapis transition-colors hover:bg-brass/20 disabled:opacity-60"
                      >
                        <Plus className="h-3.5 w-3.5 text-brass-deep" strokeWidth={2.5} />
                        1 Bonus
                      </button>
                      <button
                        type="button"
                        disabled={bonusBusyTeam === team.id || busy}
                        onClick={() => void handleGrantBonus(team.id, 2)}
                        className="inline-flex min-h-9 items-center gap-1 rounded-full border border-brass bg-lapis px-3 text-xs font-bold text-parchment transition-colors hover:bg-lapis-deep disabled:opacity-60"
                      >
                        <Plus className="h-3.5 w-3.5 text-brass" strokeWidth={2.5} />
                        2 Bonus
                      </button>
                    </div>
                  </div>
                )}

                {/* Daftar Anggota Urut dari Kontribusi Bentang Tertinggi */}
                <div className="mt-3 border-t border-rule/70 pt-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <p className="text-[0.7rem] font-semibold uppercase tracking-wide text-ink-soft">
                      {room.status === "waiting"
                        ? `Anggota Terdaftar (${entry.memberCount})`
                        : `Kontribusi Anggota (${entry.memberCount})`}
                    </p>
                    {room.status === "waiting" && entry.members.length > 0 && (
                      <span className="text-[0.68rem] font-medium text-ink-soft">
                        Pindah cepat: 1–4
                      </span>
                    )}
                  </div>
                  {entry.members.length === 0 ? (
                    <p className="mt-1 text-xs text-ink-soft/75">
                      Belum ada siswa di tim ini.
                    </p>
                  ) : (
                    <ul className="mt-2 space-y-1.5">
                      {entry.members.map((m) => {
                        const isTop = entry.topContributorIds.includes(m.studentId);
                        const isMovingThis = movingStudentId === m.studentId;
                        return (
                          <li
                            key={m.studentId}
                            className={`flex items-center justify-between gap-2 rounded-lg border px-2.5 py-1.5 text-xs ${
                              isTop
                                ? "border-brass/70 bg-brass/12 font-semibold text-lapis"
                                : "border-rule/75 bg-ivory text-ink"
                            }`}
                          >
                            <span className="flex min-w-0 items-center gap-1.5">
                              <span className="truncate">{m.name}</span>
                              {isTop && (
                                <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-lapis px-2 py-0.5 text-[0.62rem] font-bold text-brass">
                                  <Award className="h-2.5 w-2.5" strokeWidth={2.3} />
                                  Kontributor Teratas
                                </span>
                              )}
                            </span>
                            {room.status === "waiting" ? (
                              <div
                                role="group"
                                aria-label={`Pindah kelompok untuk ${m.name}`}
                                className="flex shrink-0 items-center gap-1"
                              >
                                {TEAMS.map((targetTeam) => {
                                  const isCurrent = m.team === targetTeam.id;
                                  const inactiveTextColor =
                                    targetTeam.id === "emas" ? "#8F6A1F" : targetTeam.color;
                                  return (
                                    <button
                                      key={targetTeam.id}
                                      type="button"
                                      disabled={isCurrent || isMovingThis || busy}
                                      aria-pressed={isCurrent}
                                      aria-label={
                                        isCurrent
                                          ? `${m.name} saat ini di Kelompok ${targetTeam.groupNumber} · Tim ${targetTeam.name}`
                                          : `Pindah ${m.name} ke Kelompok ${targetTeam.groupNumber} · Tim ${targetTeam.name}`
                                      }
                                      title={`Kelompok ${targetTeam.groupNumber} · Tim ${targetTeam.name}`}
                                      onClick={() =>
                                        void handleMoveParticipant(m.studentId, targetTeam.id)
                                      }
                                      style={
                                        isCurrent
                                          ? {
                                              background: targetTeam.color,
                                              color: targetTeam.textOnBg,
                                              borderColor: targetTeam.color,
                                            }
                                          : {
                                              background: targetTeam.bgSoft,
                                              color: inactiveTextColor,
                                              borderColor: `${targetTeam.color}66`,
                                            }
                                      }
                                      className={`grid h-7 w-7 place-items-center rounded-lg border text-xs font-extrabold tabular-nums transition-all ${
                                        isCurrent
                                          ? "cursor-default ring-2 ring-brass/70 ring-offset-1 ring-offset-ivory"
                                          : "hover:scale-105 hover:brightness-95 active:scale-95 disabled:opacity-50"
                                      }`}
                                    >
                                      {targetTeam.groupNumber}
                                    </button>
                                  );
                                })}
                              </div>
                            ) : (
                              <span className="shrink-0 font-bold text-lapis tabular-nums">
                                {m.points} bentang
                              </span>
                            )}
                          </li>
                        );
                      })}
                    </ul>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Modal Konfirmasi sebelum Final / Reset / Ruang Baru */}
      {confirmAction && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="jisr-confirm-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-lapis-deep/60 px-4 backdrop-blur-xs"
          onClick={() => !busy && setConfirmAction(null)}
        >
          <div
            className="paper relative w-full max-w-md p-6 shadow-[var(--shadow-paper-lift)]"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              disabled={busy}
              onClick={() => setConfirmAction(null)}
              aria-label="Tutup konfirmasi"
              className="absolute right-3 top-3 grid h-10 w-10 place-items-center rounded-full text-ink-soft hover:bg-parchment-deep"
            >
              <X className="h-5 w-5" />
            </button>

            <div className="flex items-start gap-3 pr-8">
              <span className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-terracotta/15 text-terracotta-deep">
                {confirmAction === "final" ? (
                  <Trophy className="h-5 w-5" strokeWidth={2} />
                ) : (
                  <AlertTriangle className="h-5 w-5" strokeWidth={2} />
                )}
              </span>
              <div>
                <h3 id="jisr-confirm-title" className="text-lg font-bold text-lapis">
                  {confirmAction === "final"
                    ? "Akhiri Pertandingan & Umumkan Juara?"
                    : confirmAction === "reset"
                      ? "Mulai Pertandingan Baru / Reset?"
                      : "Buat Ruang Permainan Baru?"}
                </h3>
                <p className="mt-1.5 text-sm leading-relaxed text-ink-soft">
                  {confirmAction === "final"
                    ? "Status ruang akan berpindah ke Panggung Juara Final di proyektor dan seluruh HP siswa berdasarkan Skor Akhir saat ini."
                    : confirmAction === "reset"
                      ? "Seluruh bentang tim, poin bonus guru, dan poin tiap siswa akan kembali ke 0, lalu pertandingan kembali ke Ronde 1 (anggota tim tetap tergabung)."
                      : `Kode ruang baru akan menggantikan ruang ${room.code}. Seluruh siswa di kelas harus memasukkan kode baru untuk bergabung kembali.`}
                </p>
              </div>
            </div>

            <div className="mt-6 flex flex-wrap justify-end gap-2.5">
              <button
                type="button"
                disabled={busy}
                onClick={() => setConfirmAction(null)}
                className="btn-paper"
              >
                Batal
              </button>
              <button
                type="button"
                disabled={busy}
                onClick={async () => {
                  const action = confirmAction;
                  setConfirmAction(null);
                  if (action === "final") {
                    await handleFinalize();
                  } else if (action === "reset") {
                    await handleResetMatch();
                  } else {
                    await handleCreateRoom();
                  }
                }}
                className="btn-terracotta !min-h-11 !px-5 text-sm"
              >
                {confirmAction === "final"
                  ? "Ya, Umumkan Juara Final"
                  : confirmAction === "reset"
                    ? "Ya, Reset Pertandingan"
                    : "Ya, Buat Ruang Baru"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
