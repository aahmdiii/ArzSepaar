import { useEffect, useRef, useState } from 'react';

export interface Countdown {
  text: string; // mm:ss or h:mm:ss
  frac: number; // 1 → 0 (share of the window observed at mount that remains)
  low: boolean;
  crit: boolean;
  expired: boolean;
}

const pad = (n: number): string => (n < 10 ? `0${n}` : `${n}`);

const fmt = (total: number): string => {
  const s = Math.max(0, total);
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  const ss = s % 60;
  return h > 0 ? `${h}:${pad(m)}:${pad(ss)}` : `${pad(m)}:${pad(ss)}`;
};

/**
 * Live countdown to `dueDate`. The progress fraction is measured against the
 * time remaining when the component first mounted (we do not know the original
 * payment window), so the bar drains smoothly from full to empty. When it hits
 * zero it stays at 0:00 — it never flips the page to an error state on its own;
 * only the backend status does that.
 */
export function useCountdown(dueDate: string | null): Countdown {
  const totalRef = useRef<number | null>(null);

  const secsLeft = (): number => {
    if (!dueDate) return 0;
    const ms = new Date(dueDate).getTime() - Date.now();
    return Number.isFinite(ms) ? Math.max(0, Math.floor(ms / 1000)) : 0;
  };

  const [left, setLeft] = useState<number>(() => secsLeft());

  useEffect(() => {
    totalRef.current = null; // rebase the window when dueDate changes
    setLeft(secsLeft());
    const t = window.setInterval(() => setLeft(secsLeft()), 1000);
    return () => window.clearInterval(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [dueDate]);

  if (totalRef.current === null) totalRef.current = left > 0 ? left : 1;
  const total = totalRef.current || 1;
  const frac = Math.max(0, Math.min(1, left / total));

  return {
    text: fmt(left),
    frac,
    low: frac <= 0.25 && frac > 0.1,
    crit: frac <= 0.1,
    expired: left <= 0,
  };
}
