import React, { useId, useState } from "react";
import {
  motion,
  useMotionValue,
  useReducedMotion,
  useSpring,
  useTransform,
} from "framer-motion";

interface KingLogoProps {
  size?: number;
  variant?: "emblem" | "floating";
  animate?: boolean;
  interactive3D?: boolean;
  introAnimation?: boolean;
  responsive?: boolean;
  className?: string;
}

export const KingLogo: React.FC<KingLogoProps> = ({
  size = 56,
  variant = "emblem",
  animate = true,
  interactive3D = false,
  introAnimation = false,
  responsive = false,
  className = "",
}) => {
  const uid = useId().replace(/:/g, "");
  const [hoveredPart, setHoveredPart] = useState<string | null>(null);
  const prefersReducedMotion = useReducedMotion();
  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);

  const rotateX = useSpring(useTransform(mouseY, [-0.5, 0.5], [14, -14]), {
    stiffness: 240,
    damping: 22,
  });
  const rotateY = useSpring(useTransform(mouseX, [-0.5, 0.5], [-14, 14]), {
    stiffness: 240,
    damping: 22,
  });

  const handleMouseMove = (event: React.MouseEvent<HTMLDivElement>) => {
    if (!interactive3D || prefersReducedMotion) return;
    const rect = event.currentTarget.getBoundingClientRect();
    mouseX.set((event.clientX - rect.left) / rect.width - 0.5);
    mouseY.set((event.clientY - rect.top) / rect.height - 0.5);
  };

  const handleMouseLeave = () => {
    mouseX.set(0);
    mouseY.set(0);
    setHoveredPart(null);
  };

  const mangoGradId = `mango-grad-${uid}`;
  const mangoHotGradId = `mango-hot-${uid}`;
  const mangoRimId = `mango-rim-${uid}`;
  const leafGradId = `leaf-grad-${uid}`;
  const bevelFilterId = `bevel-${uid}`;
  const leafBevelId = `leaf-bevel-${uid}`;

  return (
    <motion.div
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      style={
        interactive3D && !prefersReducedMotion
          ? { rotateX, rotateY, transformPerspective: 800 }
          : undefined
      }
      whileHover={prefersReducedMotion ? undefined : { scale: interactive3D ? 1.05 : 1.04 }}
      transition={{ type: "spring", stiffness: 300, damping: 20 }}
      className={`inline-flex shrink-0 select-none items-center justify-center ${className}`}
    >
      <style>{`
        @keyframes king-splash-leaf-sway {
          0%, 100% { transform: rotate(0deg); }
          50% { transform: rotate(1.8deg); }
        }
        .king-splash-leaf-sway {
          transform-origin: 325px 110px;
          animation: king-splash-leaf-sway 5s ease-in-out infinite;
        }
        @media (prefers-reduced-motion: reduce) {
          .king-splash-leaf-sway { animation: none; }
        }
      `}</style>
      <svg
        width={size}
        height={size}
        viewBox="0 0 500 500"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        role="img"
        aria-label="King of Fruits Mango Logo"
        className={`overflow-visible ${responsive ? "h-full w-full" : ""}`}
      >
        <defs>
          <linearGradient id={mangoGradId} x1="14%" y1="14%" x2="86%" y2="88%">
            <stop offset="0%" stopColor="#FFF259" />
            <stop offset="24%" stopColor="#FFCA14" />
            <stop offset="62%" stopColor="#F79400" />
            <stop offset="100%" stopColor="#DC6400" />
          </linearGradient>
          <linearGradient id={mangoHotGradId} x1="10%" y1="10%" x2="85%" y2="85%">
            <stop offset="0%" stopColor="#FFF894" />
            <stop offset="28%" stopColor="#FFD92E" />
            <stop offset="68%" stopColor="#FFA508" />
            <stop offset="100%" stopColor="#E67100" />
          </linearGradient>
          <linearGradient id={mangoRimId} x1="10%" y1="8%" x2="82%" y2="88%">
            <stop offset="0%" stopColor="#FFFAD1" stopOpacity="0.95" />
            <stop offset="38%" stopColor="#FFD84D" stopOpacity="0.55" />
            <stop offset="75%" stopColor="#C95200" stopOpacity="0.45" />
            <stop offset="100%" stopColor="#8F3500" stopOpacity="0.7" />
          </linearGradient>
          <linearGradient id={leafGradId} x1="10%" y1="10%" x2="90%" y2="92%">
            <stop offset="0%" stopColor="#5BE344" />
            <stop offset="42%" stopColor="#20911D" />
            <stop offset="100%" stopColor="#0A470A" />
          </linearGradient>
          <filter id={bevelFilterId} x="-15%" y="-15%" width="130%" height="130%">
            <feDropShadow
              dx="0"
              dy="6"
              stdDeviation="6"
              floodColor="#000000"
              floodOpacity={variant === "emblem" ? "0.7" : "0.38"}
            />
            <feGaussianBlur in="SourceAlpha" stdDeviation="4.2" result="blur" />
            <feSpecularLighting
              in="blur"
              surfaceScale="5.2"
              specularConstant="0.9"
              specularExponent="26"
              lightingColor="#FFFBE0"
              result="specOut"
            >
              <fePointLight x="115" y="80" z="195" />
            </feSpecularLighting>
            <feComposite in="specOut" in2="SourceAlpha" operator="in" result="specClipped" />
            <feMerge>
              <feMergeNode in="SourceGraphic" />
              <feMergeNode in="specClipped" />
            </feMerge>
          </filter>
          <filter id={leafBevelId} x="-15%" y="-15%" width="130%" height="130%">
            <feDropShadow
              dx="0"
              dy="4"
              stdDeviation="4"
              floodColor="#000000"
              floodOpacity={variant === "emblem" ? "0.65" : "0.32"}
            />
            <feGaussianBlur in="SourceAlpha" stdDeviation="3" result="lblur" />
            <feSpecularLighting
              in="lblur"
              surfaceScale="4"
              specularConstant="0.78"
              specularExponent="22"
              lightingColor="#DCFFD4"
              result="lspec"
            >
              <fePointLight x="280" y="30" z="140" />
            </feSpecularLighting>
            <feComposite in="lspec" in2="SourceAlpha" operator="in" result="lspecIn" />
            <feMerge>
              <feMergeNode in="SourceGraphic" />
              <feMergeNode in="lspecIn" />
            </feMerge>
          </filter>
        </defs>

        {variant === "emblem" && (
          <>
            <rect x="10" y="10" width="480" height="480" rx="118" fill="#070906" />
            <rect
              x="11.5"
              y="11.5"
              width="477"
              height="477"
              rx="116.5"
              stroke="rgba(255, 210, 80, 0.24)"
              strokeWidth="3"
            />
          </>
        )}

        <motion.g
          initial={introAnimation ? { opacity: 0, scale: 0.4, rotate: -28, x: 18, y: -30 } : false}
          animate={introAnimation ? { opacity: 1, scale: 1, rotate: 0, x: 0, y: 0 } : undefined}
          transition={{ type: "spring", stiffness: 115, damping: 15, delay: 0.34 }}
          style={{ transformOrigin: "325px 110px" }}
          filter={`url(#${leafBevelId})`}
          className={animate ? "king-splash-leaf-sway" : undefined}
        >
          <motion.path
            initial={introAnimation ? { pathLength: 0, fillOpacity: 0 } : false}
            animate={introAnimation ? { pathLength: 1, fillOpacity: 1 } : undefined}
            transition={{
              pathLength: { duration: 0.9, ease: [0.22, 1, 0.36, 1], delay: 0.48 },
              fillOpacity: { duration: 0.35, delay: 1.08 },
            }}
            d="M 289 60 L 312 56 C 318 63, 322 69, 325 74 C 364 59, 414 58, 445 85 C 466 105, 471 142, 466 186 C 446 156, 418 142, 386 133 C 356 125, 338 104, 326 88 C 328 99, 330 109, 333 118 L 307 114 C 307 92, 301 74, 289 60 Z"
            fill={`url(#${leafGradId})`}
            stroke="#68EC51"
            strokeOpacity="0.45"
            strokeWidth="2.2"
            strokeLinejoin="round"
          />
          <path
            d="M 346 83 C 384 84, 424 103, 448 143 C 419 119, 384 103, 346 83 Z"
            fill="#062B06"
            opacity="0.88"
          />
        </motion.g>

        <g filter={`url(#${bevelFilterId})`}>
          <motion.g
            initial={introAnimation ? { opacity: 0, x: -36, y: 22, scale: 0.62, rotate: -12 } : false}
            animate={introAnimation ? { opacity: 1, x: 0, y: 0, scale: 1, rotate: 0 } : undefined}
            transition={{ type: "spring", stiffness: 145, damping: 16, delay: 0.76 }}
            style={{ transformOrigin: "112px 326px" }}
          >
            <motion.path
              onMouseEnter={() => interactive3D && setHoveredPart("K")}
              initial={introAnimation ? { pathLength: 0, fillOpacity: 0 } : false}
              animate={introAnimation ? { pathLength: 1, fillOpacity: 1 } : undefined}
              transition={{
                pathLength: { duration: 0.82, ease: [0.22, 1, 0.36, 1], delay: 0.78 },
                fillOpacity: { duration: 0.32, delay: 1.31 },
              }}
              d="M 123 279 C 92 304, 56 328, 55 357 C 54 378, 69 395, 88 404 C 89 378, 93 357, 101 343 C 109 360, 108 386, 97 411 C 112 419, 128 424, 144 427 C 155 405, 158 378, 150 353 C 144 339, 136 333, 126 328 C 149 317, 165 299, 169 275 C 172 256, 165 238, 155 225 C 143 240, 135 258, 132 278 C 129 294, 121 307, 111 317 C 115 303, 119 290, 123 279 Z"
              fill={hoveredPart === "K" ? `url(#${mangoHotGradId})` : `url(#${mangoGradId})`}
              stroke={`url(#${mangoRimId})`}
              strokeWidth="3.2"
              strokeLinejoin="round"
              style={{
                transition: "transform 0.35s cubic-bezier(0.22,1,0.36,1)",
                transform: hoveredPart === "K" ? "translate(-3px, 2px)" : "none",
              }}
            />
          </motion.g>

          <motion.g
            initial={introAnimation ? { opacity: 0, y: 42, scale: 0.68, rotate: 6 } : false}
            animate={introAnimation ? { opacity: 1, y: 0, scale: 1, rotate: 0 } : undefined}
            transition={{ type: "spring", stiffness: 155, damping: 16, delay: 0.94 }}
            style={{ transformOrigin: "184px 310px" }}
          >
            <motion.path
              onMouseEnter={() => interactive3D && setHoveredPart("I")}
              initial={introAnimation ? { pathLength: 0, fillOpacity: 0 } : false}
              animate={introAnimation ? { pathLength: 1, fillOpacity: 1 } : undefined}
              transition={{
                pathLength: { duration: 0.8, ease: [0.22, 1, 0.36, 1], delay: 0.95 },
                fillOpacity: { duration: 0.32, delay: 1.45 },
              }}
              d="M 159 216 C 165 202, 171 191, 178 182 C 202 202, 213 242, 216 296 C 219 344, 219 390, 218 431 C 195 432, 172 431, 151 428 C 165 402, 174 368, 177 332 C 180 288, 176 248, 159 216 Z"
              fill={hoveredPart === "I" ? `url(#${mangoHotGradId})` : `url(#${mangoGradId})`}
              stroke={`url(#${mangoRimId})`}
              strokeWidth="3.2"
              strokeLinejoin="round"
              style={{
                transition: "transform 0.35s cubic-bezier(0.22,1,0.36,1)",
                transform: hoveredPart === "I" ? "translateY(-4px)" : "none",
              }}
            />
          </motion.g>

          <motion.g
            initial={introAnimation ? { opacity: 0, y: -38, scale: 0.58, rotate: -5 } : false}
            animate={introAnimation ? { opacity: 1, y: 0, scale: 1, rotate: 0 } : undefined}
            transition={{ type: "spring", stiffness: 135, damping: 16, delay: 1.11 }}
            style={{ transformOrigin: "275px 280px" }}
          >
            <motion.path
              onMouseEnter={() => interactive3D && setHoveredPart("N")}
              initial={introAnimation ? { pathLength: 0, fillOpacity: 0 } : false}
              animate={introAnimation ? { pathLength: 1, fillOpacity: 1 } : undefined}
              transition={{
                pathLength: { duration: 0.96, ease: [0.22, 1, 0.36, 1], delay: 1.1 },
                fillOpacity: { duration: 0.36, delay: 1.68 },
              }}
              d="M 184 173 C 200 155, 218 140, 236 130 L 294 271 L 245 125 C 273 119, 303 119, 330 124 C 311 162, 305 212, 310 264 C 315 312, 332 352, 357 381 C 338 395, 318 407, 297 415 L 249 256 L 289 418 C 268 426, 246 430, 224 431 C 226 386, 225 338, 222 290 C 219 236, 208 196, 184 173 Z"
              fill={hoveredPart === "N" ? `url(#${mangoHotGradId})` : `url(#${mangoGradId})`}
              stroke={`url(#${mangoRimId})`}
              strokeWidth="3.2"
              strokeLinejoin="round"
              style={{
                transition: "transform 0.35s cubic-bezier(0.22,1,0.36,1)",
                transform: hoveredPart === "N" ? "translateY(-5px)" : "none",
              }}
            />
          </motion.g>

          <motion.g
            initial={introAnimation ? { opacity: 0, x: 36, y: 14, scale: 0.65, rotate: 10 } : false}
            animate={introAnimation ? { opacity: 1, x: 0, y: 0, scale: 1, rotate: 0 } : undefined}
            transition={{ type: "spring", stiffness: 145, damping: 16, delay: 1.28 }}
            style={{ transformOrigin: "382px 250px" }}
          >
            <motion.path
              onMouseEnter={() => interactive3D && setHoveredPart("G")}
              initial={introAnimation ? { pathLength: 0, fillOpacity: 0 } : false}
              animate={introAnimation ? { pathLength: 1, fillOpacity: 1 } : undefined}
              transition={{
                pathLength: { duration: 0.84, ease: [0.22, 1, 0.36, 1], delay: 1.28 },
                fillOpacity: { duration: 0.34, delay: 1.81 },
              }}
              d="M 337 129 C 388 139, 429 175, 442 227 L 387 227 C 383 198, 372 185, 359 186 C 346 187, 344 218, 349 258 C 353 292, 365 319, 379 318 C 389 317, 392 296, 387 278 C 385 270, 379 271, 376 280 C 374 286, 367 285, 363 274 C 359 262, 361 247, 367 240 L 449 240 C 444 298, 414 347, 364 375 C 338 344, 321 302, 316 254 C 311 204, 318 160, 337 129 Z"
              fill={hoveredPart === "G" ? `url(#${mangoHotGradId})` : `url(#${mangoGradId})`}
              stroke={`url(#${mangoRimId})`}
              strokeWidth="3.2"
              strokeLinejoin="round"
              style={{
                transition: "transform 0.35s cubic-bezier(0.22,1,0.36,1)",
                transform: hoveredPart === "G" ? "translate(4px, -2px)" : "none",
              }}
            />
          </motion.g>
        </g>
      </svg>
    </motion.div>
  );
};
