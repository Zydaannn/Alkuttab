import {
  get,
  increment,
  onValue,
  ref,
  runTransaction,
  set,
  update,
} from "firebase/database";
import { CHAPTERS } from "@/data/chapters";
import { getRealtimeDb } from "./firebase";
import type { KhatSubmissionMode, StudentProfile } from "./student";

export type TeamId = "lapis" | "terakota" | "emas" | "plum";

export type TeamMode = "auto" | "manual";

export interface TeamMeta {
  id: TeamId;
  groupNumber: 1 | 2 | 3 | 4;
  name: string;
  color: string;
  bgSoft: string;
  textOnBg: string;
}

export const TEAMS: TeamMeta[] = [
  {
    id: "lapis",
    groupNumber: 1,
    name: "Lapis",
    color: "#1B355C",
    bgSoft: "rgba(27, 53, 92, 0.12)",
    textOnBg: "#FAF5EB",
  },
  {
    id: "terakota",
    groupNumber: 2,
    name: "Terakota",
    color: "#D8633C",
    bgSoft: "rgba(216, 99, 60, 0.14)",
    textOnBg: "#FFFDF9",
  },
  {
    id: "emas",
    groupNumber: 3,
    name: "Emas",
    color: "#C9963B",
    bgSoft: "rgba(201, 150, 59, 0.18)",
    textOnBg: "#122440",
  },
  {
    id: "plum",
    groupNumber: 4,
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

/** Memformat nama tim sesuai mode: "Kelompok X · Tim Y" saat manual, atau "Tim Y" saat otomatis. */
export function formatTeamDisplayName(
  teamId: TeamId,
  teamMode?: TeamMode
): string {
  const meta = TEAM_MAP[teamId];
  if (!meta) return "";
  return teamMode === "manual"
    ? `Kelompok ${meta.groupNumber} · Tim ${meta.name}`
    : `Tim ${meta.name}`;
}

export interface RemoteStudentRecord {
  studentId: string;
  name: string;
  energy: number;
  quizScore: number;
  correctCount: number;
  totalQuestions: number;
  lastActive: number;
  createdAt: string;
  bonusEnergyTotal?: number;
}

export interface RemoteKhatSubmission {
  id: string;
  studentId: string;
  studentName: string;
  mode: KhatSubmissionMode;
  wordTarget: string;
  note: string;
  imageDataUrl: string;
  createdAt: string;
  grade: string;
  feedback: string;
  gradedAt?: string;
  energyAwarded: number;
}

/**
 * Menghitung hadiah Energi dari penilaian Papan Khat:
 * Khusus Mode Tulis Bebas (`mode === "bebas"`):
 * - Mumtaz = +10 Energi
 * - Jayyid Jiddan = +5 Energi
 * - Jayyid / lainnya = 0 Energi
 */
export function getKhatPredikatReward(
  mode: KhatSubmissionMode,
  grade: string
): number {
  if (mode !== "bebas") return 0;
  const lower = grade.toLowerCase();
  if (lower.includes("mumtaz")) return 10;
  if (lower.includes("jayyid jiddan")) return 5;
  return 0;
}

export type GameRoomStatus = "waiting" | "playing" | "break" | "final";

export type RoundDurationSec = 60 | 90 | 120;

export interface RoomPlayer {
  studentId: string;
  name: string;
  team: TeamId;
  points: number;
  joinedAt: number;
}

export interface RoomBonusNotice {
  id: number;
  team: TeamId;
  amount: number;
  at: number;
}

export interface GameRoom {
  code: string;
  status: GameRoomStatus;
  teamMode?: TeamMode;
  round: number;
  roundDurationSec: RoundDurationSec;
  roundEndsAt: number | null;
  targetSpans: number;
  createdAt: number;
  startedAt?: number | null;
  teams: Record<TeamId, { score: number }>;
  teamBonus: Record<TeamId, number>;
  lastBonusNotice?: RoomBonusNotice | null;
  players?: Record<string, RoomPlayer>;
}

export interface TeamStanding {
  team: TeamMeta;
  rank: number;
  members: RoomPlayer[];
  memberCount: number;
  totalSpans: number;
  averageScore: number;
  bonusPoints: number;
  finalScore: number;
  topContributorIds: string[];
}

/** Memformat skor desimal 2 angka dengan koma khas Indonesia (mis. "5,40"). */
export function formatScoreId(value: number): string {
  const safe = Number.isFinite(value) ? value : 0;
  return safe.toFixed(2).replace(".", ",");
}

/**
 * Menghitung klasemen adil 4 tim:
 * - rataRata = totalBentangSiswa / jumlahAnggotaTim (0 bila anggota 0)
 * - skorAkhir = rataRata + poinBonusGuru
 * - Urutkan berdasarkan skorAkhir tertinggi; jika seri, totalBentangSiswa lebih besar.
 */
export function computeTeamStandings(room: GameRoom): TeamStanding[] {
  const playersList = Object.values(room.players ?? {});
  const membersByTeam: Record<TeamId, RoomPlayer[]> = {
    lapis: [],
    terakota: [],
    emas: [],
    plum: [],
  };

  for (const player of playersList) {
    if (player?.team && membersByTeam[player.team]) {
      membersByTeam[player.team].push({
        ...player,
        points: typeof player.points === "number" ? player.points : 0,
      });
    }
  }

  const rawList: Omit<TeamStanding, "rank">[] = TEAMS.map((team) => {
    const members = [...membersByTeam[team.id]].sort((a, b) => {
      if (b.points !== a.points) return b.points - a.points;
      return a.name.localeCompare(b.name, "id");
    });

    const memberCount = members.length;
    const sumMemberPoints = members.reduce((sum, m) => sum + m.points, 0);
    const totalSpans = Math.max(sumMemberPoints, Number(room.teams[team.id]?.score ?? 0));
    const averageScore = memberCount > 0 ? totalSpans / memberCount : 0;
    const bonusPoints = Number(room.teamBonus?.[team.id] ?? 0);
    const finalScore = averageScore + bonusPoints;

    const topPts = members.length > 0 ? members[0].points : 0;
    const topContributorIds =
      topPts > 0
        ? members.filter((m) => m.points === topPts).map((m) => m.studentId)
        : [];

    return {
      team,
      members,
      memberCount,
      totalSpans,
      averageScore,
      bonusPoints,
      finalScore,
      topContributorIds,
    };
  });

  rawList.sort((a, b) => {
    const diffScore = b.finalScore - a.finalScore;
    if (Math.abs(diffScore) > 1e-9) return diffScore;
    if (b.totalSpans !== a.totalSpans) return b.totalSpans - a.totalSpans;
    if (b.bonusPoints !== a.bonusPoints) return b.bonusPoints - a.bonusPoints;
    return 0;
  });

  return rawList.map((entry, idx) => ({
    ...entry,
    rank: idx + 1,
  }));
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
            bonusEnergyTotal:
              typeof item.bonusEnergyTotal === "number" ? item.bonusEnergyTotal : 0,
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

  const updates: Record<string, unknown> = {
    [`submissions/${submission.id}`]: submission,
  };
  if (submission.studentId && submission.studentId !== "local") {
    updates[`studentSubmissions/${submission.studentId}/${submission.id}`] = submission;
  }

  try {
    await update(ref(db), updates);
    return true;
  } catch {
    return false;
  }
}

export async function gradeSubmissionInFirebase(params: {
  submissionId: string;
  studentId?: string;
  mode: KhatSubmissionMode;
  grade: string;
  feedback: string;
  previousEnergyAwarded?: number;
}): Promise<{ synced: boolean; energyAwarded: number; energyDelta: number }> {
  const db = getRealtimeDb();
  const cleanGrade = params.grade.trim();
  const cleanFeedback = params.feedback.trim();
  const newReward = getKhatPredikatReward(params.mode, cleanGrade);
  const prevAwarded =
    typeof params.previousEnergyAwarded === "number" ? params.previousEnergyAwarded : 0;
  const energyDelta = newReward - prevAwarded;

  if (!db || !params.submissionId) {
    return { synced: false, energyAwarded: newReward, energyDelta };
  }

  const gradedAt = new Date().toISOString();

  const updates: Record<string, unknown> = {
    [`submissions/${params.submissionId}/grade`]: cleanGrade,
    [`submissions/${params.submissionId}/feedback`]: cleanFeedback,
    [`submissions/${params.submissionId}/gradedAt`]: gradedAt,
    [`submissions/${params.submissionId}/energyAwarded`]: newReward,
  };

  if (params.studentId && params.studentId !== "local") {
    updates[`studentSubmissions/${params.studentId}/${params.submissionId}/grade`] = cleanGrade;
    updates[`studentSubmissions/${params.studentId}/${params.submissionId}/feedback`] =
      cleanFeedback;
    updates[`studentSubmissions/${params.studentId}/${params.submissionId}/gradedAt`] = gradedAt;
    updates[`studentSubmissions/${params.studentId}/${params.submissionId}/energyAwarded`] =
      newReward;

    if (energyDelta !== 0) {
      updates[`students/${params.studentId}/bonusEnergyTotal`] = increment(energyDelta);
    }
  }

  try {
    await update(ref(db), updates);
    return { synced: true, energyAwarded: newReward, energyDelta };
  } catch {
    return { synced: false, energyAwarded: newReward, energyDelta };
  }
}

function inferSubmissionMode(
  item: Partial<RemoteKhatSubmission>
): KhatSubmissionMode {
  if (item.mode === "bebas" || item.mode === "contoh") return item.mode;
  return item.wordTarget === "Tulis Bebas" ? "bebas" : "contoh";
}

function parseSubmissionMap(
  val: Record<string, Partial<RemoteKhatSubmission>> | null
): RemoteKhatSubmission[] {
  if (!val) return [];
  return Object.entries(val)
    .map(([key, item]) => ({
      id: item.id || key,
      studentId: item.studentId || "local",
      studentName: item.studentName || "Siswa",
      mode: inferSubmissionMode(item),
      wordTarget: item.wordTarget || "Tulis Bebas",
      note: item.note || "",
      imageDataUrl: item.imageDataUrl || "",
      createdAt: item.createdAt || new Date(0).toISOString(),
      grade: item.grade || "",
      feedback: item.feedback || "",
      gradedAt: item.gradedAt,
      energyAwarded: typeof item.energyAwarded === "number" ? item.energyAwarded : 0,
    }))
    .sort(
      (a, b) =>
        new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    );
}

/**
 * Berlangganan khusus counter kumulatif `students/{studentId}/bonusEnergyTotal`
 * agar bonus Energi dari guru (PR Tulis Bebas atau isi ulang manual) cair otomatis ke HP siswa.
 */
export function subscribeStudentBonusEnergy(
  studentId: string | undefined,
  onBonusTotal: (total: number) => void
): () => void {
  const db = getRealtimeDb();
  if (!db || !studentId || studentId === "local") {
    return () => {};
  }

  try {
    return onValue(
      ref(db, `students/${studentId}/bonusEnergyTotal`),
      (snapshot) => {
        const val = snapshot.val();
        if (val === null || val === undefined) {
          onBonusTotal(0);
        } else if (typeof val === "number" && Number.isFinite(val)) {
          onBonusTotal(val);
        }
      },
      () => {
        // Abaikan bila offline; akan tersinkronisasi kembali otomatis saat online
      }
    );
  } catch {
    return () => {};
  }
}

/** Tombol cadangan guru: menambahkan bonus Energi ke satu siswa secara atomik. */
export async function grantBonusEnergyToStudent(
  studentId: string,
  amount: number
): Promise<boolean> {
  const db = getRealtimeDb();
  if (!db || !studentId || amount <= 0) return false;

  try {
    await update(ref(db, `students/${studentId}`), {
      bonusEnergyTotal: increment(amount),
    });
    return true;
  } catch {
    return false;
  }
}

/** Tombol cadangan guru: menambahkan bonus Energi ke seluruh siswa terdaftar sekaligus. */
export async function grantBonusEnergyToAllStudents(
  studentIds: string[],
  amount: number
): Promise<boolean> {
  const db = getRealtimeDb();
  const validIds = studentIds.filter((id) => Boolean(id && id !== "local"));
  if (!db || validIds.length === 0 || amount <= 0) return false;

  const updates: Record<string, unknown> = {};
  for (const id of validIds) {
    updates[`students/${id}/bonusEnergyTotal`] = increment(amount);
  }

  try {
    await update(ref(db), updates);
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
        onData(parseSubmissionMap(val), true);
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

/**
 * Berlangganan khusus kiriman milik 1 siswa di jalur `studentSubmissions/{studentId}`.
 * Tidak membutuhkan `.indexOn` di Firebase Rules dan tidak mengunduh gambar milik teman sekelas.
 */
export function subscribeStudentSubmissions(
  studentId: string | undefined,
  onData: (items: RemoteKhatSubmission[], connected: boolean) => void
): () => void {
  const db = getRealtimeDb();
  if (!db || !studentId || studentId === "local") {
    onData([], false);
    return () => {};
  }

  try {
    const unsub = onValue(
      ref(db, `studentSubmissions/${studentId}`),
      (snapshot) => {
        const val = snapshot.val() as Record<string, Partial<RemoteKhatSubmission>> | null;
        onData(parseSubmissionMap(val), true);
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

/**
 * Menghapus seluruh data uji coba (students, submissions, studentSubmissions, rooms)
 * agar guru bisa memulai kelas nyata dari kondisi bersih.
 */
export async function clearAllTestDataInFirebase(): Promise<boolean> {
  const db = getRealtimeDb();
  if (!db) return false;

  try {
    await update(ref(db), {
      students: null,
      submissions: null,
      studentSubmissions: null,
      rooms: null,
    });
    return true;
  } catch {
    return false;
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

function normalizeDuration(raw: unknown): RoundDurationSec {
  if (raw === 60 || raw === 90 || raw === 120) return raw;
  return 90;
}

function normalizeStatus(raw: unknown): GameRoomStatus {
  if (raw === "playing" || raw === "break" || raw === "final") return raw;
  if (raw === "finished") return "final";
  return "waiting";
}

function normalizeTeamMode(raw: unknown): TeamMode {
  return raw === "manual" ? "manual" : "auto";
}

function normalizeRoom(code: string, raw: Partial<GameRoom>): GameRoom {
  const teams: Record<TeamId, { score: number }> = {
    lapis: { score: Number(raw.teams?.lapis?.score ?? 0) },
    terakota: { score: Number(raw.teams?.terakota?.score ?? 0) },
    emas: { score: Number(raw.teams?.emas?.score ?? 0) },
    plum: { score: Number(raw.teams?.plum?.score ?? 0) },
  };
  const teamBonus: Record<TeamId, number> = {
    lapis: Number(raw.teamBonus?.lapis ?? 0),
    terakota: Number(raw.teamBonus?.terakota ?? 0),
    emas: Number(raw.teamBonus?.emas ?? 0),
    plum: Number(raw.teamBonus?.plum ?? 0),
  };
  const rawNotice = raw.lastBonusNotice;
  const lastBonusNotice: RoomBonusNotice | null =
    rawNotice &&
    typeof rawNotice.id === "number" &&
    typeof rawNotice.amount === "number" &&
    rawNotice.team &&
    TEAM_MAP[rawNotice.team]
      ? {
          id: rawNotice.id,
          team: rawNotice.team,
          amount: rawNotice.amount,
          at: typeof rawNotice.at === "number" ? rawNotice.at : rawNotice.id,
        }
      : null;

  return {
    code: raw.code || code,
    status: normalizeStatus(raw.status),
    teamMode: normalizeTeamMode(raw.teamMode),
    round: typeof raw.round === "number" && raw.round >= 1 ? raw.round : 1,
    roundDurationSec: normalizeDuration(raw.roundDurationSec),
    roundEndsAt: typeof raw.roundEndsAt === "number" ? raw.roundEndsAt : null,
    targetSpans: typeof raw.targetSpans === "number" ? raw.targetSpans : 10,
    createdAt: typeof raw.createdAt === "number" ? raw.createdAt : Date.now(),
    startedAt: raw.startedAt ?? null,
    teams,
    teamBonus,
    lastBonusNotice,
    players: raw.players ?? {},
  };
}

/**
 * Berlangganan `.info/serverTimeOffset` Firebase agar hitung mundur ronde serentak
 * antara layar guru dan seluruh HP siswa tanpa terpengaruh selisih jam perangkat.
 */
export function subscribeServerTimeOffset(
  onOffset: (offsetMs: number) => void
): () => void {
  const db = getRealtimeDb();
  if (!db) {
    onOffset(0);
    return () => {};
  }

  try {
    return onValue(
      ref(db, ".info/serverTimeOffset"),
      (snapshot) => {
        const val = snapshot.val();
        onOffset(typeof val === "number" && Number.isFinite(val) ? val : 0);
      },
      () => {
        onOffset(0);
      }
    );
  } catch {
    onOffset(0);
    return () => {};
  }
}

export async function createGameRoom(
  targetSpans = 10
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
        teamMode: "auto",
        round: 1,
        roundDurationSec: 90,
        roundEndsAt: null,
        targetSpans,
        createdAt: Date.now(),
        startedAt: null,
        teams: {
          lapis: { score: 0 },
          terakota: { score: 0 },
          emas: { score: 0 },
          plum: { score: 0 },
        },
        teamBonus: {
          lapis: 0,
          terakota: 0,
          emas: 0,
          plum: 0,
        },
        lastBonusNotice: null,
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

export async function setJisrTeamMode(
  code: string,
  mode: TeamMode
): Promise<boolean> {
  const db = getRealtimeDb();
  const cleanCode = code.trim().toUpperCase();
  if (!db || !cleanCode || (mode !== "auto" && mode !== "manual")) return false;

  try {
    const res = await runTransaction(ref(db, `rooms/${cleanCode}`), (current) => {
      if (!current || typeof current !== "object") return current;
      const roomObj = current as Partial<GameRoom>;
      if (normalizeStatus(roomObj.status) !== "waiting") return undefined;
      return {
        ...roomObj,
        teamMode: mode,
      };
    });
    return res.committed;
  } catch {
    return false;
  }
}

export async function moveJisrParticipantTeam(
  code: string,
  studentId: string,
  targetTeamId: TeamId
): Promise<boolean> {
  const db = getRealtimeDb();
  const cleanCode = code.trim().toUpperCase();
  if (!db || !cleanCode || !studentId || !TEAM_MAP[targetTeamId]) return false;

  try {
    const res = await runTransaction(ref(db, `rooms/${cleanCode}`), (current) => {
      if (!current || typeof current !== "object") return current;
      const roomObj = current as Partial<GameRoom>;
      if (normalizeStatus(roomObj.status) !== "waiting") return undefined;

      const playersMap: Record<string, RoomPlayer> =
        roomObj.players && typeof roomObj.players === "object"
          ? { ...(roomObj.players as Record<string, RoomPlayer>) }
          : {};

      const existing = playersMap[studentId];
      if (!existing) return undefined;
      if (existing.team === targetTeamId) return roomObj;

      playersMap[studentId] = {
        ...existing,
        team: targetTeamId,
      };

      return {
        ...roomObj,
        players: playersMap,
      };
    });
    return res.committed;
  } catch {
    return false;
  }
}

export type JoinGameRoomResult =
  | { ok: true; room: GameRoom; team: TeamId; needsTeamSelection?: false }
  | { ok: true; room: GameRoom; team: null; needsTeamSelection: true }
  | { ok: false; error: string };

export async function joinGameRoom(
  code: string,
  student: { studentId: string; name: string },
  preferredTeamId?: TeamId
): Promise<JoinGameRoomResult> {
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

    const teamIds: TeamId[] = ["lapis", "terakota", "emas", "plum"];
    const validPreferred =
      preferredTeamId && TEAM_MAP[preferredTeamId] ? preferredTeamId : null;
    let assignedTeam: TeamId = "lapis";
    let needsTeamSelection = false;

    const txResult = await runTransaction(roomRef, (current) => {
      needsTeamSelection = false;
      if (!current || typeof current !== "object") return current;

      const roomObj = current as Partial<GameRoom>;
      const roomStatus = normalizeStatus(roomObj.status);
      const roomTeamMode = normalizeTeamMode(roomObj.teamMode);
      const playersMap: Record<string, RoomPlayer> =
        roomObj.players && typeof roomObj.players === "object"
          ? { ...(roomObj.players as Record<string, RoomPlayer>) }
          : {};

      const existing = playersMap[student.studentId];
      if (existing && TEAM_MAP[existing.team]) {
        if (roomTeamMode === "manual" && roomStatus === "waiting" && validPreferred) {
          assignedTeam = validPreferred;
          playersMap[student.studentId] = {
            ...existing,
            name: student.name,
            team: validPreferred,
          };
          return {
            ...roomObj,
            players: playersMap,
          };
        }

        assignedTeam = existing.team;
        if (existing.name !== student.name) {
          playersMap[student.studentId] = {
            ...existing,
            name: student.name,
          };
          return {
            ...roomObj,
            players: playersMap,
          };
        }
        return roomObj;
      }

      if (roomTeamMode === "manual") {
        if (validPreferred) {
          assignedTeam = validPreferred;
          playersMap[student.studentId] = {
            studentId: student.studentId,
            name: student.name,
            team: validPreferred,
            points: 0,
            joinedAt: Date.now(),
          };
          return {
            ...roomObj,
            players: playersMap,
          };
        }

        if (roomStatus === "waiting" || roomStatus === "playing" || roomStatus === "break") {
          needsTeamSelection = true;
          return undefined;
        }
      }

      const counts: Record<TeamId, number> = {
        lapis: 0,
        terakota: 0,
        emas: 0,
        plum: 0,
      };
      for (const player of Object.values(playersMap)) {
        if (player?.team && counts[player.team] !== undefined) {
          counts[player.team] += 1;
        }
      }

      const minCount = Math.min(...teamIds.map((t) => counts[t]));
      const candidates = teamIds.filter((t) => counts[t] === minCount);
      // Urutan deterministik + variasi ringan berdasarkan total pemain agar pembagian benar-benar merata
      const totalPlayers = Object.keys(playersMap).length;
      assignedTeam = candidates[totalPlayers % candidates.length];

      playersMap[student.studentId] = {
        studentId: student.studentId,
        name: student.name,
        team: assignedTeam,
        points: 0,
        joinedAt: Date.now(),
      };

      return {
        ...roomObj,
        players: playersMap,
      };
    });

    if (needsTeamSelection) {
      const latestRoomSnap = await get(roomRef);
      const updatedRoom = normalizeRoom(
        cleanCode,
        (latestRoomSnap.exists() ? latestRoomSnap.val() : snap.val()) as Partial<GameRoom>
      );
      return { ok: true, room: updatedRoom, team: null, needsTeamSelection: true };
    }

    if (!txResult.committed) {
      return {
        ok: false,
        error: "Gagal bergabung ke ruang. Silakan coba ketuk Gabung lagi.",
      };
    }

    const latestRoomSnap = await get(roomRef);
    const updatedRoom = normalizeRoom(
      cleanCode,
      (latestRoomSnap.exists() ? latestRoomSnap.val() : snap.val()) as Partial<GameRoom>
    );
    const finalTeam = updatedRoom.players?.[student.studentId]?.team ?? assignedTeam;

    return { ok: true, room: updatedRoom, team: finalTeam };
  } catch {
    return {
      ok: false,
      error: "Gagal bergabung ke ruang. Periksa koneksi internet lalu coba lagi.",
    };
  }
}

/** Memulai ronde (dari waiting -> Ronde 1, atau dari break -> Ronde berikutnya) dengan timer tersinkronisasi server. */
export async function startGameRoomRound(
  code: string,
  options: {
    round: number;
    durationSec: RoundDurationSec;
    serverTimeOffsetMs: number;
  }
): Promise<boolean> {
  const db = getRealtimeDb();
  const cleanCode = code.trim().toUpperCase();
  if (!db || !cleanCode) return false;

  const nowServer = Date.now() + options.serverTimeOffsetMs;
  const roundEndsAt = nowServer + options.durationSec * 1000;

  try {
    await update(ref(db, `rooms/${cleanCode}`), {
      status: "playing",
      round: Math.max(1, options.round),
      roundDurationSec: options.durationSec,
      startedAt: nowServer,
      roundEndsAt,
    });
    return true;
  } catch {
    return false;
  }
}

/**
 * Mengalihkan ronde yang sedang berjalan ke fase `break` (Jeda Antar-Ronde) secara atomik.
 * Memeriksa kesesuaian `expectedRound` agar timer otomatis dan tombol manual tidak saling menimpa.
 */
export async function enterGameRoomBreak(
  code: string,
  expectedRound?: number
): Promise<boolean> {
  const db = getRealtimeDb();
  const cleanCode = code.trim().toUpperCase();
  if (!db || !cleanCode) return false;

  try {
    const res = await runTransaction(ref(db, `rooms/${cleanCode}`), (current) => {
      if (!current || typeof current !== "object") return current;
      const roomObj = current as Partial<GameRoom>;
      if (roomObj.status !== "playing") return undefined;
      if (typeof expectedRound === "number" && roomObj.round !== expectedRound) {
        return undefined;
      }
      return {
        ...roomObj,
        status: "break",
        roundEndsAt: null,
      };
    });
    return res.committed;
  } catch {
    return false;
  }
}

/** Mengakhiri pertandingan ke panggung Juara Final (`status = "final"`). */
export async function finalizeGameRoom(code: string): Promise<boolean> {
  const db = getRealtimeDb();
  const cleanCode = code.trim().toUpperCase();
  if (!db || !cleanCode) return false;

  try {
    await update(ref(db, `rooms/${cleanCode}`), {
      status: "final",
      roundEndsAt: null,
    });
    return true;
  } catch {
    return false;
  }
}

/** Memberikan poin bonus guru (+1 atau +2) kepada satu tim secara atomik beserta spanduk notifikasi. */
export async function grantTeamBonusInRoom(
  code: string,
  team: TeamId,
  amount: 1 | 2
): Promise<boolean> {
  const db = getRealtimeDb();
  const cleanCode = code.trim().toUpperCase();
  if (!db || !cleanCode || (amount !== 1 && amount !== 2)) return false;

  const now = Date.now();
  try {
    await update(ref(db, `rooms/${cleanCode}`), {
      [`teamBonus/${team}`]: increment(amount),
      lastBonusNotice: {
        id: now,
        team,
        amount,
        at: now,
      },
    });
    return true;
  } catch {
    return false;
  }
}

/** Mereset seluruh pertandingan ke kondisi awal (`waiting`, Ronde 1, skor/bonus/poin siswa = 0) sambil mempertahankan anggota tim. */
export async function resetGameRoomMatch(
  code: string,
  currentRoom: GameRoom
): Promise<boolean> {
  const db = getRealtimeDb();
  const cleanCode = code.trim().toUpperCase();
  if (!db || !cleanCode) return false;

  try {
    const updates: Record<string, unknown> = {
      status: "waiting",
      round: 1,
      startedAt: null,
      roundEndsAt: null,
      lastBonusNotice: null,
      "teams/lapis/score": 0,
      "teams/terakota/score": 0,
      "teams/emas/score": 0,
      "teams/plum/score": 0,
      "teamBonus/lapis": 0,
      "teamBonus/terakota": 0,
      "teamBonus/emas": 0,
      "teamBonus/plum": 0,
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
