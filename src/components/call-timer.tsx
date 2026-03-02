"use client";

interface CallTimerProps {
  seconds: number;
}

export function CallTimer({ seconds }: CallTimerProps) {
  const h = Math.floor(seconds / 3600);
  const m = Math.floor((seconds % 3600) / 60);
  const s = seconds % 60;

  const parts = h > 0
    ? [h, m, s].map((n) => String(n).padStart(2, "0")).join(":")
    : [m, s].map((n) => String(n).padStart(2, "0")).join(":");

  return (
    <span className="font-mono text-sm text-slate-400 tabular-nums">{parts}</span>
  );
}
