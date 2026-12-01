"use client";

import { useEffect, useState } from "react";
import {
  AlertTriangle,
  Check,
  Copy,
  Crown,
  Flag,
  Play,
  PlusCircle,
  RotateCcw,
  Swords,
  Users,
  X,
} from "lucide-react";
import {
  createGameRoom,
  resetGameRoomRound,
  setGameRoomStatus,
  subscribeGameRoom,
  TEAMS,
  type GameRoom,
  type RoomPlayer,
  type TeamId,
} from "@/lib/realtime";

const TEACHER_ROOM_STORAGE_KEY = "alkuttab_teacher_room_code";

export default function JisrHostTab() {
  const [roomCode, setRoomCode] = useState<string>("");
  const [room, setRoom] = useState<GameRoom | null>(null);
  const [busy, setBusy] = useState(false);
  const [copied, setCopied] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [confirmAction, setConfirmAction] = useState<null | "reset" | "new-room">(null);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const saved = window.sessionStorage.getItem(TEACHER_ROOM_STORAGE_KEY);
    if (saved) setRoomCode(saved);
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
    });
    return unsub;
  }, [roomCode]);

  const handleCreateRoom = async () => {
    setBusy(true);
    setErrorMsg(null);
    try {
      const created = await createGameRoom(12);
      if (!created) {
        setErrorMsg(
          "Gagal membuat ruang permainan. Periksa koneksi internet atau konfigurasi Firebase."
        );
        return;
      }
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

  const handleStatusChange = async (status: "waiting" | "playing" | "finished") => {
    if (!room) return;
    setBusy(true);
    try {
      await setGameRoomStatus(room.code, status);
    } finally {
      setBusy(false);
    }
  };

  const handleResetRound = async () => {
    if (!room) return;
    setBusy(true);
    try {
      await resetGameRoomRound(room.code, room);
    } finally {
      setBusy(false);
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
          Siap Memimpin Duel Kelas Jisr Al-Kalam
        </h2>
        <p className="mt-2 text-sm text-ink-soft">
          Buat kode ruang agar siswa bisa bergabung dari HP masing-masing dan terbagi
          otomatis secara merata ke empat tim.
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

  const playersList = Object.values(room.players ?? {});
  const playersByTeam: Record<TeamId, RoomPlayer[]> = {
    lapis: [],
    terakota: [],
    emas: [],
    plum: [],
  };
  for (const p of playersList) {
    if (p?.team && playersByTeam[p.team]) {
      playersByTeam[p.team].push(p);
    }
  }
  for (const id of Object.keys(playersByTeam) as TeamId[]) {
    playersByTeam[id].sort((a, b) => b.points - a.points);
  }

  const maxScore = Math.max(
    room.targetSpans || 12,
    ...TEAMS.map((t) => room.teams[t.id]?.score ?? 0)
  );
  const highestScore = Math.max(...TEAMS.map((t) => room.teams[t.id]?.score ?? 0));

  const statusLabel =
    room.status === "playing"
      ? "Ronde Berlangsung"
      : room.status === "finished"
        ? "Ronde Selesai"
        : "Menunggu Siswa";

  return (
    <div className="space-y-6">
      {/* Papan Kode Ruang Siap Proyektor */}
      <div className="rounded-2xl border border-brass/70 bg-lapis p-5 text-parchment shadow-[var(--shadow-paper)] sm:p-7">
        <div className="flex flex-wrap items-center justify-between gap-4">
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
                {playersList.length} siswa bergabung
              </span>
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

          {/* Kontrol Host */}
          <div className="flex flex-wrap items-center gap-2.5">
            {room.status !== "playing" ? (
              <button
                type="button"
                onClick={() => handleStatusChange("playing")}
                disabled={busy}
                className="btn-terracotta !min-h-11 !px-5 text-sm"
              >
                <Play className="h-4 w-4 fill-current" />
                Mulai Ronde
              </button>
            ) : (
              <button
                type="button"
                onClick={() => handleStatusChange("finished")}
                disabled={busy}
                className="inline-flex min-h-11 items-center gap-2 rounded-full border border-brass bg-brass px-5 text-sm font-bold text-lapis-deep shadow-sm transition-colors hover:bg-parchment"
              >
                <Flag className="h-4 w-4" strokeWidth={2.2} />
                Akhiri Ronde
              </button>
            )}

            <button
              type="button"
              onClick={() => setConfirmAction("reset")}
              disabled={busy}
              className="inline-flex min-h-11 items-center gap-2 rounded-xl border border-parchment/30 bg-lapis-deep/70 px-4 text-xs font-semibold text-parchment transition-colors hover:border-brass"
            >
              <RotateCcw className="h-4 w-4" strokeWidth={2} />
              Reset Ronde
            </button>

            <button
              type="button"
              onClick={() => setConfirmAction("new-room")}
              disabled={busy}
              className="inline-flex min-h-11 items-center gap-2 rounded-xl border border-parchment/30 bg-lapis-deep/70 px-4 text-xs font-semibold text-parchment transition-colors hover:border-brass"
            >
              <PlusCircle className="h-4 w-4" strokeWidth={2} />
              Ruang Baru
            </button>
          </div>
        </div>
      </div>

      {errorMsg && (
        <p
          role="alert"
          className="rounded-xl border border-terracotta/50 bg-terracotta/10 px-4 py-2.5 text-xs font-semibold text-terracotta-deep"
        >
          {errorMsg}
        </p>
      )}

      {/* Grafik Progres Jembatan Keempat Tim (Live Proyektor) */}
      <div className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="text-base font-bold text-lapis sm:text-lg">
            Progres Jembatan Empat Tim (Live)
          </h3>
          <span className="text-xs font-medium text-ink-soft">
            Setiap kalimat benar menambah +1 bentang jembatan tim
          </span>
        </div>

        <div className="grid gap-4 md:grid-cols-2">
          {TEAMS.map((team) => {
            const score = room.teams[team.id]?.score ?? 0;
            const members = playersByTeam[team.id];
            const pct = Math.min(100, Math.round((score / maxScore) * 100));
            const isLeading = highestScore > 0 && score === highestScore;

            return (
              <div
                key={team.id}
                className="rounded-2xl border border-rule bg-parchment/60 p-4 shadow-[var(--shadow-paper)]"
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2.5">
                    <span
                      aria-hidden
                      className="h-4 w-4 rounded-full border border-black/10"
                      style={{ background: team.color }}
                    />
                    <span className="text-base font-bold text-lapis">
                      Tim {team.name}
                    </span>
                    {isLeading && (
                      <span className="inline-flex items-center gap-1 rounded-full bg-brass/25 px-2.5 py-0.5 text-[0.7rem] font-bold text-lapis-deep">
                        <Crown className="h-3 w-3 text-brass-deep" />
                        Memimpin
                      </span>
                    )}
                  </div>

                  <span className="text-sm font-extrabold text-lapis tabular-nums">
                    {score} bentang
                  </span>
                </div>

                {/* Batang Progres Jembatan */}
                <div className="mt-3 h-5 w-full overflow-hidden rounded-full border border-rule bg-ivory p-0.5">
                  <div
                    className="h-full rounded-full transition-all duration-500 ease-out"
                    style={{
                      width: `${Math.max(score > 0 ? 6 : 0, pct)}%`,
                      background: team.color,
                    }}
                  />
                </div>

                {/* Daftar Anggota Tim */}
                <div className="mt-3">
                  <p className="text-[0.7rem] font-semibold uppercase tracking-wide text-ink-soft">
                    Anggota ({members.length})
                  </p>
                  {members.length === 0 ? (
                    <p className="mt-1 text-xs text-ink-soft/75">
                      Belum ada siswa di tim ini.
                    </p>
                  ) : (
                    <div className="mt-1.5 flex flex-wrap gap-1.5">
                      {members.map((m) => (
                        <span
                          key={m.studentId}
                          className="inline-flex items-center gap-1.5 rounded-full border border-rule bg-ivory px-2.5 py-0.5 text-xs font-medium text-ink"
                        >
                          <span>{m.name}</span>
                          {m.points > 0 && (
                            <span className="font-bold text-lapis tabular-nums">
                              +{m.points}
                            </span>
                          )}
                        </span>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Modal Konfirmasi sebelum Reset Ronde / Buat Ruang Baru */}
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
                <AlertTriangle className="h-5 w-5" strokeWidth={2} />
              </span>
              <div>
                <h3 id="jisr-confirm-title" className="text-lg font-bold text-lapis">
                  {confirmAction === "reset"
                    ? "Reset Ronde Sekarang?"
                    : "Buat Ruang Permainan Baru?"}
                </h3>
                <p className="mt-1.5 text-sm leading-relaxed text-ink-soft">
                  {confirmAction === "reset"
                    ? "Skor seluruh 4 tim dan poin tiap siswa pada ronde ini akan kembali menjadi 0, lalu permainan dimulai ulang ke ronde berikutnya."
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
                  if (action === "reset") {
                    await handleResetRound();
                  } else {
                    await handleCreateRoom();
                  }
                }}
                className="btn-terracotta !min-h-11 !px-5 text-sm"
              >
                {confirmAction === "reset" ? "Ya, Reset Ronde" : "Ya, Buat Ruang Baru"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
