import React, { useEffect, useRef } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { ArrowRight, Sparkles } from "lucide-react";
import { KingLogo } from "./KingLogo";

interface SplashScreenProps {
  onComplete: () => void;
}

const PARTICLES = Array.from({ length: 18 }, (_, index) => ({
  left: `${7 + ((index * 37) % 88)}%`,
  top: `${8 + ((index * 53) % 82)}%`,
  size: 2 + (index % 3),
  delay: (index % 8) * 0.24,
  duration: 2.6 + (index % 5) * 0.55,
}));

export const SplashScreen: React.FC<SplashScreenProps> = ({ onComplete }) => {
  const prefersReducedMotion = useReducedMotion();
  const completed = useRef(false);

  useEffect(() => {
    const duration = prefersReducedMotion ? 900 : 4100;
    const timeout = window.setTimeout(() => {
      if (!completed.current) {
        completed.current = true;
        onComplete();
      }
    }, duration);

    return () => window.clearTimeout(timeout);
  }, [onComplete, prefersReducedMotion]);

  const enterOrchard = () => {
    if (completed.current) return;
    completed.current = true;
    onComplete();
  };

  return (
    <motion.div
      initial={{ opacity: 1 }}
      exit={{ opacity: 0, scale: 1.035, filter: "blur(12px)" }}
      transition={{ duration: 0.68, ease: [0.76, 0, 0.24, 1] }}
      className="obsidian-grain fixed inset-0 z-[100] isolate flex min-h-[100svh] items-center justify-center overflow-hidden bg-[#080A07] text-[#FAF7F2]"
      aria-label="King of Fruits loading screen"
    >
      <motion.div
        aria-hidden="true"
        animate={
          prefersReducedMotion
            ? undefined
            : { scale: [0.86, 1.08, 0.96], opacity: [0.56, 0.92, 0.68] }
        }
        transition={{ duration: 5.2, repeat: Infinity, ease: "easeInOut" }}
        className="pointer-events-none absolute left-1/2 top-1/2 h-[min(90vw,780px)] w-[min(90vw,780px)] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[radial-gradient(circle,rgba(255,175,22,0.17)_0%,rgba(177,91,8,0.075)_36%,rgba(33,78,25,0.04)_57%,transparent_72%)] blur-2xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_20%,rgba(0,0,0,0.42)_100%)]"
      />

      <svg
        aria-hidden="true"
        viewBox="0 0 1000 1000"
        className="pointer-events-none absolute left-1/2 top-1/2 h-[min(138vw,1040px)] w-[min(138vw,1040px)] -translate-x-1/2 -translate-y-1/2 opacity-50"
      >
        <defs>
          <radialGradient id="splash-ray-fade">
            <stop offset="0%" stopColor="#FFC42B" stopOpacity="0.6" />
            <stop offset="60%" stopColor="#FFC42B" stopOpacity="0.14" />
            <stop offset="100%" stopColor="#FFC42B" stopOpacity="0" />
          </radialGradient>
        </defs>
        <motion.g
          style={{ transformOrigin: "500px 500px" }}
          animate={prefersReducedMotion ? undefined : { rotate: 360 }}
          transition={{ duration: 80, repeat: Infinity, ease: "linear" }}
        >
          {Array.from({ length: 44 }, (_, index) => (
            <line
              key={index}
              x1="500"
              y1={index % 2 === 0 ? "74" : "102"}
              x2="500"
              y2={index % 2 === 0 ? "128" : "152"}
              transform={`rotate(${(360 / 44) * index} 500 500)`}
              stroke="url(#splash-ray-fade)"
              strokeWidth={index % 4 === 0 ? "1.6" : "0.8"}
            />
          ))}
          <circle
            cx="500"
            cy="500"
            r="342"
            fill="none"
            stroke="#F7C65D"
            strokeOpacity="0.12"
            strokeDasharray="1 10"
          />
        </motion.g>
      </svg>

      <div aria-hidden="true" className="pointer-events-none absolute inset-0">
        {PARTICLES.map((particle, index) => (
          <motion.span
            key={index}
            className="absolute rounded-full bg-[#FFD766] shadow-[0_0_13px_rgba(255,193,44,0.9)]"
            style={{
              left: particle.left,
              top: particle.top,
              width: particle.size,
              height: particle.size,
            }}
            initial={{ opacity: 0, y: 14, scale: 0.35 }}
            animate={
              prefersReducedMotion
                ? { opacity: 0.45 }
                : {
                    opacity: [0.12, 0.92, 0.25],
                    y: [12, -32, -68],
                    x: [0, index % 2 === 0 ? 12 : -10, 3],
                    scale: [0.65, 1.25, 0.5],
                  }
            }
            transition={{
              delay: particle.delay,
              duration: particle.duration,
              repeat: Infinity,
              ease: "easeInOut",
            }}
          />
        ))}
      </div>

      <motion.div
        initial={{ opacity: 0, y: -8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2, duration: 0.7 }}
        className="absolute left-5 right-5 top-5 z-20 flex items-center justify-between sm:left-8 sm:right-8 sm:top-7"
      >
        <div className="flex items-center gap-2.5">
          <Sparkles className="h-3.5 w-3.5 text-[#FFC21A]" />
          <span className="font-mono text-[10px] uppercase tracking-[0.21em] text-[#B9A875] sm:text-[11px]">
            Konkan orchard · Mumbai
          </span>
        </div>

        <button
          type="button"
          onClick={enterOrchard}
          className="group inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.035] px-3.5 py-2 font-mono text-[10px] uppercase tracking-[0.12em] text-[#AFAF9E] transition-colors hover:border-[#FFC21A]/50 hover:text-[#FFD35C] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FFC21A] sm:text-[10.5px]"
          aria-label="Skip intro and enter King of Fruits"
        >
          Skip intro
          <ArrowRight className="h-3 w-3 transition-transform duration-300 group-hover:translate-x-0.5" />
        </button>
      </motion.div>

      <div className="relative z-10 flex w-full flex-col items-center px-5 pb-3 pt-10 text-center">
        <div className="relative flex h-[min(82vw,440px)] w-[min(82vw,440px)] items-center justify-center">
          <motion.div
            aria-hidden="true"
            className="absolute inset-[2%] rounded-full border border-dashed border-[#FFC21A]/20"
            style={{ transformOrigin: "center" }}
            animate={prefersReducedMotion ? undefined : { rotate: 360 }}
            transition={{ duration: 44, repeat: Infinity, ease: "linear" }}
          >
            <span className="absolute left-1/2 top-[-4px] h-2 w-2 -translate-x-1/2 rounded-full bg-[#FFD74A] shadow-[0_0_18px_4px_rgba(255,196,43,0.65)]" />
          </motion.div>
          <motion.div
            aria-hidden="true"
            className="absolute inset-[10%] rounded-full border border-[#DDAA39]/15"
            style={{ transformOrigin: "center" }}
            animate={prefersReducedMotion ? undefined : { rotate: -360 }}
            transition={{ duration: 65, repeat: Infinity, ease: "linear" }}
          >
            <span className="absolute bottom-[8%] left-[9%] h-1.5 w-1.5 rounded-full bg-[#59D148] shadow-[0_0_12px_3px_rgba(75,211,65,0.6)]" />
          </motion.div>
          <motion.div
            aria-hidden="true"
            className="absolute inset-[16%] rounded-full border border-white/[0.055]"
            animate={
              prefersReducedMotion
                ? undefined
                : { scale: [0.98, 1.025, 0.98], opacity: [0.35, 0.8, 0.35] }
            }
            transition={{ duration: 4.5, repeat: Infinity, ease: "easeInOut" }}
          />

          <motion.div
            initial={
              prefersReducedMotion
                ? false
                : { opacity: 0, scale: 0.72, rotate: -8, filter: "blur(12px)" }
            }
            animate={
              prefersReducedMotion
                ? undefined
                : { opacity: 1, scale: 1, rotate: 0, filter: "blur(0px)" }
            }
            transition={{ duration: 1.15, delay: 0.18, ease: [0.16, 1, 0.3, 1] }}
            className="absolute inset-[17%] flex items-center justify-center"
          >
            <div className="absolute inset-[-10%] rounded-full bg-[radial-gradient(circle,rgba(255,190,38,0.19)_0%,rgba(227,126,12,0.07)_48%,transparent_72%)] blur-xl" />
            <KingLogo
              size={390}
              variant="floating"
              animate={false}
              introAnimation={!prefersReducedMotion}
              responsive
              className="relative z-10 h-full w-full drop-shadow-[0_16px_34px_rgba(0,0,0,0.55)]"
            />

            {!prefersReducedMotion && (
              <motion.span
                aria-hidden="true"
                initial={{ opacity: 0, scale: 0 }}
                animate={{ opacity: [0, 1, 0], scale: [0.4, 1.2, 0.4] }}
                transition={{ delay: 2.05, duration: 0.9, ease: "easeInOut" }}
                className="absolute right-[19%] top-[22%] z-20 h-4 w-4"
              >
                <span className="absolute left-1/2 top-0 h-full w-px -translate-x-1/2 bg-[#FFF4B5] shadow-[0_0_12px_3px_rgba(255,220,115,0.9)]" />
                <span className="absolute left-0 top-1/2 h-px w-full -translate-y-1/2 bg-[#FFF4B5] shadow-[0_0_12px_3px_rgba(255,220,115,0.9)]" />
              </motion.span>
            )}
          </motion.div>
        </div>

        <motion.div
          initial={{ opacity: 0, y: 16, filter: "blur(5px)" }}
          animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
          transition={{ delay: 2.08, duration: 0.78, ease: [0.22, 1, 0.36, 1] }}
          className="relative mt-1 flex flex-col items-center"
        >
          <span className="font-mono text-[9px] uppercase tracking-[0.42em] text-[#D6AE50] sm:text-[10px]">
            The Konkan Harvest, Reimagined
          </span>
          <h1 className="mt-2 font-serif text-[38px] font-light leading-none tracking-[-0.035em] text-[#FBF3DF] sm:text-[48px]">
            King of Fruits
          </h1>
          <p className="mt-2.5 font-sans text-[12px] tracking-[0.05em] text-[#A7A797] sm:text-[13px]">
            Alphonso mangoes · Same-day Mumbai delivery
          </p>

          <motion.div
            initial={{ scaleX: 0, opacity: 0 }}
            animate={{ scaleX: 1, opacity: 1 }}
            transition={{ delay: 2.65, duration: 0.75, ease: [0.22, 1, 0.36, 1] }}
            className="mt-5 h-px w-36 origin-center bg-gradient-to-r from-transparent via-[#FFC21A] to-transparent"
          />
        </motion.div>
      </div>

      <div className="absolute bottom-0 left-0 right-0 z-20">
        <motion.div
          initial={{ scaleX: 0 }}
          animate={{ scaleX: 1 }}
          transition={{
            duration: prefersReducedMotion ? 0.5 : 3.75,
            delay: 0.18,
            ease: "linear",
          }}
          className="h-[2px] origin-left bg-gradient-to-r from-[#27792C] via-[#FFD44E] to-[#E47D00] shadow-[0_0_12px_rgba(255,186,37,0.55)]"
        />
        <div className="flex items-center justify-between px-5 py-4 sm:px-8 sm:py-5">
          <span className="font-mono text-[9px] uppercase tracking-[0.16em] text-[#77796A] sm:text-[10px]">
            Sourced in Ratnagiri &amp; Devgad
          </span>
          <span className="font-mono text-[9px] uppercase tracking-[0.16em] text-[#77796A] sm:text-[10px]">
            Fresh from Jogeshwari · Mumbai
          </span>
        </div>
      </div>
    </motion.div>
  );
};
