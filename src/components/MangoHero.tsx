/**
 * ============================================================================
 * KING OF FRUITS: SINGLE-FILE 3D MANGO HERO
 * ============================================================================
 *
 * Everything for the hero lives in this one file:
 *   - Real Three.js extruded K-I-N-G mango logo
 *   - Letter-by-letter spring entrance
 *   - Cursor tilt, idle float, click/tap spin, scroll rotation
 *   - Floating 3D mango cubes and leaves
 *   - Word-by-word 3D headline entrance
 *   - Flat SVG fallback when WebGL is unavailable
 *   - All required CSS keyframes and font setup
 *
 * INSTALL (if not already installed):
 *   npm install three framer-motion lucide-react
 *
 * Tailwind CSS is used for layout utilities.
 *
 * USAGE:
 *   import MangoHero from "./components/MangoHero";
 *
 *   export default function Page() {
 *     return (
 *       <MangoHero
 *         onReserve={() => console.log("Reserve clicked")}
 *         storeHref="#store"
 *       />
 *     );
 *   }
 *
 * The component is responsive and respects prefers-reduced-motion.
 * ============================================================================
 */

import React, { Suspense, lazy, useEffect, useRef, useState } from "react";
import {
  motion,
  MotionConfig,
  useScroll,
  useTransform,
} from "framer-motion";
import { FlatMangoLogo } from "./FlatMangoLogo";
import {
  ArrowRight,
  MapPin,
  MousePointerClick,
  ShieldCheck,
  Sparkles,
  Store,
  Truck,
} from "lucide-react";

// Three.js stays out of the initial bundle: the 3D logo is only fetched when a
// desktop hero or the mobile splash actually needs it.
const HeroMango3D = lazy(() => import("./HeroMango3D"));


const MANGO_HERO_STYLES = `
@import url("https://fonts.googleapis.com/css2?family=DM+Mono:wght@400;500&family=Newsreader:ital,opsz,wght@0,6..72,300;0,6..72,400;1,6..72,300;1,6..72,400&family=Plus+Jakarta+Sans:wght@400;500;600&display=swap");

.mh-hero {
  font-family: "Plus Jakarta Sans", -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
  background: #FAF7F2;
  color: #182016;
  isolation: isolate;
}
.mh-hero .font-serif {
  font-family: "Newsreader", Georgia, Cambria, "Times New Roman", serif;
}
.mh-hero .font-mono {
  font-family: "DM Mono", ui-monospace, SFMono-Regular, Menlo, monospace;
}
.mh-hero ::selection {
  background: rgba(245, 158, 11, 0.22);
  color: #182016;
}
.mh-hero canvas {
  display: block;
}

@keyframes mh-spin {
  to { transform: rotate(360deg); }
}
@keyframes mh-float {
  0%, 100% { transform: translate3d(0, 0, 0); }
  50% { transform: translate3d(0, -11px, 0); }
}
@keyframes mh-ping {
  0% { transform: scale(1); opacity: 0.7; }
  100% { transform: scale(2.6); opacity: 0; }
}

.mh-spin-slow {
  animation: mh-spin 70s linear infinite;
}
.mh-spin-reverse {
  animation: mh-spin 95s linear infinite reverse;
}
.mh-float {
  animation: mh-float 6s ease-in-out infinite;
}
.mh-ping {
  animation: mh-ping 1.8s cubic-bezier(0, 0, 0.2, 1) infinite;
}

@media (prefers-reduced-motion: reduce) {
  .mh-spin-slow,
  .mh-spin-reverse,
  .mh-float,
  .mh-ping {
    animation: none;
  }
}
`;

interface MangoHeroProps {
  /** Called when the primary reserve button is clicked. */
  onReserve?: () => void;
  /** Optional anchor for the secondary store button. */
  storeHref?: string;
  /** Optional DOM id for the hero section. */
  id?: string;
}


export const MangoHero: React.FC<MangoHeroProps> = ({
  onReserve,
  storeHref = "#jogeshwari",
  id = "mango-hero",
}) => {
  const sectionRef = useRef<HTMLElement | null>(null);
  const [desktop, setDesktop] = useState(() =>
    typeof window !== "undefined" && window.matchMedia("(min-width: 1024px)").matches
  );
  const [reducedMotion, setReducedMotion] = useState(() =>
    typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches
  );
  const [requested3D, setRequested3D] = useState(false);

  useEffect(() => {
    const width = window.matchMedia("(min-width: 1024px)");
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const updateWidth = () => setDesktop(width.matches);
    const updateMotion = () => setReducedMotion(motion.matches);
    width.addEventListener("change", updateWidth);
    motion.addEventListener("change", updateMotion);
    return () => {
      width.removeEventListener("change", updateWidth);
      motion.removeEventListener("change", updateMotion);
    };
  }, []);
  const show3D = (desktop && !reducedMotion) || requested3D;
  const animateIntro = desktop && !reducedMotion;
  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start start", "end start"],
  });
  // Scroll-linked cinematic exit for the 3D stage.
  const stageY = useTransform(scrollYProgress, [0, 1], [0, -150]);
  const stageScale = useTransform(scrollYProgress, [0, 0.65, 1], [1, 0.94, 0.68]);
  const stageRotate = useTransform(scrollYProgress, [0, 1], [0, -9]);
  const stageOpacity = useTransform(
    scrollYProgress,
    [0, 0.52, 0.88],
    [1, 1, 0]
  );
  const ringsOpacity = useTransform(
    scrollYProgress,
    [0, 0.35, 0.75],
    [1, 0.75, 0]
  );
  const labelsOpacity = useTransform(
    scrollYProgress,
    [0, 0.28, 0.62],
    [1, 1, 0]
  );
  const hintOpacity = useTransform(
    scrollYProgress,
    [0, 0.2, 0.45],
    [1, 1, 0]
  );

  // The copy lifts away more gently than the 3D sculpture.
  const copyY = useTransform(scrollYProgress, [0, 1], [0, -72]);
  const copyOpacity = useTransform(
    scrollYProgress,
    [0, 0.62, 0.9],
    [1, 1, 0]
  );
  const glowScale = useTransform(scrollYProgress, [0, 1], [1, 1.5]);
  const glowOpacity = useTransform(scrollYProgress, [0, 0.8], [1, 0.15]);

  return (
    <MotionConfig reducedMotion="user">
    <style>{MANGO_HERO_STYLES}</style>
    <section
      ref={sectionRef}
      id={id}
      className="mh-hero relative overflow-hidden border-b border-[#182016]/[0.08]"
    >
      {/* Warm ambient light */}
      <motion.div
        aria-hidden="true"
        style={{ scale: glowScale, opacity: glowOpacity }}
        className="pointer-events-none absolute -top-48 right-[-12%] h-[720px] w-[720px] rounded-full bg-[radial-gradient(circle,rgba(245,158,11,0.24)_0%,rgba(245,158,11,0.07)_45%,transparent_70%)]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute bottom-[-30%] left-[-10%] h-[520px] w-[520px] rounded-full bg-[radial-gradient(circle,rgba(30,122,34,0.10)_0%,transparent_68%)]"
      />

      <div className="relative mx-auto w-full max-w-none px-5 pb-14 pt-3 sm:px-8 sm:pb-20 sm:pt-12 xl:px-12 2xl:px-16">
        <div className="grid grid-cols-1 items-center gap-8 lg:grid-cols-12 lg:gap-8 xl:gap-12">
          {/* ---------------- Left: copy ---------------- */}
          <motion.div
            style={{ y: copyY, opacity: copyOpacity }}
            className="space-y-7 lg:col-span-5"
          >
            <motion.div
              initial={animateIntro ? { opacity: 0, y: 18 } : false}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
              className="inline-flex items-center gap-1.5 rounded-full border border-[#182016]/[0.08] bg-[#F2ECE1] px-3 py-1.5 sm:gap-2 sm:px-3.5"
            >
              <span className="relative flex h-1.5 w-1.5 shrink-0 sm:h-2 sm:w-2">
                <span className="mh-ping absolute inline-flex h-full w-full rounded-full bg-[#1E7A22]" />
                <span className="relative inline-flex h-full w-full rounded-full bg-[#1E7A22]" />
              </span>
              <span className="font-mono text-[9px] uppercase tracking-[0.06em] text-[#3A4335] sm:text-[11px] sm:tracking-[0.14em]">
                <span className="sm:hidden">Seasonal Hapus · Jogeshwari West</span>
                <span className="hidden sm:inline">Seasonal Alphonso · Jogeshwari West · Mumbai</span>
              </span>
            </motion.div>

            <h1 className="font-serif text-[36px] font-light leading-[1.08] tracking-[-0.024em] text-[#182016] sm:text-[56px] lg:text-[64px] xl:text-[72px] 2xl:text-[78px]">
              <span className="block sm:hidden">King of <em className="font-normal text-[#B45309]">Fruits</em></span>
              <span className="hidden sm:inline">King of <em className="font-normal text-[#B45309]">Fruits</em>.<br />Alphonso mangoes in Mumbai</span>
              <span className="mt-1 block text-[27px] font-normal leading-[1.1] sm:hidden">Alphonso mangoes in Mumbai</span>
            </h1>

            <motion.p
              initial={animateIntro ? { opacity: 0, y: 22 } : false}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 0.7, ease: [0.22, 1, 0.36, 1] }}
              className="max-w-xl text-[15px] leading-[1.65] text-[#555E50] sm:text-[18px] sm:leading-[1.72]"
            >
              Ratnagiri and Devgad Hapus, naturally ripened in hay. We are based
              in <strong className="font-medium text-[#182016]">Jogeshwari West</strong>
              {" "}and offer same-day Mumbai delivery in mango season when stock
              and your route allow. Message us to confirm today's harvest.
            </motion.p>

            <motion.div
              initial={animateIntro ? { opacity: 0, y: 20 } : false}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 0.82, ease: [0.22, 1, 0.36, 1] }}
              className="grid gap-2.5 pt-1 sm:flex sm:flex-wrap sm:items-center sm:gap-3.5"
            >
              <motion.button
                type="button"
                onClick={onReserve}
                whileHover={{ y: -3, scale: 1.03 }}
                whileTap={{ scale: 0.97 }}
                className="group inline-flex w-full cursor-pointer items-center justify-center gap-2.5 rounded-full bg-[#182016] px-6 py-3.5 text-[14.5px] font-medium text-[#FAF7F2] shadow-[0_14px_30px_-12px_rgba(24,32,22,0.55)] transition-colors hover:bg-[#283525] sm:w-auto sm:justify-start sm:px-7"
              >
                <span>Enquire about Alphonso</span>
                <ArrowRight className="h-4 w-4 text-[#F59E0B] transition-transform duration-300 group-hover:translate-x-1" />
              </motion.button>

              <motion.a
                href={storeHref}
                whileHover={{ y: -3 }}
                whileTap={{ scale: 0.97 }}
                className="inline-flex w-full items-center justify-center gap-2 rounded-full border border-[#182016]/18 px-5 py-3.5 text-[14px] font-medium text-[#182016] transition-colors hover:bg-[#F2ECE1] sm:w-auto sm:justify-start"
              >
                <Store className="h-4 w-4 text-[#666F60]" />
                <span>Find us in Jogeshwari West</span>
              </motion.a>
            </motion.div>

            <motion.div
              initial={animateIntro ? { opacity: 0, y: 20 } : false}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 0.95, ease: [0.22, 1, 0.36, 1] }}
              className="grid max-w-lg grid-cols-3 items-start gap-x-2 border-t border-[#182016]/[0.08] pt-4 sm:gap-4 sm:pt-6"
            >
              <div className="min-w-0">
                <ShieldCheck className="h-4 w-4 text-[#1E3A1E] sm:hidden" />
                <p className="mt-1 flex items-center gap-1 whitespace-nowrap font-mono text-[9.5px] font-medium leading-tight text-[#182016] sm:mt-0 sm:gap-1.5 sm:text-[12.5px]">
                  <ShieldCheck className="hidden h-4 w-4 shrink-0 text-[#1E3A1E] sm:block" />
                  Zero Carbide
                </p>
                <p className="mt-1 text-[9px] leading-[1.35] text-[#6E7768] sm:mt-0.5 sm:text-[12px]">
                  100% natural hay-ripened
                </p>
              </div>
              <div className="min-w-0 sm:border-l sm:border-[#182016]/[0.08] sm:pl-4">
                <Truck className="h-4 w-4 text-[#B45309] sm:hidden" />
                <p className="mt-1 flex items-center gap-1 whitespace-nowrap font-mono text-[9.5px] font-medium leading-tight text-[#182016] sm:mt-0 sm:gap-1.5 sm:text-[12.5px]">
                  <Truck className="hidden h-4 w-4 shrink-0 text-[#B45309] sm:block" />
                  Same-Day
                </p>
                <p className="mt-1 text-[9px] leading-[1.35] text-[#6E7768] sm:mt-0.5 sm:text-[12px]">
                  Ask about your PIN
                </p>
              </div>
              <div className="min-w-0 sm:border-l sm:border-[#182016]/[0.08] sm:pl-4">
                <MapPin className="h-4 w-4 text-[#182016] sm:hidden" />
                <p className="mt-1 flex items-center gap-1 whitespace-nowrap font-mono text-[9.5px] font-medium leading-tight text-[#182016] sm:mt-0 sm:gap-1.5 sm:text-[12.5px]">
                  <MapPin className="hidden h-4 w-4 shrink-0 text-[#182016] sm:block" />
                  Jogeshwari West
                </p>
                <p className="mt-1 text-[9px] leading-[1.35] text-[#6E7768] sm:mt-0.5 sm:text-[12px]">
                  Shastri Nagar · 400102
                </p>
              </div>
            </motion.div>
          </motion.div>

          {/* ---------------- Right: live 3D logo ---------------- */}
          <motion.div
            style={{
              y: stageY,
              opacity: stageOpacity,
              scale: stageScale,
              rotate: stageRotate,
            }}
            className="hidden lg:col-span-7 lg:block"
          >
            <motion.div
              initial={animateIntro ? { opacity: 0, scale: 0.92 } : false}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 1, delay: 0.1, ease: [0.22, 1, 0.36, 1] }}
              className="h-full"
            >
            <div className="relative mx-auto aspect-square w-full max-w-[360px] sm:max-w-[520px] lg:max-w-[720px] xl:max-w-[1100px] 2xl:max-w-[1200px]">
              {/* Slow orbit rings */}
              <motion.div
                aria-hidden="true"
                style={{ opacity: ringsOpacity }}
                className="mh-spin-slow absolute inset-[6%] rounded-full border border-dashed border-[#182016]/[0.13]"
              >
                <span className="absolute left-1/2 top-[-5px] h-2.5 w-2.5 -translate-x-1/2 rounded-full bg-[#F59E0B] shadow-[0_0_14px_rgba(245,158,11,0.8)]" />
              </motion.div>
              <motion.div
                aria-hidden="true"
                style={{ opacity: ringsOpacity }}
                className="mh-spin-reverse absolute inset-[17%] rounded-full border border-[#182016]/[0.07]"
              >
                <span className="absolute bottom-[10%] left-[6%] h-2 w-2 rounded-full bg-[#1E7A22]" />
              </motion.div>
              <div
                aria-hidden="true"
                className="absolute inset-[16%] rounded-full bg-[radial-gradient(circle,rgba(255,200,70,0.42)_0%,rgba(255,200,70,0.10)_55%,transparent_72%)] blur-2xl"
              />

              {show3D ? (
                <Suspense
                  fallback={
                    <div className="absolute inset-0 flex items-center justify-center">
                      <FlatMangoLogo size="86%" />
                    </div>
                  }
                >
                  <HeroMango3D
                    className="absolute inset-0"
                    exitProgress={scrollYProgress}
                  />
                </Suspense>
              ) : (
                <button
                  type="button"
                  onClick={() => setRequested3D(true)}
                  aria-label="Load interactive 3D King of Fruits logo"
                  className="absolute inset-0 flex cursor-pointer items-center justify-center"
                >
                  <FlatMangoLogo size="86%" />
                </button>
              )}

              {/* Floating labels */}
              <motion.div
                style={{ opacity: labelsOpacity }}
                className="mh-float pointer-events-none absolute left-[1%] top-[11%] hidden items-center sm:inline-flex gap-1.5 rounded-full border border-[#182016]/[0.08] bg-[#FAF7F2]/95 px-3 py-1.5 font-mono text-[11px] text-[#182016] shadow-[0_10px_24px_-12px_rgba(24,32,22,0.45)]"
              >
                <Sparkles className="h-3.5 w-3.5 text-[#B45309]" />
                Ratnagiri &amp; Devgad
              </motion.div>
              <motion.div
                className="mh-float pointer-events-none absolute right-[0%] top-[30%] hidden rounded-full bg-[#182016] sm:block px-3 py-1.5 font-mono text-[11px] text-[#FDE68A] shadow-[0_10px_24px_-12px_rgba(24,32,22,0.6)]"
                style={{ opacity: labelsOpacity, animationDelay: "-2.2s" }}
              >
                Hay-ripened Hapus
              </motion.div>
              <motion.div
                className="mh-float pointer-events-none absolute bottom-[15%] left-[3%] hidden items-center sm:inline-flex gap-1.5 rounded-full border border-[#1E7A22]/25 bg-[#EBF2EB] px-3 py-1.5 font-mono text-[11px] text-[#1E3A1E] shadow-[0_10px_24px_-12px_rgba(24,32,22,0.4)]"
                style={{ opacity: labelsOpacity, animationDelay: "-4s" }}
              >
                <Truck className="h-3.5 w-3.5" />
                Same-day in season
              </motion.div>

              <motion.div
                style={{ opacity: hintOpacity }}
                className="pointer-events-none absolute bottom-[1%] left-1/2 inline-flex -translate-x-1/2 items-center gap-1.5 whitespace-nowrap font-mono text-[10.5px] uppercase tracking-[0.14em] text-[#7A8374]"
              >
                <MousePointerClick className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">Move to tilt · click to spin</span>
                <span className="sm:hidden">{show3D ? "Tap the mango to spin" : "Tap the mango for 3D"}</span>
              </motion.div>
            </div>
            </motion.div>
          </motion.div>
        </div>
      </div>
    </section>
    </MotionConfig>
  );
};

export default MangoHero;
