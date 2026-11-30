"use client";

import { useEffect, useState } from "react";

export interface AssetsStatus {
  sequenceCount: number;
  guideVideo: boolean;
  ready: boolean;
}

let cache: AssetsStatus | null = null;

export function useAssetsStatus(): AssetsStatus {
  const [status, setStatus] = useState<AssetsStatus>(
    cache ?? { sequenceCount: 0, guideVideo: false, ready: false }
  );
  useEffect(() => {
    if (cache) return;
    let alive = true;
    fetch("/api/assets-status")
      .then((r) => r.json())
      .then((d: { sequenceCount: number; guideVideo: boolean }) => {
        cache = { ...d, ready: true };
        if (alive) setStatus(cache);
      })
      .catch(() => {
        if (alive) setStatus({ sequenceCount: 0, guideVideo: false, ready: true });
      });
    return () => {
      alive = false;
    };
  }, []);
  return status;
}
