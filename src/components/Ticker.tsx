import { tickerItems } from "@/content";
import { LeafMark } from "./Icons";

export function Ticker() {
  // Duplicate the list so the loop is seamless (track slides exactly -50%).
  const items = [...tickerItems, ...tickerItems];

  return (
    <div
      className="marquee marquee-mask relative overflow-hidden border-y border-cream-300/80 py-4"
      aria-label="Highlights"
    >
      <div className="marquee-track animate-marquee flex w-max items-center">
        {items.map((item, i) => (
          <span
            key={`${item}-${i}`}
            className="flex items-center text-[12px] font-medium tracking-[0.2em] text-ink-500 uppercase"
            aria-hidden={i >= tickerItems.length}
          >
            <span className="px-6 whitespace-nowrap">{item}</span>
            <LeafMark className="size-3.5 text-mango-500" />
          </span>
        ))}
      </div>
    </div>
  );
}
