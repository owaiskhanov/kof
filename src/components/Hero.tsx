import { lazy, Suspense, useEffect, useRef, useState } from "react";
import { motion, useReducedMotion, useScroll, useTransform } from "framer-motion";
import { brand, whatsappLink } from "@/content";
import { Button } from "./Button";
import { LeafMark, WhatsAppIcon } from "./Icons";

function currentSeasonLabel() {
  const month = new Date().getMonth(); // 0 = Jan
  if (month >= 2 && month <= 5) return "Alphonso season in Mumbai";
  if (month === 1) return "Season begins in March";
  return "Next mango season begins in March";
}

function SeasonStatus() {
  const [label, setLabel] = useState("Alphonso mangoes from the Konkan coast");

  useEffect(() => {
    setLabel(currentSeasonLabel());
  }, []);

  return <>{label}</>;
}

const facts = ["Same-day delivery in season", "Naturally ripened", "Hand-picked Hapus"];
const LazyHeroKing3D = lazy(() =>
  import("./HeroKing3D").then(({ HeroKing3D }) => ({ default: HeroKing3D })),
);

export function Hero() {
  const sectionRef = useRef<HTMLElement | null>(null);
  const stageRef = useRef<HTMLDivElement | null>(null);
  const [load3D, setLoad3D] = useState(false);
  const prefersReducedMotion = useReducedMotion();

  useEffect(() => {
    const stage = stageRef.current;
    if (!stage) return;
    if (!("IntersectionObserver" in window)) {
      setLoad3D(true);
      return;
    }
    let loadTimer: number | undefined;
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) {
        observer.disconnect();
        // Let the copy and static logo paint before fetching/initializing Three.js.
        loadTimer = window.setTimeout(() => setLoad3D(true), 180);
      }
    }, { rootMargin: "120px" });
    observer.observe(stage);
    return () => {
      observer.disconnect();
      if (loadTimer !== undefined) window.clearTimeout(loadTimer);
    };
  }, []);
  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start start", "end start"],
  });
  const stageY = useTransform(scrollYProgress, [0, 1], [0, -150]);
  const stageScale = useTransform(scrollYProgress, [0, 0.65, 1], [1, 0.94, 0.68]);
  const stageRotate = useTransform(scrollYProgress, [0, 1], [0, -9]);
  const stageOpacity = useTransform(scrollYProgress, [0, 0.52, 0.88], [1, 1, 0]);
  const ringsOpacity = useTransform(scrollYProgress, [0, 0.35, 0.75], [1, 0.75, 0]);
  const labelsOpacity = useTransform(scrollYProgress, [0, 0.28, 0.62], [1, 1, 0]);
  const copyY = useTransform(scrollYProgress, [0, 1], [0, -72]);
  const copyOpacity = useTransform(scrollYProgress, [0, 0.62, 0.9], [1, 1, 0]);
  const glowScale = useTransform(scrollYProgress, [0, 1], [1, 1.5]);
  const glowOpacity = useTransform(scrollYProgress, [0, 0.8], [1, 0.15]);

  return (
    <section ref={sectionRef} id="top" className="relative overflow-hidden pt-32 pb-16 sm:pt-40 md:pb-24 lg:pt-44">
      {/* Full-bleed botanical backdrop, washed out behind the copy for contrast. */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0">
        <img
          src="/hero-mango-backdrop.webp"
          alt=""
          className="size-full object-cover object-center opacity-55"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-cream-100/92 via-cream-100/84 to-cream-100/68" />
        <div className="absolute inset-0 bg-gradient-to-b from-cream-100/40 via-transparent to-cream-100/90" />
      </div>

      {/* Ambient colour: soft, slow drifting orbs */}
      <div
        aria-hidden="true"
        className="animate-drift pointer-events-none absolute -top-48 -left-40 size-[38rem] rounded-full bg-mango-200/45 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="animate-drift pointer-events-none absolute top-1/3 -right-48 size-[32rem] rounded-full bg-leaf-100/80 blur-3xl [animation-delay:-9s]"
      />

      <div className="relative mx-auto grid max-w-6xl items-center gap-14 px-6 lg:grid-cols-[1.05fr_0.95fr] lg:gap-10">
        {/* Copy */}
        <motion.div
          style={{ y: prefersReducedMotion ? 0 : copyY, opacity: prefersReducedMotion ? 1 : copyOpacity }}
          className="order-2 lg:order-1"
        >
          <p className="animate-fade-up inline-flex items-center gap-2.5 rounded-full border border-cream-300/90 bg-cream-50/70 py-1.5 pr-4 pl-3 text-[11px] font-medium tracking-[0.18em] text-ink-500 uppercase backdrop-blur-sm">
            <span className="relative flex size-2">
              <span className="animate-ping-soft absolute inline-flex size-full rounded-full bg-leaf-500" />
              <span className="relative inline-flex size-2 rounded-full bg-leaf-600" />
            </span>
            <SeasonStatus />
            <span className="hidden text-cream-400 sm:inline">·</span>
            <span className="hidden sm:inline">{brand.area}</span>
          </p>

          <h1 className="font-display animate-fade-up mt-7 text-[2.9rem] leading-[1.02] font-light text-ink-900 [animation-delay:120ms] sm:text-6xl lg:text-[4.6rem]">
            Fresh Alphonso mangoes
            <br />
            <em className="font-normal text-mango-600 italic">in Mumbai, delivered in season.</em>
          </h1>

          <p className="animate-fade-up mt-6 max-w-lg text-[17px] leading-relaxed text-ink-500 [animation-delay:240ms] sm:text-lg">
            Order fresh Alphonso, also known as Hapus, from Ratnagiri and Devgad. Naturally ripened in
            hay and delivered across Mumbai during the March to June season. Message us to confirm
            availability and delivery timing.
          </p>

          <div className="animate-fade-up mt-9 flex flex-wrap items-center gap-3 [animation-delay:360ms]">
            <Button href={whatsappLink()} icon={<WhatsAppIcon />}>
              Order on WhatsApp
            </Button>
            <Button href="#boxes" variant="secondary" arrow>
              See the boxes
            </Button>
          </div>

          <ul className="animate-fade-up mt-12 flex flex-wrap items-center gap-x-7 gap-y-3 text-sm text-ink-500 [animation-delay:480ms]">
            {facts.map((fact) => (
              <li key={fact} className="flex items-center gap-2">
                <LeafMark className="size-3.5 text-leaf-500" />
                {fact}
              </li>
            ))}
          </ul>
        </motion.div>

        {/* Interactive KING mark with the orchard-stage details from the standalone concept. */}
        <motion.div
          style={{
            y: prefersReducedMotion ? 0 : stageY,
            opacity: prefersReducedMotion ? 1 : stageOpacity,
            scale: prefersReducedMotion ? 1 : stageScale,
            rotate: prefersReducedMotion ? 0 : stageRotate,
          }}
          className="order-1 mx-auto w-full max-w-[22rem] sm:max-w-[28rem] lg:order-2 lg:max-w-[34rem]"
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.92 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 1, delay: 0.1, ease: [0.22, 1, 0.36, 1] }}
            className="relative mx-auto aspect-square w-full"
          >
            <motion.div
              aria-hidden="true"
              style={{ scale: prefersReducedMotion ? 1 : glowScale, opacity: prefersReducedMotion ? 1 : glowOpacity }}
              className="absolute inset-[15%] rounded-full bg-[radial-gradient(circle,rgba(255,200,70,0.48)_0%,rgba(255,200,70,0.13)_54%,transparent_74%)] blur-2xl"
            />
            <motion.div
              aria-hidden="true"
              style={{ opacity: prefersReducedMotion ? 1 : ringsOpacity }}
              className="animate-rotate-slow absolute inset-[7%] hidden rounded-full border border-dashed border-ink-900/15 motion-reduce:animate-none sm:block"
            >
              <span className="absolute left-1/2 top-[-5px] size-2.5 -translate-x-1/2 rounded-full bg-mango-500 shadow-[0_0_14px_rgba(245,158,11,0.65)]" />
            </motion.div>
            <motion.div
              aria-hidden="true"
              style={{ opacity: prefersReducedMotion ? 1 : ringsOpacity }}
              className="absolute inset-[18%] hidden rounded-full border border-ink-900/[0.07] sm:block"
            />
            <div ref={stageRef} className="absolute inset-0">
              {load3D ? (
                <Suspense fallback={<img src="/king-of-fruits-logo.webp" alt="King of Fruits" className="h-full w-full object-contain" />}>
                  <LazyHeroKing3D className="absolute inset-0" exitProgress={scrollYProgress} />
                </Suspense>
              ) : (
                <img src="/king-of-fruits-logo.webp" alt="King of Fruits" className="h-full w-full object-contain" />
              )}
            </div>

            <motion.div style={{ opacity: prefersReducedMotion ? 1 : labelsOpacity }} className="pointer-events-none absolute left-[1%] top-[14%] hidden rounded-full border border-ink-900/[0.08] bg-cream-50/90 px-3 py-1.5 font-mono text-[11px] text-ink-800 shadow-[0_10px_24px_-12px_rgba(24,32,22,0.35)] sm:block">
              Ratnagiri · Devgad
            </motion.div>
            <motion.div style={{ opacity: prefersReducedMotion ? 1 : labelsOpacity }} className="pointer-events-none absolute right-[-1%] top-[32%] hidden rounded-full bg-ink-900 px-3 py-1.5 font-mono text-[11px] text-mango-100 shadow-[0_10px_24px_-12px_rgba(24,32,22,0.45)] sm:block">
              Naturally hay-ripened
            </motion.div>
            <motion.div style={{ opacity: prefersReducedMotion ? 1 : labelsOpacity }} className="pointer-events-none absolute bottom-[14%] left-[4%] hidden rounded-full border border-leaf-600/20 bg-leaf-100/90 px-3 py-1.5 font-mono text-[11px] text-leaf-700 shadow-[0_10px_24px_-12px_rgba(24,32,22,0.28)] sm:block">
              Seasonal · Mumbai
            </motion.div>
          </motion.div>
        </motion.div>
      </div>
    </section>
  );
}
