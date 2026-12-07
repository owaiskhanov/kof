import { useEffect, useState } from "react";

type Cutoff = {
  /** Minutes remaining until today's cutoff in IST (negative if passed). */
  minutesLeft: number;
  /** Friendly label, e.g. "3h 12m" */
  label: string;
  beforeCutoff: boolean;
};

function istMinutesNow(): number {
  const parts = new Intl.DateTimeFormat("en-GB", {
    timeZone: "Asia/Kolkata",
    hour: "numeric",
    minute: "numeric",
    hourCycle: "h23",
  }).formatToParts(new Date());
  const h = Number(parts.find((p) => p.type === "hour")?.value ?? 0) % 24;
  const m = Number(parts.find((p) => p.type === "minute")?.value ?? 0);
  return h * 60 + m;
}

/**
 * Live countdown to the same-day order cutoff (store time, IST).
 */
export function useCutoff(cutoffHour = 14): Cutoff {
  const compute = (): Cutoff => {
    const minutesLeft = cutoffHour * 60 - istMinutesNow();
    const h = Math.floor(Math.max(minutesLeft, 0) / 60);
    const m = Math.max(minutesLeft, 0) % 60;
    return {
      minutesLeft,
      beforeCutoff: minutesLeft > 0,
      label: h > 0 ? `${h}h ${m}m` : `${m}m`,
    };
  };

  const [state, setState] = useState<Cutoff>(compute);

  useEffect(() => {
    const id = window.setInterval(() => setState(compute()), 30_000);
    return () => window.clearInterval(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [cutoffHour]);

  return state;
}
