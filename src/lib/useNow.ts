"use client";

import { useEffect, useState } from "react";

/** ticking clock so simulated prices visibly move; default every 4s */
export function useNow(intervalMs = 4000): number {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    const t = setInterval(() => setNow(Date.now()), intervalMs);
    return () => clearInterval(t);
  }, [intervalMs]);
  return now;
}
