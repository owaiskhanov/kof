import { cn } from "@/utils/cn";
import { ArrowDownIcon } from "./Icons";

type Props = {
  text?: string;
  className?: string;
  href?: string;
};

/**
 * A slowly rotating circular text badge, a small organic flourish.
 * The text is stretched to the exact circumference so the ring is seamless.
 */
export function RotatingBadge({
  text = "Same-day delivery in season • Across Mumbai • ",
  className,
  href = "#delivery",
}: Props) {
  const radius = 37;
  const circumference = 2 * Math.PI * radius;

  return (
    <a
      href={href}
      aria-label="Same-day delivery in mango season across Mumbai, see how it works"
      className={cn(
        "group relative block size-28 rounded-full bg-cream-50/80 shadow-[0_10px_30px_-12px_rgba(28,23,18,0.25)] ring-1 ring-cream-300/80 backdrop-blur-sm transition-transform duration-500 hover:scale-105 sm:size-32",
        className
      )}
    >
      <svg viewBox="0 0 100 100" className="animate-rotate-slow size-full">
        <defs>
          <path
            id="badge-circle"
            d={`M50,50 m-${radius},0 a${radius},${radius} 0 1,1 ${radius * 2},0 a${radius},${radius} 0 1,1 -${radius * 2},0`}
          />
        </defs>
        <text
          className="fill-ink-700 font-sans text-[8.4px] font-medium uppercase"
          style={{ letterSpacing: "0.16em" }}
        >
          <textPath href="#badge-circle" textLength={circumference} lengthAdjust="spacing">
            {text}
          </textPath>
        </text>
      </svg>
      <span className="absolute inset-0 grid place-items-center">
        <span className="grid size-10 place-items-center rounded-full bg-mango-500 text-cream-50 transition-colors duration-300 group-hover:bg-ink-900">
          <ArrowDownIcon className="size-4" />
        </span>
      </span>
    </a>
  );
}
