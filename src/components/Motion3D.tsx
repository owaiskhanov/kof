import React from "react";
import { motion, useScroll, useSpring } from "framer-motion";

/* ------------------------------------------------------------------ */
/* Reveal — fades and swings content into place as it scrolls into view */
/* ------------------------------------------------------------------ */
interface RevealProps {
  children: React.ReactNode;
  className?: string;
  delay?: number;
  x?: number;
  y?: number;
  rotateX?: number;
  rotateY?: number;
}

export const Reveal: React.FC<RevealProps> = ({
  children,
  className,
  delay = 0,
  x = 0,
  y = 34,
  rotateX = 0,
  rotateY = 0,
}) => (
  <motion.div
    className={className}
    initial={{ opacity: 0, x, y, rotateX, rotateY }}
    whileInView={{ opacity: 1, x: 0, y: 0, rotateX: 0, rotateY: 0 }}
    viewport={{ once: true, margin: "-70px" }}
    transition={{ duration: 0.85, delay, ease: [0.22, 1, 0.36, 1] }}
    style={{ transformPerspective: 1100 }}
  >
    {children}
  </motion.div>
);

/* ------------------------------------------------------------------ */
/* Crate3D — CSS-only wooden mango peti. Used as the fallback when the  */
/* WebGL crate (RealisticCrate3D) cannot start on a device.             */
/* ------------------------------------------------------------------ */
const WOOD =
  "repeating-linear-gradient(0deg,#DDB67C 0 9px,#B98A4C 9px 10px,#E6C48E 10px 19px,#A9783B 19px 21px)";
const HAY = "linear-gradient(135deg,#F3E5B4,#D9C184)";
const MANGO =
  "radial-gradient(circle at 32% 30%, #FFF08A 0%, #FFC21A 45%, #EE8200 100%)";

export const Crate3D: React.FC<{ pieces: number }> = ({ pieces }) => {
  const cols = pieces <= 6 ? 3 : pieces <= 12 ? 4 : 6;
  const W = pieces <= 6 ? 88 : pieces <= 12 ? 108 : 132;
  const D = pieces <= 6 ? 62 : pieces <= 12 ? 82 : 92;
  const H = 42;

  const wood: React.CSSProperties = {
    position: "absolute",
    background: WOOD,
    border: "1px solid #8F6630",
    borderRadius: 3,
  };
  const sideFace: React.CSSProperties = {
    ...wood,
    width: D,
    height: H,
    left: (W - D) / 2,
    top: 0,
  };
  const flatFace: React.CSSProperties = {
    position: "absolute",
    width: W,
    height: D,
    left: 0,
    top: (H - D) / 2,
    borderRadius: 3,
  };

  return (
    <div
      aria-hidden="true"
      className="relative flex items-center justify-center"
      style={{ height: 132, perspective: 720 }}
    >
      <div className="absolute bottom-3 h-4 w-28 rounded-[50%] bg-[#182016]/25 blur-md" />
      <div
        className="kof-crate relative"
        style={{ width: W, height: H, transformStyle: "preserve-3d" }}
      >
        <div
          style={{ ...wood, inset: 0, transform: `translateZ(${D / 2}px)` }}
          className="flex items-center justify-center"
        >
          <span className="rounded-sm bg-[#F6E7C3]/80 px-1.5 py-0.5 font-mono text-[8.5px] font-semibold tracking-[0.16em] text-[#5B3A12]">
            KING · {pieces}
          </span>
        </div>
        <div
          style={{
            ...wood,
            inset: 0,
            transform: `rotateY(180deg) translateZ(${D / 2}px)`,
          }}
        />
        <div
          style={{
            ...sideFace,
            transform: `rotateY(90deg) translateZ(${W / 2}px)`,
          }}
        />
        <div
          style={{
            ...sideFace,
            transform: `rotateY(-90deg) translateZ(${W / 2}px)`,
          }}
        />
        <div
          style={{
            ...flatFace,
            background: "#8F6630",
            transform: `rotateX(-90deg) translateZ(${H / 2}px)`,
          }}
        />
        <div
          style={{
            ...flatFace,
            background: HAY,
            border: "1px solid #8F6630",
            display: "grid",
            gridTemplateColumns: `repeat(${cols}, 1fr)`,
            gap: 3,
            padding: 5,
            transform: `rotateX(90deg) translateZ(${H / 2}px)`,
            transformStyle: "preserve-3d",
          }}
        >
          {Array.from({ length: pieces }, (_, i) => (
            <span
              key={i}
              style={{
                borderRadius: "50%",
                background: MANGO,
                transform: "translateZ(6px)",
                boxShadow: "0 1px 2px rgba(90,50,0,0.4)",
              }}
            />
          ))}
        </div>
      </div>
    </div>
  );
};

/* ------------------------------------------------------------------ */
/* ScrollProgress — thin mango-coloured bar that fills as you scroll    */
/* ------------------------------------------------------------------ */
export const ScrollProgress: React.FC = () => {
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, { stiffness: 160, damping: 28 });
  return (
    <motion.div
      aria-hidden="true"
      style={{ scaleX }}
      className="fixed inset-x-0 top-0 z-[60] h-[3px] origin-left bg-gradient-to-r from-[#FFD84D] via-[#F59E0B] to-[#1E7A22]"
    />
  );
};
