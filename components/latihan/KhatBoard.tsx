"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import {
  Check,
  ChevronLeft,
  ChevronRight,
  Eraser,
  Keyboard,
  PenLine,
  Send,
  Square,
  Trash2,
  Undo2,
  Volume2,
  Zap,
} from "lucide-react";
import ArabicKeyboard from "@/components/chapter/ArabicKeyboard";
import type { MufrodatItem } from "@/data/chapters";
import { CANVAS_PRACTICE_ENERGY_REWARD, saveCanvasSubmission } from "@/lib/student";
import { useSingleAudio } from "@/lib/useSingleAudio";

type Mode = "contoh" | "bebas";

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
  { id: "tipis", label: "Kuas tipis", size: 3 },
  { id: "sedang", label: "Kuas sedang", size: 6 },
  { id: "tebal", label: "Kuas tebal", size: 11 },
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

function SoundWave() {
  return (
    <span aria-hidden className="inline-flex h-4 items-end gap-[2.5px]">
      <span className="h-2.5 w-[2.5px] animate-pulse rounded-full bg-brass" />
      <span
        className="h-4 w-[2.5px] animate-pulse rounded-full bg-parchment"
        style={{ animationDelay: "140ms" }}
      />
      <span
        className="h-2 w-[2.5px] animate-pulse rounded-full bg-brass"
        style={{ animationDelay: "280ms" }}
      />
    </span>
  );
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
  const [wordIdx, setWordIdx] = useState(0);
  const [inkId, setInkId] = useState("lapis");
  const [sizeId, setSizeId] = useState("sedang");
  const [erasing, setErasing] = useState(false);
  const [showLines, setShowLines] = useState(true);
  const [showGhost, setShowGhost] = useState(true);
  const [strokeCount, setStrokeCount] = useState(0);
  const [note, setNote] = useState("");
  const [keyboardOpen, setKeyboardOpen] = useState(false);
  const [result, setResult] = useState<
    null | { kind: "ok"; gained: number } | { kind: "empty" } | { kind: "fail" }
  >(null);

  const { playingId, errorId, toggle, stop } = useSingleAudio();
  const word = words[wordIdx];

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

      // gambar segmen terbaru secara inkremental (halus dengan titik tengah)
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
    stop();
    clearAll();
    setResult(null);
    setWordIdx((i) => (i + delta + words.length) % words.length);
  };

  const changeMode = (next: Mode) => {
    if (next === mode) return;
    stop();
    clearAll();
    setResult(null);
    setMode(next);
  };

  const hasInk = strokesRef.current.some((s) => !s.erase);

  const submit = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    if (!hasInk) {
      setResult({ kind: "empty" });
      return;
    }
    const scale = Math.min(1, 900 / canvas.width);
    const off = document.createElement("canvas");
    off.width = Math.round(canvas.width * scale);
    off.height = Math.round(canvas.height * scale);
    const octx = off.getContext("2d");
    if (!octx) return;
    octx.fillStyle = "#FFFDF9";
    octx.fillRect(0, 0, off.width, off.height);
    octx.drawImage(canvas, 0, 0, off.width, off.height);
    const imageDataUrl = off.toDataURL("image/webp", 0.7);

    const prefix = mode === "contoh" && word ? `[${word.arabic}] ` : "";
    const { stored } = saveCanvasSubmission({
      imageDataUrl,
      note: `${prefix}${note}`.trim(),
    });
    if (stored) {
      setResult({ kind: "ok", gained: CANVAS_PRACTICE_ENERGY_REWARD });
      clearAll();
      setNote("");
      setKeyboardOpen(false);
    } else {
      setResult({ kind: "fail" });
    }
  };

  const ink = INKS.find((i) => i.id === inkId)!;

  // garis bantu (CSS) di bawah kanvas
  const linesBg = !showLines
    ? undefined
    : mode === "bebas"
      ? "repeating-linear-gradient(to bottom, transparent 0 63px, rgb(27 53 92 / 0.16) 63px 64px)"
      : "linear-gradient(to bottom, transparent calc(34% - 1px), rgb(201 150 59 / 0.55) calc(34% - 1px) 34%, transparent 34%, transparent calc(66% - 1px), rgb(27 53 92 / 0.28) calc(66% - 1px) 66%, transparent 66%)";

  return (
    <section aria-label="Papan Khat" className="space-y-4">
      {/* Pemilih mode */}
      <div
        role="radiogroup"
        aria-label="Mode latihan"
        className="grid grid-cols-2 gap-2 rounded-xl border border-rule bg-parchment-deep/50 p-1.5 sm:inline-grid sm:min-w-[22rem]"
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
            className={`min-h-11 rounded-lg px-4 text-sm font-semibold transition-colors ${
              mode === m.id
                ? "bg-ivory text-lapis shadow-[var(--shadow-paper)]"
                : "text-ink-soft hover:text-lapis"
            }`}
          >
            {m.label}
          </button>
        ))}
      </div>

      {/* Kartu kata (Mode Contoh) */}
      {mode === "contoh" && word && (
        <div className="paper flex flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-5">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => changeWord(1)}
              aria-label="Kata berikutnya"
              className="grid h-11 w-11 place-items-center rounded-full border border-rule bg-parchment text-lapis hover:border-brass"
            >
              <ChevronLeft className="h-5 w-5" strokeWidth={2} />
            </button>
            <button
              type="button"
              onClick={() => changeWord(-1)}
              aria-label="Kata sebelumnya"
              className="grid h-11 w-11 place-items-center rounded-full border border-rule bg-parchment text-lapis hover:border-brass"
            >
              <ChevronRight className="h-5 w-5" strokeWidth={2} />
            </button>
            <span className="ml-1 text-xs font-semibold tabular-nums text-ink-soft">
              {wordIdx + 1}/{words.length}
            </span>
          </div>

          <div className="order-last w-full text-center sm:order-none sm:w-auto">
            <p
              lang="ar"
              dir="rtl"
              className="font-calligraphy text-4xl font-bold leading-loose text-lapis"
            >
              {word.arabic}
            </p>
            <p className="-mt-1 text-sm font-semibold text-ink">{word.meaning}</p>
          </div>

          <button
            type="button"
            onClick={() => toggle(word.id, word.audioPath)}
            aria-pressed={playingId === word.id}
            className={`inline-flex h-11 items-center gap-2 rounded-full border px-4 text-xs font-semibold transition-colors ${
              playingId === word.id
                ? "border-lapis bg-lapis text-parchment"
                : "border-rule bg-parchment text-lapis hover:border-brass"
            }`}
          >
            {playingId === word.id ? (
              <>
                <SoundWave />
                <Square className="h-3 w-3 fill-current" />
              </>
            ) : (
              <>
                <Volume2 className="h-4 w-4" strokeWidth={1.9} />
                Dengar
              </>
            )}
          </button>
          {errorId === word.id && (
            <p role="alert" className="w-full text-xs font-medium text-terracotta-deep">
              Audio gagal diputar. Pastikan suara perangkat aktif.
            </p>
          )}
        </div>
      )}

      {/* Toolbar */}
      <div className="paper flex flex-wrap items-center gap-x-5 gap-y-3 px-4 py-3">
        <div role="radiogroup" aria-label="Warna tinta" className="flex items-center gap-1.5">
          {INKS.map((i) => (
            <button
              key={i.id}
              type="button"
              role="radio"
              aria-checked={!erasing && inkId === i.id}
              aria-label={i.label}
              title={i.label}
              onClick={() => {
                setInkId(i.id);
                setErasing(false);
              }}
              className={`grid h-11 w-11 place-items-center rounded-full border transition-colors ${
                !erasing && inkId === i.id
                  ? "border-brass bg-brass/15"
                  : "border-transparent hover:bg-parchment-deep/60"
              }`}
            >
              <span
                className="h-6 w-6 rounded-full border border-black/10 shadow-sm"
                style={{ background: i.color }}
              />
            </button>
          ))}
        </div>

        <div role="radiogroup" aria-label="Ukuran kuas" className="flex items-center gap-1.5">
          {SIZES.map((s) => (
            <button
              key={s.id}
              type="button"
              role="radio"
              aria-checked={sizeId === s.id}
              aria-label={s.label}
              title={s.label}
              onClick={() => setSizeId(s.id)}
              className={`grid h-11 w-11 place-items-center rounded-full border transition-colors ${
                sizeId === s.id
                  ? "border-lapis bg-lapis/10"
                  : "border-transparent hover:bg-parchment-deep/60"
              }`}
            >
              <span
                className="rounded-full bg-lapis"
                style={{ width: s.size + 4, height: s.size + 4 }}
              />
            </button>
          ))}
        </div>

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => setErasing((v) => !v)}
            aria-pressed={erasing}
            className={`inline-flex h-11 items-center gap-1.5 rounded-lg border px-3 text-xs font-semibold transition-colors ${
              erasing
                ? "border-lapis bg-lapis text-parchment"
                : "border-rule bg-parchment text-lapis hover:border-brass"
            }`}
          >
            {erasing ? (
              <Eraser className="h-4 w-4" strokeWidth={1.9} />
            ) : (
              <PenLine className="h-4 w-4" strokeWidth={1.9} />
            )}
            {erasing ? "Penghapus" : "Pena"}
          </button>
          <button
            type="button"
            onClick={undo}
            disabled={strokeCount === 0}
            className="inline-flex h-11 items-center gap-1.5 rounded-lg border border-rule bg-parchment px-3 text-xs font-semibold text-lapis hover:border-brass disabled:opacity-45"
          >
            <Undo2 className="h-4 w-4" strokeWidth={1.9} />
            Undo
          </button>
          <button
            type="button"
            onClick={clearAll}
            disabled={strokeCount === 0}
            className="inline-flex h-11 items-center gap-1.5 rounded-lg border border-rule bg-parchment px-3 text-xs font-semibold text-terracotta-deep hover:border-terracotta disabled:opacity-45"
          >
            <Trash2 className="h-4 w-4" strokeWidth={1.9} />
            Hapus Semua
          </button>
        </div>

        <div className="flex items-center gap-3 text-xs font-semibold text-ink-soft">
          <label className="inline-flex min-h-11 cursor-pointer items-center gap-2">
            <input
              type="checkbox"
              checked={showLines}
              onChange={(e) => setShowLines(e.target.checked)}
              className="h-4 w-4 accent-[#1B355C]"
            />
            Garis bantu
          </label>
          {mode === "contoh" && (
            <label className="inline-flex min-h-11 cursor-pointer items-center gap-2">
              <input
                type="checkbox"
                checked={showGhost}
                onChange={(e) => setShowGhost(e.target.checked)}
                className="h-4 w-4 accent-[#1B355C]"
              />
              Teks bayangan
            </label>
          )}
        </div>
      </div>

      {/* Kanvas */}
      <div
        ref={wrapRef}
        className="relative h-[21rem] overflow-hidden rounded-2xl border border-rule bg-ivory shadow-[var(--shadow-paper)] sm:h-[26rem]"
        style={{ backgroundImage: linesBg }}
      >
        {mode === "contoh" && showGhost && word && (
          <div
            aria-hidden
            className="pointer-events-none absolute inset-0 flex items-center justify-center select-none"
          >
            <span
              lang="ar"
              dir="rtl"
              className="font-calligraphy font-bold leading-none text-lapis/15"
              style={{ fontSize: "clamp(4rem, 17vw, 9rem)" }}
            >
              {word.arabic}
            </span>
          </div>
        )}
        {strokeCount === 0 && mode === "bebas" && (
          <p className="pointer-events-none absolute inset-x-0 top-4 text-center text-xs font-medium text-ink-soft/70">
            Tulis kalimat Arab apa saja di sini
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
          className="pointer-events-none absolute bottom-3 right-3 h-3 w-3 rounded-full border border-black/10"
          style={{ background: erasing ? "transparent" : ink.color }}
        />
      </div>

      {/* Catatan + Keyboard Arab */}
      <div className="paper p-4 sm:p-5">
        <div className="flex items-center justify-between gap-3">
          <label htmlFor="khat-note" className="text-sm font-bold text-lapis">
            Catatan / kalimat pendamping
          </label>
          <button
            type="button"
            onClick={() => setKeyboardOpen((v) => !v)}
            aria-pressed={keyboardOpen}
            className={`inline-flex h-11 items-center gap-1.5 rounded-full border px-4 text-xs font-semibold transition-colors ${
              keyboardOpen
                ? "border-lapis bg-lapis text-parchment"
                : "border-rule bg-parchment text-lapis hover:border-brass"
            }`}
          >
            <Keyboard className="h-4 w-4" strokeWidth={1.9} />
            Keyboard Arab
          </button>
        </div>
        <input
          id="khat-note"
          type="text"
          dir="rtl"
          lang="ar"
          value={note}
          maxLength={120}
          onChange={(e) => setNote(e.target.value)}
          placeholder="اكتب ملاحظتك هنا..."
          className="mt-3 w-full rounded-xl border border-rule bg-parchment/60 px-4 py-2 text-right text-2xl leading-loose text-lapis outline-none focus:border-lapis focus:bg-ivory focus:ring-2 focus:ring-lapis/20"
        />
        {keyboardOpen && (
          <ArabicKeyboard
            onChar={(ch) => setNote((p) => (p + ch).slice(0, 120))}
            onBackspace={() => setNote((p) => p.slice(0, -1))}
            onClear={() => setNote("")}
          />
        )}
      </div>

      {/* Notifikasi */}
      {result?.kind === "ok" && (
        <div
          role="status"
          aria-live="polite"
          className="flex items-center gap-3 rounded-xl border border-brass bg-lapis px-5 py-4 text-parchment shadow-[var(--shadow-paper)]"
        >
          <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-brass text-lapis-deep">
            <Check className="h-5 w-5" strokeWidth={2.6} />
          </span>
          <div>
            <p className="font-bold">Tulisanmu terkirim ke Guru.</p>
            <p className="text-sm text-parchment/85">
              <Zap className="-mt-0.5 mr-1 inline h-3.5 w-3.5 text-brass" fill="currentColor" />+
              {result.gained} Energi ditambahkan. Siap bermain Jisr Al-Kalam.
            </p>
          </div>
        </div>
      )}
      {result?.kind === "empty" && (
        <p
          role="alert"
          className="rounded-xl border border-terracotta/50 bg-terracotta/10 px-4 py-3 text-sm font-medium text-terracotta-deep"
        >
          Papan masih kosong. Tulis dulu dengan jarimu, lalu kirim.
        </p>
      )}
      {result?.kind === "fail" && (
        <p
          role="alert"
          className="rounded-xl border border-terracotta/50 bg-terracotta/10 px-4 py-3 text-sm font-medium text-terracotta-deep"
        >
          Penyimpanan perangkat penuh, tulisan belum terkirim. Coba hapus sebagian lalu kirim
          lagi.
        </p>
      )}

      <div className="flex justify-end">
        <button type="button" onClick={submit} className="btn-terracotta w-full sm:w-auto">
          <Send className="h-4 w-4" strokeWidth={2} />
          Kirim ke Guru (+{CANVAS_PRACTICE_ENERGY_REWARD} Energi)
        </button>
      </div>
    </section>
  );
}
