import React, { useId } from "react";

export interface FlatMangoLogoProps {
  size?: number | string;
  variant?: "floating" | "emblem";
  className?: string;
}

export const FlatMangoLogo: React.FC<FlatMangoLogoProps> = ({
  size = 56,
  variant = "floating",
  className = "",
}) => {
  const uid = useId().replace(/:/g, "");
  const sizeValue = typeof size === "number" ? `${size}px` : size;

  const mangoGradId = `mlogo-grad-${uid}`;
  const mangoRimId = `mlogo-rim-${uid}`;
  const leafGradId = `mlogo-leaf-${uid}`;

  return (
    <div
      style={{ width: sizeValue, height: sizeValue }}
      className={`inline-flex items-center justify-center shrink-0 select-none ${className}`}
    >
      <svg
        width="100%"
        height="100%"
        viewBox="0 0 500 500"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        role="img"
        aria-label="King of Fruits Logo"
        className="w-full h-full object-contain overflow-visible"
      >
        <defs>
          <linearGradient id={mangoGradId} x1="14%" y1="14%" x2="86%" y2="88%">
            <stop offset="0%" stopColor="#FFF259" />
            <stop offset="24%" stopColor="#FFCA14" />
            <stop offset="62%" stopColor="#F79400" />
            <stop offset="100%" stopColor="#DC6400" />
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
        </defs>

        {variant === "emblem" && (
          <rect
            x="12"
            y="12"
            width="476"
            height="476"
            rx="116"
            fill="#0E120D"
          />
        )}

        {/* Emerald Stem & Curved Leaf */}
        <path
          fill={`url(#${leafGradId})`}
          stroke="#68EC51"
          strokeOpacity="0.45"
          strokeWidth="2.4"
          strokeLinejoin="round"
          d="M 289 60 L 312 56 C 318 63, 322 69, 325 74 C 364 59, 414 58, 445 85 C 466 105, 471 142, 466 186 C 446 156, 418 142, 386 133 C 356 125, 338 104, 326 88 C 328 99, 330 109, 333 118 L 307 114 C 307 92, 301 74, 289 60 Z"
        />
        <path
          fill="#062B06"
          opacity="0.88"
          d="M 346 83 C 384 84, 424 103, 448 143 C 419 119, 384 103, 346 83 Z"
        />

        {/* Sculpted Golden K · I · N · G Alphonso Segments */}
        <path
          fill={`url(#${mangoGradId})`}
          stroke={`url(#${mangoRimId})`}
          strokeWidth="3.2"
          strokeLinejoin="round"
          d="M 123 279 C 92 304, 56 328, 55 357 C 54 378, 69 395, 88 404 C 89 378, 93 357, 101 343 C 109 360, 108 386, 97 411 C 112 419, 128 424, 144 427 C 155 405, 158 378, 150 353 C 144 339, 136 333, 126 328 C 149 317, 165 299, 169 275 C 172 256, 165 238, 155 225 C 143 240, 135 258, 132 278 C 129 294, 121 307, 111 317 C 115 303, 119 290, 123 279 Z"
        />
        <path
          fill={`url(#${mangoGradId})`}
          stroke={`url(#${mangoRimId})`}
          strokeWidth="3.2"
          strokeLinejoin="round"
          d="M 159 216 C 165 202, 171 191, 178 182 C 202 202, 213 242, 216 296 C 219 344, 219 390, 218 431 C 195 432, 172 431, 151 428 C 165 402, 174 368, 177 332 C 180 288, 176 248, 159 216 Z"
        />
        <path
          fill={`url(#${mangoGradId})`}
          stroke={`url(#${mangoRimId})`}
          strokeWidth="3.2"
          strokeLinejoin="round"
          d="M 184 173 C 200 155, 217 140, 234 131 L 295 278 L 247 125 C 274 119, 303 119, 330 124 C 311 162, 305 212, 310 264 C 315 312, 332 352, 357 381 C 338 395, 319 406, 299 414 L 248 252 L 287 418 C 267 426, 246 430, 224 431 C 226 386, 225 338, 222 290 C 219 236, 208 196, 184 173 Z"
        />
        <path
          fill={`url(#${mangoGradId})`}
          stroke={`url(#${mangoRimId})`}
          strokeWidth="3.2"
          strokeLinejoin="round"
          d="M 337 129 C 388 139, 429 175, 442 227 L 387 227 C 383 198, 372 185, 359 186 C 346 187, 344 218, 349 258 C 353 292, 365 320, 380 318 C 391 316, 394 293, 386 278 C 382 271, 374 272, 372 279 C 370 285, 364 283, 362 272 C 360 260, 361 246, 367 240 L 449 240 C 444 298, 414 347, 364 375 C 338 344, 321 302, 316 254 C 311 204, 318 160, 337 129 Z"
        />
      </svg>
    </div>
  );
};
