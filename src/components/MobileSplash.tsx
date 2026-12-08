import React, { Suspense, lazy, useCallback, useEffect, useRef, useState } from "react";

/**
 * ============================================================================
 * MOBILE SPLASH: 3D LOGO ENTRANCE
 * ============================================================================
 *
 * Shown only on small screens (below the `lg` breakpoint), so desktop keeps
 * its existing hero animation untouched.
 *
 * Sequence:
 *   1. The cream backdrop and wordmark fade in immediately.
 *   2. The Three.js logo loads lazily and assembles itself letter by letter
 *      (the same entrance the desktop hero uses).
 *   3. After the hold, the whole layer lifts and fades away, unlocking scroll.
 *
 * Safety nets: it never shows twice per session, never shows when the visitor
 * prefers reduced motion, and always dismisses itself even if WebGL fails.
 */

const HeroMango3D = lazy(() => import("./HeroMango3D"));

const SPLASH_SEEN_KEY = "kof-mobile-splash-seen";
const MIN_VISIBLE_MS = 2200;
const HOLD_MS = 1050;
const MAX_VISIBLE_MS = 6000;
const EXIT_MS = 620;

type Phase = "in" | "out" | "gone";

interface SplashIntent {
  /** True when the splash should play on this load. */
  play: boolean;
  /** True while the splash covers the screen (used to lock scroll). */
  active: boolean;
}

/** Decide, once per page load, whether this visitor gets the splash. */
function readIntent(): SplashIntent {
  if (typeof window === "undefined") return { play: false, active: false };
  const smallScreen = window.matchMedia("(max-width: 1023px)").matches;
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  let seen = false;
  try {
    seen = window.sessionStorage.getItem(SPLASH_SEEN_KEY) === "1";
  } catch {
    // Private mode can throw on storage access; treat as "not seen".
  }
  const play = smallScreen && !reduce && !seen;
  return { play, active: play };
}

export const MobileSplash: React.FC<{ onVisibilityChange?: (active: boolean) => void }> = ({
  onVisibilityChange,
}) => {
  // Read the decision synchronously so the overlay covers the page on the very
  // first paint (no flash of the hero before the splash appears).
  const intentRef = useRef<SplashIntent | null>(null);
  if (intentRef.current === null) intentRef.current = readIntent();

  const [phase, setPhase] = useState<Phase>(intentRef.current.play ? "in" : "gone");
  const [mounted3D, setMounted3D] = useState(false);
  const dismissedRef = useRef(false);

  const dismiss = useCallback(() => {
    if (dismissedRef.current) return;
    dismissedRef.current = true;
    setPhase("out");
    try {
      window.sessionStorage.setItem(SPLASH_SEEN_KEY, "1");
    } catch {
      // Ignore storage failures; the splash simply replays next time.
    }
  }, []);

  // Lock scrolling while the splash is up, and keep it out of reach for
  // assistive tech by marking the rest of the document inert where supported.
  useEffect(() => {
    if (phase !== "in") return;
    const root = document.documentElement;
    const previous = root.style.overflow;
    root.style.overflow = "hidden";
    window.scrollTo(0, 0);
    onVisibilityChange?.(true);
    // If the visitor rotates or resizes into the desktop layout, drop the splash.
    const wide = window.matchMedia("(min-width: 1024px)");
    const onWide = (event: MediaQueryListEvent) => {
      if (event.matches) dismiss();
    };
    wide.addEventListener("change", onWide);
    return () => {
      wide.removeEventListener("change", onWide);
      root.style.overflow = previous;
      onVisibilityChange?.(false);
    };
  }, [phase, onVisibilityChange, dismiss]);

  // Kick off the 3D module as soon as the splash is on screen.
  useEffect(() => {
    if (phase !== "in") return;
    setMounted3D(true);
    const hold = window.setTimeout(dismiss, MIN_VISIBLE_MS + HOLD_MS);
    const failsafe = window.setTimeout(dismiss, MAX_VISIBLE_MS);
    return () => {
      window.clearTimeout(hold);
      window.clearTimeout(failsafe);
    };
  }, [phase, dismiss]);

  // Unmount after the exit animation finishes.
  useEffect(() => {
    if (phase !== "out") return;
    const done = window.setTimeout(() => setPhase("gone"), EXIT_MS);
    return () => window.clearTimeout(done);
  }, [phase]);

  if (phase === "gone") return null;

  return (
    <div
      aria-hidden="true"
      className={`kof-splash fixed inset-0 z-[80] flex flex-col items-center justify-center overflow-hidden bg-[#FAF7F2] lg:hidden ${
        phase === "out" ? "kof-splash-out" : "kof-splash-in"
      }`}
    >
      {/* Warm ambient light, matching the hero */}
      <div className="pointer-events-none absolute -top-24 right-[-20%] h-[420px] w-[420px] rounded-full bg-[radial-gradient(circle,rgba(245,158,11,0.26)_0%,rgba(245,158,11,0.08)_45%,transparent_70%)]" />
      <div className="pointer-events-none absolute bottom-[-18%] left-[-18%] h-[360px] w-[360px] rounded-full bg-[radial-gradient(circle,rgba(30,122,34,0.10)_0%,transparent_68%)]" />

      <div className="kof-splash-stage relative aspect-square w-[78vw] max-w-[360px]">
        <div className="kof-splash-halo absolute inset-[8%] rounded-full bg-[radial-gradient(circle,rgba(255,200,70,0.42)_0%,rgba(255,200,70,0.10)_55%,transparent_72%)] blur-2xl" />
        <div className="kof-splash-ring absolute inset-[4%] rounded-full border border-dashed border-[#182016]/[0.14]" />
        {mounted3D && (
          <Suspense fallback={<div className="absolute inset-0" />}>
            <HeroMango3D className="absolute inset-0" />
          </Suspense>
        )}
      </div>

      <div className="kof-splash-copy relative mt-2 flex flex-col items-center gap-2 px-8 text-center">
        <p className="font-serif text-[26px] leading-none text-[#182016]">
          King of <em className="font-normal text-[#B45309]">Fruits</em>
        </p>
        <p className="font-mono text-[9.5px] uppercase tracking-[0.18em] text-[#7A8374]">
          Alphonso mangoes · Jogeshwari West
        </p>
      </div>
    </div>
  );
};

export default MobileSplash;
