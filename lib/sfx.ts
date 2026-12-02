/**
 * Efek suara akustik lembut menggunakan Web Audio API murni.
 * - 0 KB file audio tambahan, 0 `speechSynthesis`, aman untuk SSR.
 * - Tidak memengaruhi pemutaran audio pelafalan `.mp3` lokal Mufrodat.
 */

const SFX_MUTED_KEY = "alkuttab_sfx_muted";
export const SFX_UPDATED_EVENT = "alkuttab:sfx-updated";

let sharedCtx: AudioContext | null = null;
let unlockInitialized = false;

function isContextRunning(ctx: AudioContext): boolean {
  return (ctx.state as string) === "running";
}

function getOrCreateAudioContext(): AudioContext | null {
  if (typeof window === "undefined") return null;
  try {
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext })
        .webkitAudioContext;
    if (!AudioCtx) return null;
    if (!sharedCtx || sharedCtx.state === "closed") {
      sharedCtx = new AudioCtx();
    }
    return sharedCtx;
  } catch {
    return null;
  }
}

/**
 * Memasang pemicu sentuhan/ketikan global agar AudioContext siap sedia di Safari iOS
 * dan Chrome Android (termasuk memulihkan state "interrupted" khas WebKit iOS).
 */
export function initSfxUnlock(): void {
  if (typeof window === "undefined" || unlockInitialized) return;
  unlockInitialized = true;

  const unlock = () => {
    if (isSfxMuted()) return;
    const ctx = getOrCreateAudioContext();
    if (!ctx) return;
    if (!isContextRunning(ctx)) {
      void ctx.resume().catch(() => {});
    }
  };

  window.addEventListener("pointerdown", unlock, { passive: true, capture: true });
  window.addEventListener("keydown", unlock, { passive: true, capture: true });
}

function withReadyContext(run: (ctx: AudioContext) => void): void {
  if (isSfxMuted()) return;
  initSfxUnlock();
  const ctx = getOrCreateAudioContext();
  if (!ctx) return;

  const safeRun = () => {
    try {
      if (isContextRunning(ctx)) {
        run(ctx);
      }
    } catch {
      // Abaikan kesalahan audio peramban
    }
  };

  if (isContextRunning(ctx)) {
    safeRun();
    return;
  }

  try {
    const p = ctx.resume();
    if (p && typeof p.then === "function") {
      void p.then(safeRun).catch(() => {});
    }
  } catch {
    // Abaikan bila autoplay masih diblokir sebelum gestur pengguna
  }
}

export function isSfxMuted(): boolean {
  if (typeof window === "undefined") return false;
  try {
    return window.localStorage.getItem(SFX_MUTED_KEY) === "true";
  } catch {
    return false;
  }
}

export function setSfxMuted(muted: boolean): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(SFX_MUTED_KEY, muted ? "true" : "false");
    window.dispatchEvent(new Event(SFX_UPDATED_EVENT));
  } catch {
    // Abaikan bila localStorage tidak tersedia
  }
}

export function toggleSfxMuted(): boolean {
  const next = !isSfxMuted();
  setSfxMuted(next);
  return next;
}

function playTone(
  ctx: AudioContext,
  options: {
    freq: number;
    endFreq?: number;
    startOffset?: number;
    duration: number;
    gain: number;
    type?: OscillatorType;
  }
): void {
  const now = ctx.currentTime + (options.startOffset ?? 0);
  const osc = ctx.createOscillator();
  const amp = ctx.createGain();

  osc.type = options.type ?? "sine";
  osc.frequency.setValueAtTime(options.freq, now);
  if (options.endFreq) {
    osc.frequency.exponentialRampToValueAtTime(
      Math.max(40, options.endFreq),
      now + options.duration
    );
  }

  // Serangan lembut (tanpa bunyi klik keras) lalu luruh alami ala petikan akustik
  amp.gain.setValueAtTime(0.0001, now);
  amp.gain.linearRampToValueAtTime(options.gain, now + 0.012);
  amp.gain.exponentialRampToValueAtTime(0.0001, now + options.duration);

  osc.connect(amp);
  amp.connect(ctx.destination);

  osc.start(now);
  osc.stop(now + options.duration + 0.02);
}

/** Klik halus sangat pelan saat memilih kata di game/kuis atau membuka penjelasan Tarkib. */
export function playTap(): void {
  withReadyContext((ctx) => {
    playTone(ctx, {
      freq: 560,
      endFreq: 420,
      duration: 0.045,
      gain: 0.035,
      type: "sine",
    });
  });
}

/** Nada petikan lembut naik dua tangga (hangat & menyenangkan) untuk jawaban benar. */
export function playCorrect(): void {
  withReadyContext((ctx) => {
    // D5 -> A5 (interval kwint hangat)
    playTone(ctx, { freq: 587.33, duration: 0.19, gain: 0.075, type: "triangle" });
    playTone(ctx, { freq: 587.33, duration: 0.22, gain: 0.045, type: "sine" });
    playTone(ctx, {
      freq: 880,
      startOffset: 0.09,
      duration: 0.28,
      gain: 0.08,
      type: "triangle",
    });
    playTone(ctx, {
      freq: 880,
      startOffset: 0.09,
      duration: 0.32,
      gain: 0.05,
      type: "sine",
    });
  });
}

/** Ketukan kayu pendek lembut bernada rendah (tidak mengejutkan/kasar) untuk jawaban belum tepat. */
export function playWrong(): void {
  withReadyContext((ctx) => {
    playTone(ctx, {
      freq: 220,
      endFreq: 165,
      duration: 0.13,
      gain: 0.08,
      type: "triangle",
    });
    playTone(ctx, {
      freq: 175,
      endFreq: 140,
      startOffset: 0.085,
      duration: 0.14,
      gain: 0.065,
      type: "sine",
    });
  });
}

/** Akor hangat 3 nada singkat saat menyelesaikan kuis/ronde atau menerima Energi baru. */
export function playSuccess(): void {
  withReadyContext((ctx) => {
    // C5 -> E5 -> G5 (akor mayor lembut)
    const notes = [523.25, 659.25, 783.99];
    notes.forEach((freq, i) => {
      const offset = i * 0.085;
      playTone(ctx, {
        freq,
        startOffset: offset,
        duration: 0.38 - i * 0.04,
        gain: 0.065,
        type: "triangle",
      });
      playTone(ctx, {
        freq,
        startOffset: offset,
        duration: 0.44 - i * 0.04,
        gain: 0.045,
        type: "sine",
      });
    });
  });
}
