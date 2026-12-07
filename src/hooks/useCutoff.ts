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
 * Live countdown to the in-season same-day order cutoff (warehouse time, IST).
 * Start empty so server-rendered HTML and the first client render match.
 */
export function useCutoff(cutoffHour = 14): Cutoff | null {
  const [state, setState] = useState<Cutoff | null>(null);

  useEffect(() => {
    const compute = (): Cutoff | null => {
      const month = new Date().getMonth();
      if (month < 2 || month > 5) return null;

      const minutesLeft = cutoffHour * 60 - istMinutesNow();
      const h = Math.floor(Math.max(minutesLeft, 0) / 60);
      const m = Math.max(minutesLeft, 0) % 60;
      return {
        minutesLeft,
        beforeCutoff: minutesLeft > 0,
        label: h > 0 ? `${h}h ${m}m` : `${m}m`,
      };
    };

    const update = () => setState(compute());
    update();
    const id = window.setInterval(update, 30_000);
    return () => window.clearInterval(id);
  }, [cutoffHour]);

  return state;
}
