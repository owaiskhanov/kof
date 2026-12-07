import { useEffect, useState } from "react";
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

export function Hero() {
  return (
    <section id="top" className="relative overflow-hidden pt-32 pb-16 sm:pt-40 md:pb-24 lg:pt-44">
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

        {/* Product image */}
        <div className="animate-fade-in order-1 mx-auto w-full max-w-[22rem] [animation-delay:150ms] sm:max-w-[28rem] lg:order-2 lg:max-w-[34rem]">
          <div className="relative isolate aspect-[3/2]">
            <div
              aria-hidden="true"
              className="animate-blob absolute inset-[12%] -z-10 rounded-[48%] bg-linear-to-br from-mango-100/80 via-cream-200/75 to-leaf-100/80 blur-sm"
            />
            <picture className="block h-full w-full">
              <source
                type="image/webp"
                srcSet="/premium-mango-box-768.webp 768w, /premium-mango-box-1200.webp 1200w, /premium-mango-box-1536.webp 1536w"
                sizes="(min-width: 1024px) 544px, (min-width: 640px) 448px, calc(100vw - 3rem)"
              />
              <img
                src="/premium-mango-box-cutout.png"
                alt="Premium King of Fruits mango box with fresh Alphonso mangoes"
                width={1536}
                height={1024}
                fetchPriority="high"
                decoding="async"
                className="h-full w-full object-contain drop-shadow-[0_28px_28px_rgba(89,54,18,0.2)]"
              />
            </picture>
          </div>
        </div>
      </div>
    </section>
  );
}
