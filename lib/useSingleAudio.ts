"use client";

import { useCallback, useEffect, useRef, useState } from "react";

/**
 * Pengendali audio lokal (.mp3) saluran tunggal.
 * Menjamin hanya 1 file audio yang diputar pada satu waktu tanpa Web Speech API.
 */
export function useSingleAudio() {
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const [playingId, setPlayingId] = useState<string | null>(null);
  const [errorId, setErrorId] = useState<string | null>(null);

  const stop = useCallback(() => {
    const current = audioRef.current;
    if (current) {
      current.pause();
      current.currentTime = 0;
      current.onended = null;
      current.onerror = null;
      audioRef.current = null;
    }
    setPlayingId(null);
  }, []);

  const toggle = useCallback(
    (id: string, audioPath: string) => {
      setErrorId(null);

      // Jika item yang sama sedang diputar, hentikan.
      if (playingId === id && audioRef.current) {
        stop();
        return;
      }

      // Hentikan audio sebelumnya agar hanya 1 audio yang berbunyi.
      stop();

      try {
        const audio = new Audio(audioPath);
        audio.preload = "auto";
        audioRef.current = audio;
        setPlayingId(id);

        audio.onended = () => {
          if (audioRef.current === audio) {
            audioRef.current = null;
            setPlayingId(null);
          }
        };

        audio.onerror = () => {
          if (audioRef.current === audio) {
            audioRef.current = null;
            setPlayingId(null);
            setErrorId(id);
          }
        };

        const playPromise = audio.play();
        if (playPromise && typeof playPromise.catch === "function") {
          playPromise.catch(() => {
            if (audioRef.current === audio) {
              audioRef.current = null;
              setPlayingId(null);
              setErrorId(id);
            }
          });
        }
      } catch {
        setPlayingId(null);
        setErrorId(id);
      }
    },
    [playingId, stop]
  );

  // Hentikan audio saat komponen ditutup / pindah tab
  useEffect(() => stop, [stop]);

  return { playingId, errorId, toggle, stop };
}
