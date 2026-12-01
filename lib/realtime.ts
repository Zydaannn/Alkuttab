import {
  get,
  increment,
  onValue,
  ref,
  set,
  update,
} from "firebase/database";
import { CHAPTERS } from "@/data/chapters";
import { getRealtimeDb } from "./firebase";
import type { StudentProfile } from "./student";

export type TeamId = "lapis" | "terakota" | "emas" | "plum";

export interface TeamMeta {
  id: TeamId;
  name: string;
  color: string;
  bgSoft: string;
  textOnBg: string;
}

export const TEAMS: TeamMeta[] = [
  {
    id: "lapis",
    name: "Lapis",
    color: "#1B355C",
    bgSoft: "rgba(27, 53, 92, 0.12)",
    textOnBg: "#FAF5EB",
  },
  {
    id: "terakota",
    name: "Terakota",
    color: "#D8633C",
    bgSoft: "rgba(216, 99, 60, 0.14)",
    textOnBg: "#FFFDF9",
  },
  {
    id: "emas",
    name: "Emas",
    color: "#C9963B",
    bgSoft: "rgba(201, 150, 59, 0.18)",
    textOnBg: "#122440",
  },
  {
    id: "plum",
    name: "Plum",
    color: "#6B2D4F",
    bgSoft: "rgba(107, 45, 79, 0.12)",
    textOnBg: "#FAF5EB",
  },
];

export const TEAM_MAP: Record<TeamId, TeamMeta> = {
  lapis: TEAMS[0],
  terakota: TEAMS[1],
  emas: TEAMS[2],
  plum: TEAMS[3],
};

export interface RemoteStudentRecord {
  studentId: string;
  name: string;
  energy: number;
  quizScore: number;
  correctCount: number;
  totalQuestions: number;
  lastActive: number;
  createdAt: string;
}

export interface RemoteKhatSubmission {
  id: string;
  studentId: string;
  studentName: string;
  wordTarget: string;
  note: string;
  imageDataUrl: string;
  createdAt: string;
  grade: string;
  feedback: string;
  gradedAt?: string;
}

export interface RoomPlayer {
  studentId: string;
  name: string;
  team: TeamId;
  points: number;
  joinedAt: number;
}

export interface GameRoom {
  code: string;
  status: "waiting" | "playing" | "finished";
  round: number;
  targetSpans: number;
  createdAt: number;
  startedAt?: number | null;
  teams: Record<TeamId, { score: number }>;
  players?: Record<string, RoomPlayer>;
}

function getActiveTotalQuestions(): number {
  const total = CHAPTERS.filter((c) => c.status === "active").reduce(
    (sum, ch) => sum + ch.quiz.length,
    0
  );
  return total > 0 ? total : 10;
}

export async function syncStudentToFirebase(
  profile: StudentProfile
): Promise<boolean> {
  const db = getRealtimeDb();
  if (!db || !profile?.studentId || !profile?.name) return false;

  const totalQuestions = getActiveTotalQuestions();
  const correctCount = Array.isArray(profile.completedQuizKeys)
    ? profile.completedQuizKeys.length
    : 0;
  const quizScore =
    totalQuestions > 0
      ? Math.min(100, Math.round((correctCount / totalQuestions) * 100))
      : 0;

  const payload: RemoteStudentRecord = {
    studentId: profile.studentId,
    name: profile.name,
    energy: profile.energy,
    quizScore,
    correctCount,
    totalQuestions,
    lastActive: Date.now(),
    createdAt: profile.createdAt || new Date().toISOString(),
  };

  try {
    await update(ref(db, `students/${profile.studentId}`), payload);
    return true;
  } catch {
    return false;
  }
}

export function subscribeStudents(
  onData: (students: RemoteStudentRecord[], connected: boolean) => void
): () => void {
  const db = getRealtimeDb();
  if (!db) {
    onData([], false);
    return () => {};
  }

  try {
    const unsub = onValue(
      ref(db, "students"),
      (snapshot) => {
        const val = snapshot.val() as Record<string, Partial<RemoteStudentRecord>> | null;
        if (!val) {
          onData([], true);
          return;
        }
        const list: RemoteStudentRecord[] = Object.entries(val)
          .map(([key, item]) => ({
            studentId: item.studentId || key,
            name: item.name || "Siswa",
            energy: typeof item.energy === "number" ? item.energy : 0,
            quizScore: typeof item.quizScore === "number" ? item.quizScore : 0,
            correctCount: typeof item.correctCount === "number" ? item.correctCount : 0,
            totalQuestions:
              typeof item.totalQuestions === "number" ? item.totalQuestions : 10,
            lastActive: typeof item.lastActive === "number" ? item.lastActive : 0,
            createdAt: item.createdAt || "",
          }))
          .sort((a, b) => b.lastActive - a.lastActive);
        onData(list, true);
      },
      () => {
        onData([], false);
      }
    );
    return unsub;
  } catch {
    onData([], false);
    return () => {};
  }
}

export async function pushSubmissionToFirebase(
  submission: RemoteKhatSubmission
): Promise<boolean> {
  const db = getRealtimeDb();
  if (!db || !submission?.id) return false;

  try {
    await set(ref(db, `submissions/${submission.id}`), submission);
    return true;
  } catch {
    return false;
  }
}

export async function gradeSubmissionInFirebase(
  submissionId: string,
  grade: string,
  feedback: string
): Promise<boolean> {
  const db = getRealtimeDb();
  if (!db || !submissionId) return false;

  try {
    await update(ref(db, `submissions/${submissionId}`), {
      grade: grade.trim(),
      feedback: feedback.trim(),
      gradedAt: new Date().toISOString(),
    });
    return true;
  } catch {
    return false;
  }
}

export function subscribeSubmissions(
  onData: (items: RemoteKhatSubmission[], connected: boolean) => void
): () => void {
  const db = getRealtimeDb();
  if (!db) {
    onData([], false);
    return () => {};
  }

  try {
    const unsub = onValue(
      ref(db, "submissions"),
      (snapshot) => {
        const val = snapshot.val() as Record<string, Partial<RemoteKhatSubmission>> | null;
        if (!val) {
          onData([], true);
          return;
        }
        const list: RemoteKhatSubmission[] = Object.entries(val)
          .map(([key, item]) => ({
            id: item.id || key,
            studentId: item.studentId || "local",
            studentName: item.studentName || "Siswa",
            wordTarget: item.wordTarget || "Tulis Bebas",
            note: item.note || "",
            imageDataUrl: item.imageDataUrl || "",
            createdAt: item.createdAt || new Date(0).toISOString(),
            grade: item.grade || "",
            feedback: item.feedback || "",
            gradedAt: item.gradedAt,
          }))
          .sort(
            (a, b) =>
              new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
          );
        onData(list, true);
      },
      () => {
        onData([], false);
      }
    );
    return unsub;
  } catch {
    onData([], false);
    return () => {};
  }
}

const ROOM_CODE_CHARS = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";

export function generateRoomCode(): string {
  let code = "";
  for (let i = 0; i < 4; i++) {
    code += ROOM_CODE_CHARS[Math.floor(Math.random() * ROOM_CODE_CHARS.length)];
  }
  return code;
}

function normalizeRoom(code: string, raw: Partial<GameRoom>): GameRoom {
  const teams: Record<TeamId, { score: number }> = {
    lapis: { score: Number(raw.teams?.lapis?.score ?? 0) },
    terakota: { score: Number(raw.teams?.terakota?.score ?? 0) },
    emas: { score: Number(raw.teams?.emas?.score ?? 0) },
    plum: { score: Number(raw.teams?.plum?.score ?? 0) },
  };
  return {
    code: raw.code || code,
    status:
      raw.status === "playing" || raw.status === "finished" ? raw.status : "waiting",
    round: typeof raw.round === "number" ? raw.round : 1,
    targetSpans: typeof raw.targetSpans === "number" ? raw.targetSpans : 12,
    createdAt: typeof raw.createdAt === "number" ? raw.createdAt : Date.now(),
    startedAt: raw.startedAt ?? null,
    teams,
    players: raw.players ?? {},
  };
}

export async function createGameRoom(
  targetSpans = 12
): Promise<GameRoom | null> {
  const db = getRealtimeDb();
  if (!db) return null;

  try {
    for (let attempt = 0; attempt < 5; attempt++) {
      const code = generateRoomCode();
      const roomRef = ref(db, `rooms/${code}`);
      const existing = await get(roomRef);
      if (existing.exists()) continue;

      const room: GameRoom = {
        code,
        status: "waiting",
        round: 1,
        targetSpans,
        createdAt: Date.now(),
        startedAt: null,
        teams: {
          lapis: { score: 0 },
          terakota: { score: 0 },
          emas: { score: 0 },
          plum: { score: 0 },
        },
      };
      await set(roomRef, room);
      return room;
    }
    return null;
  } catch {
    return null;
  }
}

export function subscribeGameRoom(
  code: string,
  onData: (room: GameRoom | null, connected: boolean) => void
): () => void {
  const db = getRealtimeDb();
  const cleanCode = code.trim().toUpperCase();
  if (!db || !cleanCode) {
    onData(null, false);
    return () => {};
  }

  try {
    const unsub = onValue(
      ref(db, `rooms/${cleanCode}`),
      (snapshot) => {
        if (!snapshot.exists()) {
          onData(null, true);
          return;
        }
        onData(normalizeRoom(cleanCode, snapshot.val() as Partial<GameRoom>), true);
      },
      () => {
        onData(null, false);
      }
    );
    return unsub;
  } catch {
    onData(null, false);
    return () => {};
  }
}

export async function joinGameRoom(
  code: string,
  student: { studentId: string; name: string }
): Promise<{ ok: true; room: GameRoom; team: TeamId } | { ok: false; error: string }> {
  const db = getRealtimeDb();
  if (!db) {
    return {
      ok: false,
      error: "Koneksi Firebase belum tersedia atau perangkat sedang offline.",
    };
  }

  const cleanCode = code.trim().toUpperCase();
  if (cleanCode.length < 4) {
    return { ok: false, error: "Masukkan 4 karakter kode ruang dari guru." };
  }

  try {
    const roomRef = ref(db, `rooms/${cleanCode}`);
    const snap = await get(roomRef);
    if (!snap.exists()) {
      return {
        ok: false,
        error: "Kode ruang tidak ditemukan. Periksa kembali kode dari guru.",
      };
    }

    const room = normalizeRoom(cleanCode, snap.val() as Partial<GameRoom>);
    const existingPlayer = room.players?.[student.studentId];

    let assignedTeam: TeamId;
    if (existingPlayer && TEAM_MAP[existingPlayer.team]) {
      assignedTeam = existingPlayer.team;
      if (existingPlayer.name !== student.name) {
        await update(ref(db, `rooms/${cleanCode}/players/${student.studentId}`), {
          name: student.name,
        });
      }
      return { ok: true, room, team: assignedTeam };
    }

    const counts: Record<TeamId, number> = {
      lapis: 0,
      terakota: 0,
      emas: 0,
      plum: 0,
    };
    for (const player of Object.values(room.players ?? {})) {
      if (player?.team && counts[player.team] !== undefined) {
        counts[player.team] += 1;
      }
    }

    const teamIds: TeamId[] = ["lapis", "terakota", "emas", "plum"];
    const minCount = Math.min(...teamIds.map((t) => counts[t]));
    const candidates = teamIds.filter((t) => counts[t] === minCount);
    assignedTeam = candidates[Math.floor(Math.random() * candidates.length)];

    const newPlayer: RoomPlayer = {
      studentId: student.studentId,
      name: student.name,
      team: assignedTeam,
      points: 0,
      joinedAt: Date.now(),
    };

    await set(
      ref(db, `rooms/${cleanCode}/players/${student.studentId}`),
      newPlayer
    );

    const updatedRoom: GameRoom = {
      ...room,
      players: {
        ...(room.players ?? {}),
        [student.studentId]: newPlayer,
      },
    };
    return { ok: true, room: updatedRoom, team: assignedTeam };
  } catch {
    return {
      ok: false,
      error: "Gagal bergabung ke ruang. Periksa koneksi internet lalu coba lagi.",
    };
  }
}

export async function setGameRoomStatus(
  code: string,
  status: "waiting" | "playing" | "finished"
): Promise<boolean> {
  const db = getRealtimeDb();
  const cleanCode = code.trim().toUpperCase();
  if (!db || !cleanCode) return false;

  try {
    const updates: Record<string, unknown> = { status };
    if (status === "playing") {
      updates.startedAt = Date.now();
    }
    await update(ref(db, `rooms/${cleanCode}`), updates);
    return true;
  } catch {
    return false;
  }
}

export async function resetGameRoomRound(
  code: string,
  currentRoom: GameRoom
): Promise<boolean> {
  const db = getRealtimeDb();
  const cleanCode = code.trim().toUpperCase();
  if (!db || !cleanCode) return false;

  try {
    const updates: Record<string, unknown> = {
      status: "waiting",
      round: (currentRoom.round || 1) + 1,
      startedAt: null,
      "teams/lapis/score": 0,
      "teams/terakota/score": 0,
      "teams/emas/score": 0,
      "teams/plum/score": 0,
    };

    for (const playerId of Object.keys(currentRoom.players ?? {})) {
      updates[`players/${playerId}/points`] = 0;
    }

    await update(ref(db, `rooms/${cleanCode}`), updates);
    return true;
  } catch {
    return false;
  }
}

export async function incrementRoomTeamScore(
  code: string,
  team: TeamId,
  studentId: string
): Promise<boolean> {
  const db = getRealtimeDb();
  const cleanCode = code.trim().toUpperCase();
  if (!db || !cleanCode || !studentId) return false;

  try {
    await update(ref(db, `rooms/${cleanCode}`), {
      [`teams/${team}/score`]: increment(1),
      [`players/${studentId}/points`]: increment(1),
    });
    return true;
  } catch {
    return false;
  }
}
