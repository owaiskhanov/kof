import { useEffect, useState } from "react";
import { cn } from "@/utils/cn";
import { boxes, whatsappLink } from "@/content";
import { Button } from "./Button";
import { Reveal } from "./Reveal";
import { SectionHeading } from "./SectionHeading";

function currentMangoSeason() {
  const month = new Date().getMonth();
  return month >= 2 && month <= 5;
}

export function Boxes() {
  const [inSeason, setInSeason] = useState<boolean | null>(null);

  useEffect(() => {
    setInSeason(currentMangoSeason());
  }, []);

  return (
    <section id="boxes" className="relative scroll-mt-24 py-24 sm:py-32">
      <div className="mx-auto max-w-6xl px-6">
        <div className="flex flex-col gap-8 md:flex-row md:items-end md:justify-between">
          <SectionHeading
            eyebrow={inSeason ? "This season's boxes" : inSeason === false ? "For the next mango season" : "Seasonal mango boxes"}
            title={
              <>
                Packed in hay, <em className="text-mango-600 italic">never in a hurry.</em>
              </>
            }
          />
          <Reveal as="p" delay={200} className="max-w-xs text-sm leading-relaxed text-ink-500 md:text-right">
            {inSeason
              ? "Prices can move with the harvest. Message us to confirm today's rate and availability."
              : inSeason === false
                ? "Mangoes are seasonal. Message us about next season's box options and rates."
                : "Message us to confirm seasonal availability and current rates."}
          </Reveal>
        </div>

        <div className="mt-14 grid gap-5 md:grid-cols-3">
          {boxes.map((box, i) => (
            <Reveal
              key={box.name}
              as="article"
              delay={i * 110}
              className={cn(
                "group relative flex flex-col overflow-hidden rounded-[2rem] border p-8 transition-all duration-500 ease-out hover:-translate-y-1.5",
                box.highlight
                  ? "border-mango-200 bg-mango-100/70 hover:shadow-[0_30px_60px_-30px_rgba(220,127,6,0.45)]"
                  : "border-cream-300 bg-cream-50/80 hover:shadow-[0_30px_60px_-30px_rgba(28,23,18,0.25)]"
              )}
            >
              {/* soft organic highlight */}
              <span
                aria-hidden="true"
                className={cn(
                  "blob-shape pointer-events-none absolute -top-16 -right-16 size-44 transition-transform duration-700 ease-out group-hover:scale-125",
                  box.highlight ? "bg-mango-200/70" : "bg-cream-200"
                )}
              />

              <div className="relative flex items-start justify-between gap-4">
                <div>
                  <h3 className="font-display text-2xl text-ink-900">{box.name}</h3>
                  <p className="mt-1 text-[11px] font-medium tracking-[0.18em] text-ink-400 uppercase">
                    {box.count}
                  </p>
                </div>
                {box.highlight && (
                  <span className="rounded-full bg-ink-900 px-3 py-1 text-[10px] font-medium tracking-[0.16em] text-cream-50 uppercase">
                    Most loved
                  </span>
                )}
              </div>

              {inSeason ? (
                <p className="font-display relative mt-10 text-5xl font-light text-ink-900">
                  {box.price}
                  <span className="ml-2 font-sans text-xs tracking-wide text-ink-400">per box</span>
                </p>
              ) : (
                <p className="relative mt-10 text-sm font-medium text-ink-700">
                  {inSeason === false ? "Out of season · ask for next-season rates" : "Ask for the current rate"}
                </p>
              )}

              <p className="relative mt-5 flex-1 leading-relaxed text-ink-500">{box.note}</p>

              <div className="relative mt-8">
                <Button
                  href={whatsappLink(
                    inSeason
                      ? `Hi King of Fruits! I'm interested in the ${box.name} (${box.count}). Please confirm today's rate, availability and delivery timing.`
                      : `Hi King of Fruits! I'm interested in the ${box.name} (${box.count}) for the next mango season. Please let me know when rates and availability are confirmed.`
                  )}
                  variant="ghost"
                  arrow
                  className="text-sm"
                >
                  {inSeason ? "Check this box" : "Ask about this box"}
                </Button>
              </div>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
