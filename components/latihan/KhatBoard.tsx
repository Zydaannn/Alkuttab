"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  Check,
  ChevronLeft,
  ChevronRight,
  Clock,
  Eraser,
  Eye,
  EyeOff,
  Keyboard,
  MessageSquareText,
  PenTool,
  Play,
  Send,
  Square,
  Trash2,
  Undo2,
  Zap,
} from "lucide-react";
import ArabicKeyboard from "@/components/chapter/ArabicKeyboard";
import type { MufrodatItem } from "@/data/chapters";
import { hasArabicText } from "@/lib/arabic";
import { resolveClassCode } from "@/lib/classes";
import {
  pushSubmissionToFirebase,
  subscribeStudentSubmissions,
  type RemoteKhatSubmission,
} from "@/lib/realtime";
import { playSuccess } from "@/lib/sfx";
import {
  getCanvasSubmissions,
  saveCanvasSubmission,
  type KhatSubmissionMode,
} from "@/lib/student";
import { useSingleAudio } from "@/lib/useSingleAudio";
import { useStudent } from "@/lib/useStudent";

type Mode = KhatSubmissionMode;

interface Point {
  x: number;
  y: number;
}
interface Stroke {
  color: string;
  size: number;
  erase: boolean;
  pts: Point[];
}

const INKS = [
  { id: "lapis", label: "Biru Lapis", color: "#1B355C" },
  { id: "arang", label: "Arang", color: "#1E1B18" },
  { id: "terakota", label: "Terakota", color: "#D8633C" },
];
const SIZES = [
  { id: "tipis", label: "Kuas tipis", size: 3, dot: 5 },
  { id: "sedang", label: "Kuas sedang", size: 6, dot: 8 },
  { id: "tebal", label: "Kuas tebal", size: 11, dot: 11 },
];

function paintStroke(ctx: CanvasRenderingContext2D, s: Stroke) {
  ctx.save();
  ctx.globalCompositeOperation = s.erase ? "destination-out" : "source-over";
  ctx.strokeStyle = s.color;
  ctx.fillStyle = s.color;
  ctx.lineCap = "round";
  ctx.lineJoin = "round";
  const w = s.erase ? s.size * 2.4 : s.size;
  ctx.lineWidth = w;
  const p = s.pts;
  if (p.length === 1) {
    ctx.beginPath();
    ctx.arc(p[0].x, p[0].y, w / 2, 0, Math.PI * 2);
    ctx.fill();
  } else if (p.length > 1) {
    ctx.beginPath();
    ctx.moveTo(p[0].x, p[0].y);
    for (let i = 1; i < p.length - 1; i++) {
      const mx = (p[i].x + p[i + 1].x) / 2;
      const my = (p[i].y + p[i + 1].y) / 2;
      ctx.quadraticCurveTo(p[i].x, p[i].y, mx, my);
    }
    ctx.lineTo(p[p.length - 1].x, p[p.length - 1].y);
    ctx.stroke();
  }
  ctx.restore();
}

interface Props {
  words: MufrodatItem[];
}

export default function KhatBoard({ words }: Props) {
  const wrapRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const strokesRef = useRef<Stroke[]>([]);
  const currentRef = useRef<Stroke | null>(null);
  const pointerIdRef = useRef<number | null>(null);

  const [mode, setMode] = useState<Mode>("contoh");
  const [rawWordIdx, setWordIdx] = useState(0);
  const [inkId, setInkId] = useState("lapis");
  const [sizeId, setSizeId] = useState("sedang");
  const [erasing, setErasing] = useState(false);
  const [showLines, setShowLines] = useState(true);
  const [showGhost, setShowGhost] = useState(true);
  const [strokeCount, setStrokeCount] = useState(0);
  const { student } = useStudent();
  const [note, setNote] = useState("");
  const [keyboardOpen, setKeyboardOpen] = useState(false);
  const [useNativeKeyboard, setUseNativeKeyboard] = useState(false);
  const noteInputRef = useRef<HTMLInputElement>(null);
  const [submitting, setSubmitting] = useState(false);
  const [remoteSubmissions, setRemoteSubmissions] = useState<RemoteKhatSubmission[]>([]);
  const [localVersion, setLocalVersion] = useState(0);
  const [result, setResult] = useState<
    | null
    | { kind: "ok"; submittedMode: Mode; synced: boolean }
    | { kind: "empty" }
    | { kind: "fail" }
  >(null);

  const { playingId, errorId, toggle, stop } = useSingleAudio();
  // Pengaman clamp bila panjang `words` berkurang realtime (mis. guru menghapus mufrodat).
  const safeWordIdx = words.length > 0 ? Math.min(rawWordIdx, words.length - 1) : 0;
  const word = words[safeWordIdx];
  const currentWordId = word?.id ?? null;

  useEffect(() => {
    stop();
  }, [currentWordId, stop]);

  const toggleNativeKeyboard = () => {
    setUseNativeKeyboard((prev) => {
      const next = !prev;
      if (next) {
        window.setTimeout(() => noteInputRef.current?.focus(), 40);
      } else {
        noteInputRef.current?.blur();
      }
      return next;
    });
  };

  useEffect(() => {
    const unsub = subscribeStudentSubmissions(student?.studentId, (items) => {
      setRemoteSubmissions(items);
    });
    return unsub;
  }, [student?.studentId]);

  const myHistory = useMemo<RemoteKhatSubmission[]>(() => {
    const myId = student?.studentId;
    const myName = student?.name?.trim().toLowerCase();
    const map = new Map<string, RemoteKhatSubmission>();

    for (const local of getCanvasSubmissions()) {
      const belongsToMe =
        (myId && local.studentId === myId) ||
        (!local.studentId && myName && local.studentName.trim().toLowerCase() === myName);
      if (!belongsToMe) continue;
      map.set(local.id, {
        id: local.id,
        studentId: local.studentId ?? myId ?? "local",
        studentName: local.studentName,
        classCode: resolveClassCode(local.classCode ?? student?.classCode),
        mode: local.mode ?? (local.wordTarget === "Tulis Bebas" ? "bebas" : "contoh"),
        wordTarget: local.wordTarget || "Tulis Bebas",
        note: local.note,
        imageDataUrl: local.imageDataUrl,
        createdAt: local.createdAt,
        grade: local.grade ?? "",
        feedback: local.feedback ?? "",
        gradedAt: local.gradedAt,
        energyAwarded: typeof local.energyAwarded === "number" ? local.energyAwarded : 0,
      });
    }

    for (const remote of remoteSubmissions) {
      const belongsToMe =
        (myId && remote.studentId === myId) ||
        (myName && remote.studentName.trim().toLowerCase() === myName);
      if (!belongsToMe) continue;
      map.set(remote.id, remote);
    }

    return Array.from(map.values()).sort(
      (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    );
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [student?.studentId, student?.name, remoteSubmissions, localVersion]);

  const redraw = useCallback(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;
    ctx.save();
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.restore();
    for (const s of strokesRef.current) paintStroke(ctx, s);
  }, []);

  // Kalibrasi devicePixelRatio + getBoundingClientRect
  useEffect(() => {
    const wrap = wrapRef.current;
    const canvas = canvasRef.current;
    if (!wrap || !canvas) return;

    const fit = () => {
      const rect = wrap.getBoundingClientRect();
      const dpr = window.devicePixelRatio || 1;
      canvas.width = Math.max(1, Math.round(rect.width * dpr));
      canvas.height = Math.max(1, Math.round(rect.height * dpr));
      const ctx = canvas.getContext("2d");
      ctx?.setTransform(dpr, 0, 0, dpr, 0, 0);
      redraw();
    };
    fit();
    const ro = new ResizeObserver(fit);
    ro.observe(wrap);
    return () => ro.disconnect();
  }, [redraw]);

  const clearAll = useCallback(() => {
    strokesRef.current = [];
    currentRef.current = null;
    setStrokeCount(0);
    redraw();
  }, [redraw]);

  const toPoint = (e: React.PointerEvent | PointerEvent): Point => {
    const rect = canvasRef.current!.getBoundingClientRect();
    return { x: e.clientX - rect.left, y: e.clientY - rect.top };
  };

  const onPointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (e.pointerType === "mouse" && e.button !== 0) return;
    e.preventDefault();
    e.currentTarget.setPointerCapture(e.pointerId);
    pointerIdRef.current = e.pointerId;
    setResult(null);

    const ink = INKS.find((i) => i.id === inkId)!;
    const size = SIZES.find((s) => s.id === sizeId)!.size;
    const stroke: Stroke = {
      color: ink.color,
      size,
      erase: erasing,
      pts: [toPoint(e)],
    };
    currentRef.current = stroke;
    const ctx = canvasRef.current?.getContext("2d");
    if (ctx) paintStroke(ctx, stroke);
  };

  const onPointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const stroke = currentRef.current;
    if (!stroke || pointerIdRef.current !== e.pointerId) return;
    e.preventDefault();
    const ctx = canvasRef.current?.getContext("2d");
    if (!ctx) return;

    const native = e.nativeEvent;
    const events =
      typeof native.getCoalescedEvents === "function" ? native.getCoalescedEvents() : [];
    const list = events.length ? events : [native];

    for (const ev of list) {
      const prev = stroke.pts[stroke.pts.length - 1];
      const next = toPoint(ev);
      if (Math.hypot(next.x - prev.x, next.y - prev.y) < 0.6) continue;
      stroke.pts.push(next);

      const n = stroke.pts.length;
      const a = stroke.pts[n - 3] ?? stroke.pts[n - 2];
      const b = stroke.pts[n - 2];
      const c = stroke.pts[n - 1];
      const start = { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 };
      const end = { x: (b.x + c.x) / 2, y: (b.y + c.y) / 2 };
      ctx.save();
      ctx.globalCompositeOperation = stroke.erase ? "destination-out" : "source-over";
      ctx.strokeStyle = stroke.color;
      ctx.lineWidth = stroke.erase ? stroke.size * 2.4 : stroke.size;
      ctx.lineCap = "round";
      ctx.lineJoin = "round";
      ctx.beginPath();
      ctx.moveTo(start.x, start.y);
      ctx.quadraticCurveTo(b.x, b.y, end.x, end.y);
      ctx.stroke();
      ctx.restore();
    }
  };

  const endStroke = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (pointerIdRef.current !== e.pointerId) return;
    pointerIdRef.current = null;
    const stroke = currentRef.current;
    currentRef.current = null;
    if (stroke) {
      strokesRef.current.push(stroke);
      setStrokeCount(strokesRef.current.length);
    }
  };

  const undo = () => {
    strokesRef.current.pop();
    setStrokeCount(strokesRef.current.length);
    redraw();
  };

  const changeWord = (delta: number) => {
    if (words.length === 0) return;
    stop();
    clearAll();
    setResult(null);
    setWordIdx((i) => {
      const base = Math.min(i, words.length - 1);
      return (base + delta + words.length) % words.length;
    });
  };

  const changeMode = (next: Mode) => {
    if (next === mode) return;
    stop();
    clearAll();
    setResult(null);
    setMode(next);
  };

  const hasInk = strokesRef.current.some((s) => !s.erase);

  const submit = async () => {
    const canvas = canvasRef.current;
    if (!canvas || submitting) return;
    if (!hasInk) {
      setResult({ kind: "empty" });
      return;
    }

    setSubmitting(true);
    try {
      const scale = Math.min(1, 480 / canvas.width);
      const off = document.createElement("canvas");
      off.width = Math.max(1, Math.round(canvas.width * scale));
      off.height = Math.max(1, Math.round(canvas.height * scale));
      const octx = off.getContext("2d");
      if (!octx) return;
      octx.fillStyle = "#FFFDF9";
      octx.fillRect(0, 0, off.width, off.height);
      octx.drawImage(canvas, 0, 0, off.width, off.height);

      let imageDataUrl = off.toDataURL("image/webp", 0.65);
      if (imageDataUrl.startsWith("data:image/png")) {
        imageDataUrl = off.toDataURL("image/jpeg", 0.65);
      }

      const wordTarget = mode === "contoh" && word ? word.arabic : "Tulis Bebas";
      const cleanNote = note.trim();

      const { submission, stored } = saveCanvasSubmission({
        imageDataUrl,
        note: cleanNote,
        mode,
        wordTarget,
      });

      const remoteRecord: RemoteKhatSubmission = {
        id: submission.id,
        studentId: submission.studentId ?? student?.studentId ?? "local",
        studentName: submission.studentName,
        classCode: resolveClassCode(submission.classCode ?? student?.classCode),
        mode,
        wordTarget,
        note: cleanNote,
        imageDataUrl,
        createdAt: submission.createdAt,
        grade: "",
        feedback: "",
        energyAwarded: 0,
      };

      const synced = await Promise.race<boolean>([
        pushSubmissionToFirebase(remoteRecord),
        new Promise<boolean>((resolve) => {
          window.setTimeout(() => resolve(false), 8000);
        }),
      ]);

      if (stored || synced) {
        playSuccess();
        setLocalVersion((v) => v + 1);
        setResult({
          kind: "ok",
          submittedMode: mode,
          synced,
        });
        clearAll();
        setNote("");
        setKeyboardOpen(false);
      } else {
        setResult({ kind: "fail" });
      }
    } finally {
      setSubmitting(false);
    }
  };

  const ink = INKS.find((i) => i.id === inkId)!;
  const isLongWord = Boolean(word && (word.arabic.includes(" ") || word.arabic.length > 11));
  const noteIsArabic = hasArabicText(note);

  // Garis bantu menulis Arab halus di atas perkamen
  const linesBg = !showLines
    ? undefined
    : mode === "bebas"
      ? "repeating-linear-gradient(to bottom, transparent 0 51px, rgb(201 150 59 / 0.28) 51px 52px)"
      : "linear-gradient(to bottom, transparent calc(24% - 1px), rgb(201 150 59 / 0.28) calc(24% - 1px) 24%, transparent 24%, transparent calc(42% - 1px), rgb(201 150 59 / 0.36) calc(42% - 1px) 42%, transparent 42%, transparent calc(66% - 1px), rgb(27 53 92 / 0.22) calc(66% - 1px) 66%, transparent 66%, transparent calc(82% - 1px), rgb(201 150 59 / 0.25) calc(82% - 1px) 82%, transparent 82%)";

  return (
    <section
      aria-label="Studio Papan Khat"
      className="rounded-2xl border border-brass/60 bg-parchment/80 p-3.5 shadow-[var(--shadow-paper)] sm:p-5"
    >
      {/* Baris atas: pemilih mode di tengah + judul kaligrafi */}
      <div className="relative flex flex-wrap items-center justify-center gap-3 md:justify-between">
        <div className="hidden md:block md:w-32" aria-hidden />

        <div
          role="radiogroup"
          aria-label="Mode latihan"
          className="inline-grid grid-cols-2 rounded-full border border-rule bg-parchment-deep/80 p-1"
        >
          {(
            [
              { id: "contoh", label: "Contoh Kata" },
              { id: "bebas", label: "Tulis Bebas" },
            ] as const
          ).map((m) => (
            <button
              key={m.id}
              type="button"
              role="radio"
              aria-checked={mode === m.id}
              onClick={() => changeMode(m.id)}
              className={`min-h-10 rounded-full px-4 text-xs font-semibold transition-all sm:px-5 sm:text-sm ${
                mode === m.id
                  ? "bg-ivory text-lapis shadow-sm"
                  : "text-ink-soft hover:text-lapis"
              }`}
            >
              {m.label}
            </button>
          ))}
        </div>

        <h2
          lang="ar"
          dir="rtl"
          className="hidden font-calligraphy text-3xl font-bold leading-loose text-lapis md:block"
        >
          لَوْحَةُ الْخَطِّ
        </h2>
      </div>

      {/* Baris kartu contoh kata ringkas + saklar Garis bantu */}
      <div className="mt-3 flex flex-wrap items-center justify-center gap-3">
        {mode === "contoh" && word && (
          <div className="flex w-full max-w-full items-center justify-between gap-2 rounded-xl border border-rule bg-ivory px-2.5 py-1.5 shadow-[var(--shadow-paper)] sm:inline-flex sm:w-auto sm:gap-3 sm:px-3.5">
            <div className="flex shrink-0 items-center gap-0.5">
              <button
                type="button"
                onClick={() => changeWord(1)}
                aria-label="Kata berikutnya"
                className="grid h-10 w-8 place-items-center rounded-lg text-ink-soft transition-colors hover:bg-parchment-deep/60 hover:text-lapis sm:w-9"
              >
                <ChevronLeft className="h-4 w-4" strokeWidth={2.1} />
              </button>
              <span className="min-w-8 text-center text-[0.7rem] font-semibold tabular-nums text-ink-soft sm:min-w-9">
                {safeWordIdx + 1}/{words.length}
              </span>
              <button
                type="button"
                onClick={() => changeWord(-1)}
                aria-label="Kata sebelumnya"
                className="grid h-10 w-8 place-items-center rounded-lg text-ink-soft transition-colors hover:bg-parchment-deep/60 hover:text-lapis sm:w-9"
              >
                <ChevronRight className="h-4 w-4" strokeWidth={2.1} />
              </button>
            </div>

            <div className="flex min-w-0 flex-1 items-center justify-end gap-2 border-l border-rule/80 pl-2 sm:flex-none sm:gap-2.5 sm:pl-3">
              <div className="min-w-0 text-right">
                <p
                  lang="ar"
                  dir="rtl"
                  className={`font-calligraphy font-bold leading-loose text-lapis ${
                    isLongWord ? "text-2xl sm:text-3xl" : "text-3xl sm:text-[2.1rem]"
                  }`}
                >
                  {word.arabic}
                </p>
                <p className="-mt-2 truncate text-[0.7rem] font-semibold text-ink-soft">
                  {word.meaning}
                </p>
              </div>

              {word.audioPath && (
                <button
                  type="button"
                  onClick={() => toggle(word.id, word.audioPath)}
                  aria-pressed={playingId === word.id}
                  aria-label={
                    playingId === word.id
                      ? `Hentikan audio ${word.meaning}`
                      : `Putar audio ${word.meaning}`
                  }
                  className={`grid h-10 w-10 shrink-0 place-items-center rounded-full transition-colors shadow-sm ${
                    playingId === word.id
                      ? "bg-lapis text-parchment"
                      : "bg-terracotta text-ivory hover:bg-terracotta-deep"
                  }`}
                >
                  {playingId === word.id ? (
                    <Square className="h-3.5 w-3.5 fill-current" />
                  ) : (
                    <Play className="ml-0.5 h-4 w-4 fill-current" />
                  )}
                </button>
              )}
            </div>
          </div>
        )}

        <div className="flex flex-wrap items-center justify-center gap-3">
          {/* Saklar Garis bantu */}
          <button
            type="button"
            role="switch"
            aria-checked={showLines}
            onClick={() => setShowLines((v) => !v)}
            className="inline-flex min-h-11 items-center gap-2.5 rounded-full px-2 text-xs font-semibold text-ink transition-colors hover:text-lapis"
          >
            <span
              aria-hidden
              className={`relative inline-flex h-6 w-11 shrink-0 items-center rounded-full border transition-colors ${
                showLines
                  ? "border-brass bg-brass/40"
                  : "border-rule bg-parchment-deep/80"
              }`}
            >
              <span
                className={`inline-block h-4 w-4 rounded-full bg-ivory shadow-sm transition-transform duration-200 ${
                  showLines ? "translate-x-5" : "translate-x-1"
                }`}
              />
            </span>
            <span>Garis bantu</span>
          </button>

          {mode === "contoh" && (
            <button
              type="button"
              role="switch"
              aria-checked={showGhost}
              onClick={() => setShowGhost((v) => !v)}
              className={`inline-flex min-h-10 items-center gap-1.5 rounded-full border px-3 text-xs font-semibold transition-colors ${
                showGhost
                  ? "border-brass/70 bg-ivory text-lapis"
                  : "border-rule bg-parchment/70 text-ink-soft hover:text-lapis"
              }`}
            >
              {showGhost ? (
                <Eye className="h-3.5 w-3.5 text-brass-deep" strokeWidth={2} />
              ) : (
                <EyeOff className="h-3.5 w-3.5" strokeWidth={2} />
              )}
              Bayangan
            </button>
          )}
        </div>

        {errorId === word?.id && (
          <p role="alert" className="w-full text-center text-xs font-medium text-terracotta-deep">
            Audio gagal diputar. Pastikan suara perangkat aktif.
          </p>
        )}
      </div>

      {/* Kanvas Perkamen Berbingkai Garis Kuningan Tipis */}
      <div className="relative mt-3.5">
        <div
          ref={wrapRef}
          className="relative h-[18.5rem] overflow-hidden rounded-2xl border border-[#D8C6A3] bg-ivory shadow-[var(--shadow-paper)] sm:h-[22rem]"
          style={{ backgroundImage: linesBg }}
        >
          {/* Bingkai dalam kuningan ganda halus */}
          <div
            aria-hidden
            className="pointer-events-none absolute inset-2.5 rounded-xl border border-brass/40"
          />

          {mode === "contoh" && showGhost && word && (
            <div
              aria-hidden
              className="pointer-events-none absolute inset-0 flex items-center justify-center px-5 text-center select-none"
            >
              <span
                lang="ar"
                dir="rtl"
                className="max-w-full font-calligraphy font-bold leading-loose text-lapis/14"
                style={{
                  fontSize: isLongWord
                    ? "clamp(2.35rem, 9.5vw, 5.75rem)"
                    : "clamp(3.6rem, 14vw, 7.75rem)",
                }}
              >
                {word.arabic}
              </span>
            </div>
          )}

          {strokeCount === 0 && mode === "bebas" && (
            <p className="pointer-events-none absolute inset-x-0 top-5 text-center text-xs font-medium text-ink-soft/75">
              Tulis kalimat Arab apa saja di atas kanvas ini
            </p>
          )}

          <canvas
            ref={canvasRef}
            role="img"
            aria-label="Kanvas menulis khat"
            className="absolute inset-0 h-full w-full"
            style={{
              touchAction: "none",
              cursor: erasing ? "cell" : "crosshair",
            }}
            onPointerDown={onPointerDown}
            onPointerMove={onPointerMove}
            onPointerUp={endStroke}
            onPointerCancel={endStroke}
          />

          <span
            aria-hidden
            className="pointer-events-none absolute right-5 top-5 h-2.5 w-2.5 rounded-full border border-black/10"
            style={{ background: erasing ? "transparent" : ink.color }}
          />
        </div>

        {/* Floating Studio Dock di tepi bawah kanvas (2 baris rapi di HP, 1 baris di sm+) */}
        <div className="relative z-10 mt-2.5 flex flex-col items-center gap-2 sm:-mt-6 sm:flex-row sm:flex-wrap sm:justify-between sm:px-5">
          <div className="hidden lg:block lg:w-28" aria-hidden />

          <div
            aria-label="Alat kaligrafi"
            className="flex w-full flex-col items-center gap-1.5 rounded-2xl border border-rule bg-ivory/98 px-2.5 py-2 shadow-[var(--shadow-paper-lift)] backdrop-blur-sm sm:inline-flex sm:w-auto sm:flex-row sm:gap-1 sm:px-2 sm:py-1.5"
          >
            {/* Grup 1: Pena, Warna Tinta, Ukuran Kuas */}
            <div className="flex w-full items-center justify-between gap-1 sm:w-auto sm:justify-center">
              {/* Ikon Pena */}
              <button
                type="button"
                onClick={() => setErasing(false)}
                aria-pressed={!erasing}
                aria-label="Mode pena"
                title="Pena"
                className={`grid h-10 w-10 place-items-center rounded-xl border transition-colors ${
                  !erasing
                    ? "border-brass/70 bg-parchment-deep/75 text-lapis"
                    : "border-transparent text-ink-soft hover:bg-parchment-deep/50 hover:text-lapis"
                }`}
              >
                <PenTool className="h-4.5 w-4.5" strokeWidth={1.9} />
              </button>

              <span aria-hidden className="h-6 w-px bg-rule sm:mx-0.5" />

              {/* Pilihan Warna Tinta */}
              <div role="radiogroup" aria-label="Warna tinta" className="flex items-center gap-0.5">
                {INKS.map((i) => {
                  const selected = !erasing && inkId === i.id;
                  return (
                    <button
                      key={i.id}
                      type="button"
                      role="radio"
                      aria-checked={selected}
                      aria-label={i.label}
                      title={i.label}
                      onClick={() => {
                        setInkId(i.id);
                        setErasing(false);
                      }}
                      className={`grid h-10 w-9 place-items-center rounded-lg border transition-colors ${
                        selected
                          ? "border-brass bg-brass/15"
                          : "border-transparent hover:bg-parchment-deep/50"
                      }`}
                    >
                      <span
                        className="h-6 w-6 rounded-md border border-black/10 shadow-xs"
                        style={{ background: i.color }}
                      />
                    </button>
                  );
                })}
              </div>

              <span aria-hidden className="h-6 w-px bg-rule sm:mx-0.5" />

              {/* Titik Ukuran Kuas */}
              <div role="radiogroup" aria-label="Ukuran kuas" className="flex items-center">
                {SIZES.map((s) => {
                  const selected = sizeId === s.id;
                  return (
                    <button
                      key={s.id}
                      type="button"
                      role="radio"
                      aria-checked={selected}
                      aria-label={s.label}
                      title={s.label}
                      onClick={() => setSizeId(s.id)}
                      className={`grid h-10 w-8 place-items-center rounded-lg border transition-colors ${
                        selected
                          ? "border-lapis/50 bg-lapis/10"
                          : "border-transparent hover:bg-parchment-deep/50"
                      }`}
                    >
                      <span
                        className="rounded-full bg-ink"
                        style={{ width: s.dot, height: s.dot }}
                      />
                    </button>
                  );
                })}
              </div>
            </div>

            <span aria-hidden className="hidden h-6 w-px bg-rule sm:mx-0.5 sm:block" />

            {/* Grup 2: Penghapus, Undo, Hapus Semua (+ tombol Keyboard Arab di baris yang sama pada HP) */}
            <div className="flex w-full items-center justify-between gap-1 border-t border-rule/70 pt-1.5 sm:w-auto sm:justify-center sm:border-t-0 sm:pt-0">
              <div className="flex items-center gap-0.5">
                <button
                  type="button"
                  onClick={() => setErasing((v) => !v)}
                  aria-pressed={erasing}
                  aria-label="Penghapus"
                  title="Penghapus"
                  className={`grid h-10 w-10 place-items-center rounded-lg border transition-colors ${
                    erasing
                      ? "border-lapis bg-lapis text-parchment"
                      : "border-transparent text-ink-soft hover:bg-parchment-deep/50 hover:text-lapis"
                  }`}
                >
                  <Eraser className="h-4.5 w-4.5" strokeWidth={1.9} />
                </button>

                <button
                  type="button"
                  onClick={undo}
                  disabled={strokeCount === 0}
                  aria-label="Urungkan goresan"
                  title="Undo"
                  className="grid h-10 w-10 place-items-center rounded-lg text-lapis transition-colors hover:bg-parchment-deep/50 disabled:opacity-35"
                >
                  <Undo2 className="h-4.5 w-4.5" strokeWidth={1.9} />
                </button>

                <button
                  type="button"
                  onClick={clearAll}
                  disabled={strokeCount === 0}
                  aria-label="Hapus semua goresan"
                  title="Hapus Semua"
                  className="grid h-10 w-10 place-items-center rounded-lg text-terracotta-deep transition-colors hover:bg-terracotta/10 disabled:opacity-35"
                >
                  <Trash2 className="h-4.5 w-4.5" strokeWidth={1.9} />
                </button>
              </div>

              {/* Tombol Keyboard Arab menyatu rapi di baris ke-2 khusus HP */}
              <button
                type="button"
                onClick={() => setKeyboardOpen((v) => !v)}
                aria-pressed={keyboardOpen}
                className={`inline-flex h-10 items-center gap-1.5 rounded-full px-3.5 text-xs font-semibold shadow-sm transition-colors sm:hidden ${
                  keyboardOpen
                    ? "bg-lapis text-parchment"
                    : "bg-terracotta text-ivory hover:bg-terracotta-deep"
                }`}
              >
                <Keyboard className="h-4 w-4" strokeWidth={1.9} />
                Keyboard Arab
              </button>
            </div>
          </div>

          {/* Tombol Pil Terakota Keyboard Arab (tablet & desktop) */}
          <button
            type="button"
            onClick={() => setKeyboardOpen((v) => !v)}
            aria-pressed={keyboardOpen}
            className={`hidden h-11 items-center gap-1.5 rounded-full px-4 text-xs font-semibold shadow-sm transition-colors sm:inline-flex ${
              keyboardOpen
                ? "bg-lapis text-parchment"
                : "bg-terracotta text-ivory hover:bg-terracotta-deep"
            }`}
          >
            <Keyboard className="h-4 w-4" strokeWidth={1.9} />
            Keyboard Arab
          </button>
        </div>
      </div>

      {/* Baris Bawah: Catatan Pendamping (arah otomatis ID/Arab) + Tombol Kirim ke Guru */}
      <div className="mt-4 flex flex-col gap-2.5 sm:flex-row sm:items-center">
        <div className="flex min-h-12 flex-1 items-center gap-3 rounded-full border-[1.5px] border-lapis/80 bg-ivory px-4 py-1 focus-within:ring-2 focus-within:ring-lapis/20">
          <label
            htmlFor="khat-note"
            className="hidden shrink-0 text-xs font-medium text-ink-soft sm:inline"
          >
            Catatan untuk guru
          </label>
          <input
            ref={noteInputRef}
            id="khat-note"
            type="text"
            inputMode={keyboardOpen && !useNativeKeyboard ? "none" : "text"}
            dir={noteIsArabic ? "rtl" : "ltr"}
            lang={noteIsArabic ? "ar" : "id"}
            value={note}
            maxLength={120}
            onChange={(e) => setNote(e.target.value)}
            placeholder="Tulis catatan untuk guru (ID / عربي)..."
            className={`min-w-0 flex-1 bg-transparent text-lapis outline-none ${
              noteIsArabic
                ? "text-right text-2xl leading-loose"
                : "text-left text-sm leading-relaxed"
            }`}
          />
        </div>

        <button
          type="button"
          onClick={submit}
          disabled={submitting}
          className="btn-terracotta !min-h-12 w-full shrink-0 !px-6 text-sm sm:w-auto"
        >
          <Send className="h-4 w-4" strokeWidth={2} />
          {submitting
            ? "Mengirim…"
            : mode === "bebas"
              ? "Kirim PR Tulis Bebas ke Guru"
              : "Kirim Latihan ke Guru"}
        </button>
      </div>

      {/* Info aturan Energi sesuai mode */}
      <p
        className={`mt-2.5 rounded-xl border px-3.5 py-2 text-xs leading-relaxed ${
          mode === "bebas"
            ? "border-brass/55 bg-brass/12 text-lapis-deep"
            : "border-rule/80 bg-ivory/75 text-ink-soft"
        }`}
      >
        {mode === "bebas" ? (
          <>
            <Zap className="-mt-0.5 mr-1 inline h-3.5 w-3.5 text-brass-deep" fill="currentColor" />
            Energi cair otomatis setelah dinilai guru:{" "}
            <strong className="font-bold text-lapis">Mumtaz +10</strong> ·{" "}
            <strong className="font-bold text-lapis">Jayyid Jiddan +5</strong> ·{" "}
            <strong className="font-bold text-lapis">Jayyid 0</strong> (dapat diulang untuk
            perbaikan).
          </>
        ) : (
          <>
            Mode Contoh Kata untuk latihan menebalkan huruf dan mendapat ulasan guru. Hadiah
            Energi diberikan khusus pada{" "}
            <strong className="font-semibold text-lapis">Mode Tulis Bebas</strong> setelah
            dinilai guru.
          </>
        )}
      </p>

      {keyboardOpen && (
        <ArabicKeyboard
          useNativeKeyboard={useNativeKeyboard}
          onToggleNativeKeyboard={toggleNativeKeyboard}
          onChar={(ch) => setNote((p) => (p + ch).slice(0, 120))}
          onBackspace={() => setNote((p) => p.slice(0, -1))}
          onClear={() => setNote("")}
        />
      )}

      {/* Notifikasi Status */}
      {result?.kind === "ok" && (
        <div
          role="status"
          aria-live="polite"
          className="mt-4 flex items-center gap-3 rounded-xl border border-brass bg-lapis px-5 py-3.5 text-parchment shadow-[var(--shadow-paper)]"
        >
          <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-brass text-lapis-deep">
            <Check className="h-5 w-5" strokeWidth={2.6} />
          </span>
          <div>
            <p className="text-sm font-bold">
              {result.synced
                ? result.submittedMode === "bebas"
                  ? "PR Tulis Bebas terkirim ke Ruang Guru."
                  : "Latihan tulisanmu terkirim ke Ruang Guru."
                : "Tulisan tersimpan lokal (sedang offline)."}
            </p>
            <p className="text-xs text-parchment/85">
              {!result.synced
                ? "Koneksi internet sedang lambat atau terputus. Kirim ulang tulisanmu saat sinyal stabil agar masuk ke Ruang Guru."
                : result.submittedMode === "bebas"
                  ? "Menunggu penilaian guru — hadiah Energi akan otomatis cair ke akunmu saat dinilai."
                  : "Guru dapat melihat latihanmu dan memberikan ulasan di riwayat bawah."}
            </p>
          </div>
        </div>
      )}
      {result?.kind === "empty" && (
        <p
          role="alert"
          className="mt-4 rounded-xl border border-terracotta/50 bg-terracotta/10 px-4 py-3 text-sm font-medium text-terracotta-deep"
        >
          Papan masih kosong. Tulis dulu dengan jarimu, lalu kirim.
        </p>
      )}
      {result?.kind === "fail" && (
        <p
          role="alert"
          className="mt-4 rounded-xl border border-terracotta/50 bg-terracotta/10 px-4 py-3 text-sm font-medium text-terracotta-deep"
        >
          Penyimpanan perangkat penuh, tulisan belum terkirim. Coba hapus sebagian lalu kirim
          lagi.
        </p>
      )}

      {/* Riwayat Kiriman & Ulasan Guru (Realtime) */}
      <div className="mt-6 border-t border-rule/80 pt-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <MessageSquareText className="h-4 w-4 text-lapis" strokeWidth={2} />
            <h3 className="text-sm font-bold text-lapis sm:text-base">
              Riwayat Kiriman &amp; Ulasan Guru
            </h3>
          </div>
          <span className="rounded-full border border-rule bg-ivory px-3 py-0.5 text-xs font-semibold text-ink-soft tabular-nums">
            {myHistory.length} kiriman
          </span>
        </div>

        {myHistory.length === 0 ? (
          <p className="mt-3 rounded-xl border border-dashed border-rule bg-ivory/70 px-4 py-4 text-center text-xs text-ink-soft sm:text-sm">
            Belum ada tulisan yang dikirim. Setelah mengirim tulisan, nilai dan ulasan guru
            akan langsung muncul di sini.
          </p>
        ) : (
          <ul className="mt-3.5 grid gap-3 sm:grid-cols-2">
            {myHistory.slice(0, 6).map((item) => {
              const hasReview = Boolean(item.grade || item.feedback);
              const targetIsArabic = hasArabicText(item.wordTarget);
              return (
                <li
                  key={item.id}
                  className="paper flex flex-col gap-3 overflow-hidden p-3.5"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      {targetIsArabic ? (
                        <p
                          lang="ar"
                          dir="rtl"
                          className="text-2xl font-bold leading-loose text-lapis"
                        >
                          {item.wordTarget}
                        </p>
                      ) : (
                        <p className="text-xs font-bold uppercase tracking-wide text-lapis">
                          {item.wordTarget}
                        </p>
                      )}
                      <p className="text-[0.7rem] text-ink-soft">
                        {new Date(item.createdAt).toLocaleString("id-ID", {
                          day: "numeric",
                          month: "short",
                          hour: "2-digit",
                          minute: "2-digit",
                        })}
                      </p>
                    </div>

                    <div className="flex flex-wrap items-center justify-end gap-1.5">
                      {item.grade ? (
                        <span className="inline-flex items-center gap-1 rounded-full border border-brass bg-lapis px-3 py-1 text-xs font-bold text-parchment">
                          <Check className="h-3.5 w-3.5 text-brass" strokeWidth={2.5} />
                          {item.grade}
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 rounded-full border border-rule bg-parchment px-2.5 py-1 text-[0.7rem] font-semibold text-ink-soft">
                          <Clock className="h-3 w-3" strokeWidth={2} />
                          Menunggu Penilaian Guru
                        </span>
                      )}

                      {item.energyAwarded > 0 && (
                        <span className="inline-flex items-center gap-1 rounded-full border border-brass bg-brass/20 px-2.5 py-0.5 text-[0.7rem] font-bold text-lapis-deep">
                          <Zap className="h-3 w-3 text-brass-deep" fill="currentColor" />+
                          {item.energyAwarded} Energi cair
                        </span>
                      )}
                    </div>
                  </div>

                  {item.imageDataUrl && (
                    <div className="overflow-hidden rounded-lg border border-rule bg-ivory">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={item.imageDataUrl}
                        alt={`Tulisan khat ${item.wordTarget}`}
                        className="h-32 w-full object-contain"
                      />
                    </div>
                  )}

                  {item.note && (
                    <p
                      dir={hasArabicText(item.note) ? "rtl" : "ltr"}
                      lang={hasArabicText(item.note) ? "ar" : "id"}
                      className={`text-ink-soft ${
                        hasArabicText(item.note)
                          ? "text-2xl leading-loose"
                          : "text-xs leading-relaxed"
                      }`}
                    >
                      {item.note}
                    </p>
                  )}

                  {hasReview && (
                    <div className="rounded-lg border border-brass/50 bg-parchment px-3 py-2.5 text-xs">
                      <p className="font-bold text-lapis">Ulasan Guru</p>
                      <p className="mt-0.5 leading-relaxed text-ink">
                        {item.feedback || "Bagus, teruskan latihan menulismu."}
                      </p>
                    </div>
                  )}
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </section>
  );
}
