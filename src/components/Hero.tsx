import { useEffect, useState } from "react";
import { brand, whatsappLink } from "@/content";
import { Button } from "./Button";
import { LeafMark, WhatsAppIcon } from "./Icons";
import { RotatingBadge } from "./RotatingBadge";
import { KingLogo } from "./KingLogo";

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

export function Hero() {
  return (
    <section id="top" className="relative overflow-hidden pt-32 pb-16 sm:pt-40 md:pb-24 lg:pt-44">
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
        <div className="order-2 lg:order-1">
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
        </div>

        {/* Logo */}
        <div className="animate-fade-in order-1 mx-auto w-full max-w-[22rem] [animation-delay:150ms] sm:max-w-[28rem] lg:order-2 lg:max-w-[34rem]">
          <div className="relative aspect-square">
            <div
              aria-hidden="true"
              className="animate-blob absolute inset-[5%] bg-linear-to-br from-mango-100 via-cream-200 to-leaf-100"
            />
            <div
              aria-hidden="true"
              className="animate-blob-slow absolute inset-[16%] bg-[#1B5E20]/55 blur-2xl"
            />
            <div className="animate-float absolute inset-[3%]">
              <KingLogo
                size={390}
                variant="floating"
                animate={false}
                interactive3D
                responsive
                className="h-full w-full drop-shadow-[0_32px_40px_rgba(184,101,10,0.22)]"
              />
            </div>
            <RotatingBadge className="absolute top-[2%] left-0 sm:top-[4%] sm:left-[1%]" />
          </div>
        </div>
      </div>
    </section>
  );
}
