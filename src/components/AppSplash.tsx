import React, { Suspense, lazy, useCallback, useEffect, useRef, useState } from "react";
import storePhoto from "../assets/jogeshwari-store.jpg";

/**
 * ============================================================================
 * APP SPLASH: FIRST-VISIT LOADING SCREEN
 * ============================================================================
 *
 * Covers the very first load of a session on every device while the page
 * downloads everything the rest of the site needs up front:
 *
 *   - the Google Fonts families used across the site
 *   - the Three.js hero module (and with it the 3D logo scene)
 *   - the crate and scooter 3D modules
 *   - the hero photography
 *
 * The 3D logo assembles behind a real progress bar (based on completed preload tasks), and once every file is downloaded the layer
 * lifts away. Everything fetched while the service worker is active is
 * cached by it, and at the end of the preload the splash hands the worker
 * the full list of URLs it downloaded so the *next* visit opens instantly
 * from cache.
 *
 * Safety nets: it shows at most once per session, never blocks longer than
 * MAX_VISIBLE_MS, and always unlocks scrolling when it leaves.
 */

const HeroMango3D = lazy(() => import("./HeroMango3D"));

const SPLASH_SEEN_KEY = "kof-app-splash-seen";
const MIN_VISIBLE_MS = 1600;
const MAX_VISIBLE_MS = 9000;
const EXIT_MS = 560;

/** Same URL index.html links, so the browser dedupes the request. */
const FONTS_CSS_URL =
  "https://fonts.googleapis.com/css2?family=DM+Mono:wght@400;500&family=Newsreader:ital,opsz,wght@0,6..72,300;0,6..72,400;0,6..72,500;1,6..72,300;1,6..72,400&family=Plus+Jakarta+Sans:wght@400;500;600&display=swap";

type Phase = "in" | "out" | "gone";

/** True when this page load should show the splash (first hit of the session). */
export function willPlaySplash(): boolean {
  if (typeof window === "undefined") return false;
  try {
    if (window.sessionStorage.getItem(SPLASH_SEEN_KEY) === "1") return false;
  } catch {
    // Private mode can throw on storage access; treat as a first visit.
  }
  return true;
}

function preloadImage(src: string): Promise<void> {
  return new Promise((resolve) => {
    const img = new Image();
    img.onload = () => resolve();
    img.onerror = () => resolve();
    img.src = src;
  });
}

async function loadFonts(): Promise<void> {
  try {
    await fetch(FONTS_CSS_URL, { cache: "force-cache" });
    await Promise.all([
      document.fonts.load('400 16px "Plus Jakarta Sans"'),
      document.fonts.load('500 16px "Plus Jakarta Sans"'),
      document.fonts.load('400 16px "Newsreader"'),
      document.fonts.load('italic 400 16px "Newsreader"'),
      document.fonts.load('400 15px "DM Mono"'),
    ]);
    await document.fonts.ready;
  } catch {
    // Fonts are a progressive enhancement; never hold the splash for them.
  }
}

interface SplashTask {
  label: string;
  run: () => Promise<unknown>;
}

function buildTasks(): SplashTask[] {
  return [
    { label: "fonts", run: loadFonts },
    { label: "3d logo", run: () => import("./HeroMango3D") },
    { label: "3d crates", run: () => import("./RealisticCrate3D") },
    { label: "3d delivery", run: () => import("./Scooter3D") },
    { label: "photography", run: () => preloadImage(storePhoto) },
  ];
}

/** Hand the service worker every URL this page has already downloaded. */
function reportLoadedUrls(): void {
  if (!("serviceWorker" in navigator)) return;
  try {
    const urls = performance
      .getEntriesByType("resource")
      .map((entry) => (entry as PerformanceResourceTiming).name)
      .filter(
        (url) =>
          url.startsWith(`${window.location.origin}/`) ||
          url.startsWith("https://fonts.googleapis.com/") ||
          url.startsWith("https://fonts.gstatic.com/")
      );
    if (urls.length === 0) return;
    navigator.serviceWorker.ready
      .then((registration) =>
        registration.active?.postMessage({ type: "KOF_PRECACHE", urls })
      )
      .catch(() => undefined);
  } catch {
    // Resource Timing may be unavailable; runtime caching still applies.
  }
}

interface AppSplashProps {
  /** Reports whether the splash currently covers the screen (locks scroll / hides action bar). */
  onVisibilityChange?: (active: boolean) => void;
}

export const AppSplash: React.FC<AppSplashProps> = ({ onVisibilityChange }) => {
  // Read the decision synchronously so the overlay covers the page on the
  // very first paint (no flash of the hero before the splash appears).
  const playRef = useRef<boolean | null>(null);
  if (playRef.current === null) playRef.current = willPlaySplash();

  const [phase, setPhase] = useState<Phase>(playRef.current ? "in" : "gone");
  const [mounted3D, setMounted3D] = useState(false);
  const [progress, setProgress] = useState(0);
  const dismissedRef = useRef(false);

  const dismiss = useCallback(() => {
    if (dismissedRef.current) return;
    dismissedRef.current = true;
    try {
      window.sessionStorage.setItem(SPLASH_SEEN_KEY, "1");
    } catch {
      // Ignore storage failures; the splash simply replays next time.
    }
    reportLoadedUrls();
    setPhase("out");
  }, []);

  // Lock scrolling while the splash is up.
  useEffect(() => {
    if (phase !== "in") return;
    const root = document.documentElement;
    const previous = root.style.overflow;
    root.style.overflow = "hidden";
    window.scrollTo(0, 0);
    onVisibilityChange?.(true);
    return () => {
      root.style.overflow = previous;
      onVisibilityChange?.(false);
    };
  }, [phase, onVisibilityChange]);

  // Mount the 3D scene as soon as the splash is on screen: this both plays
  // the logo entrance and guarantees the Three.js module is downloaded.
  useEffect(() => {
    if (phase !== "in") return;
    setMounted3D(true);
  }, [phase]);

  // Preload every asset, drive the progress bar, then dismiss.
  useEffect(() => {
    if (phase !== "in") return;

    const tasks = buildTasks();
    const total = tasks.length;
    let settled = 0;
    let finished = false;
    let cancelled = false;

    const startedAt = performance.now();
    let lastFrame = startedAt;
    let shown = 0;
    let raf = 0;

    tasks.forEach((task) => {
      Promise.resolve()
        .then(task.run)
        .catch(() => undefined)
        .then(() => {
          if (cancelled) return;
          settled += 1;
          if (settled >= total) {
            finished = true;
            reportLoadedUrls();
          }
        });
    });

    const tick = (now: number) => {
      const taskPct = (settled / total) * 100;
      const target = finished ? 100 : taskPct;
      const dt = Math.min(0.1, (now - lastFrame) / 1000);
      lastFrame = now;
      shown += (target - shown) * Math.min(1, dt * 6);
      if (target - shown < 0.5) shown = target;
      setProgress(shown);
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);

    let checkId = 0;
    const check = () => {
      const elapsed = performance.now() - startedAt;
      if ((finished && elapsed >= MIN_VISIBLE_MS) || elapsed >= MAX_VISIBLE_MS) {
        dismiss();
      } else {
        checkId = window.setTimeout(check, 150);
      }
    };
    checkId = window.setTimeout(check, 150);

    return () => {
      cancelled = true;
      cancelAnimationFrame(raf);
      window.clearTimeout(checkId);
    };
  }, [phase, dismiss]);

  // Unmount after the exit animation finishes.
  useEffect(() => {
    if (phase !== "out") return;
    const done = window.setTimeout(() => setPhase("gone"), EXIT_MS);
    return () => window.clearTimeout(done);
  }, [phase]);

  if (phase === "gone") return null;

  const ready = progress >= 100;

  return (
    <div
      className={`kof-splash fixed inset-0 z-[80] flex flex-col items-center justify-center overflow-hidden bg-[#FAF7F2] ${
        phase === "out" ? "kof-splash-out" : "kof-splash-in"
      }`}
    >
      {/* Warm ambient light, matching the hero */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-24 right-[-20%] h-[420px] w-[420px] rounded-full bg-[radial-gradient(circle,rgba(245,158,11,0.26)_0%,rgba(245,158,11,0.08)_45%,transparent_70%)]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute bottom-[-18%] left-[-18%] h-[360px] w-[360px] rounded-full bg-[radial-gradient(circle,rgba(30,122,34,0.10)_0%,transparent_68%)]"
      />

      <p role="status" aria-live="polite" className="sr-only">
        {ready
          ? "King of Fruits is ready."
          : `Loading King of Fruits, ${Math.round(progress)} percent.`}
      </p>

      <div className="kof-splash-stage relative aspect-square w-[74vw] max-w-[340px]">
        <div
          aria-hidden="true"
          className="kof-splash-halo absolute inset-[8%] rounded-full bg-[radial-gradient(circle,rgba(255,200,70,0.42)_0%,rgba(255,200,70,0.10)_55%,transparent_72%)] blur-2xl"
        />
        <div
          aria-hidden="true"
          className="kof-splash-ring absolute inset-[4%] rounded-full border border-dashed border-[#182016]/[0.14]"
        />
        {mounted3D && (
          <Suspense
            fallback={
              <div
                aria-hidden="true"
                className="absolute inset-0 flex items-center justify-center"
              >
                <span className="kof-loader" />
              </div>
            }
          >
            <HeroMango3D className="absolute inset-0" />
          </Suspense>
        )}
      </div>

      <div className="kof-splash-copy relative mt-3 flex w-[min(76vw,300px)] flex-col items-center gap-3 px-2 text-center">
        <p className="font-serif text-[26px] leading-none text-[#182016]">
          King of <em className="font-normal text-[#B45309]">Fruits</em>
        </p>
        <div
          aria-hidden="true"
          className="h-[5px] w-full overflow-hidden rounded-full bg-[#182016]/[0.09]"
        >
          <div
            className="h-full rounded-full bg-gradient-to-r from-[#FFD84D] via-[#F59E0B] to-[#1E7A22]"
            style={{ width: `${Math.max(4, progress)}%` }}
          />
        </div>
        <p className="font-mono text-[9.5px] uppercase tracking-[0.18em] text-[#7A8374]">
          {ready ? "Ready · Alphonso mangoes · Jogeshwari West" : `Preparing your mangoes · ${Math.round(progress)}%`}
        </p>
      </div>
    </div>
  );
};

export default AppSplash;
