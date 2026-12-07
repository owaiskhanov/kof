import { brand, whatsappLink } from "@/content";
import { Button } from "./Button";
import { ClockIcon, PhoneIcon, PinIcon, WhatsAppIcon } from "./Icons";
import { Reveal } from "./Reveal";
import { SectionHeading } from "./SectionHeading";

export function Visit() {
  return (
    <section id="visit" className="relative scroll-mt-24 py-24 sm:py-32">
      <div className="mx-auto max-w-6xl px-6">
        <SectionHeading
          align="center"
          eyebrow="Visit the store"
          title={
            <>
              Or come and <em className="text-mango-600 italic">pick your own.</em>
            </>
          }
          lead="We're in Jogeshwari, and the shutters are up every day of the season. Smell them, squeeze them gently, take home the ones you like."
        />

        <Reveal delay={160} className="mt-14">
          <div className="grid overflow-hidden rounded-[2.25rem] border border-cream-300 bg-cream-50/80 lg:grid-cols-[0.9fr_1.1fr]">
            {/* Details */}
            <div className="flex flex-col justify-between gap-10 p-8 sm:p-10">
              <div className="space-y-8">
                <div className="flex gap-4">
                  <span className="grid size-10 shrink-0 place-items-center rounded-full bg-mango-100 text-mango-700">
                    <PinIcon className="size-5" />
                  </span>
                  <div>
                    <p className="text-[11px] font-medium tracking-[0.18em] text-ink-400 uppercase">
                      Address
                    </p>
                    <address className="font-display mt-1.5 text-lg leading-snug text-ink-900 not-italic">
                      {brand.addressLines.map((line) => (
                        <span key={line} className="block">
                          {line}
                        </span>
                      ))}
                    </address>
                  </div>
                </div>

                <div className="flex gap-4">
                  <span className="grid size-10 shrink-0 place-items-center rounded-full bg-leaf-100 text-leaf-700">
                    <ClockIcon className="size-5" />
                  </span>
                  <div className="flex-1">
                    <p className="text-[11px] font-medium tracking-[0.18em] text-ink-400 uppercase">
                      Hours
                    </p>
                    <dl className="mt-1.5 space-y-1">
                      {brand.hours.map((h) => (
                        <div key={h.days} className="flex items-baseline justify-between gap-6 text-ink-900">
                          <dt className="font-display text-lg">{h.days}</dt>
                          <dd className="text-sm text-ink-500 tabular-nums">{h.time}</dd>
                        </div>
                      ))}
                    </dl>
                  </div>
                </div>

                <div className="flex gap-4">
                  <span className="grid size-10 shrink-0 place-items-center rounded-full bg-cream-200 text-ink-700">
                    <PhoneIcon className="size-5" />
                  </span>
                  <div>
                    <p className="text-[11px] font-medium tracking-[0.18em] text-ink-400 uppercase">
                      Call or message
                    </p>
                    <a
                      href={brand.phoneHref}
                      className="font-display mt-1.5 block text-lg text-ink-900 transition-colors hover:text-mango-700"
                    >
                      {brand.phoneDisplay}
                    </a>
                  </div>
                </div>
              </div>

              <div className="flex flex-wrap gap-3">
                <Button href={brand.mapsUrl} variant="secondary" size="md" arrow>
                  Get directions
                </Button>
                <Button href={whatsappLink()} size="md" icon={<WhatsAppIcon />}>
                  WhatsApp us
                </Button>
              </div>
            </div>

            {/* Map — toned down to feel like paper */}
            <div className="relative min-h-[20rem] overflow-hidden bg-cream-200 lg:min-h-full">
              {/* Decorative fallback — visible until the map loads (or if it can't) */}
              <div aria-hidden="true" className="absolute inset-0 grid place-items-center">
                <span className="blob-shape animate-blob absolute size-72 bg-mango-100/80 blur-2xl" />
                <span className="relative grid place-items-center">
                  <span className="animate-ping-soft absolute size-16 rounded-full bg-mango-300/60" />
                  <span className="relative grid size-14 place-items-center rounded-full bg-cream-50 text-mango-600 shadow-[0_14px_30px_-14px_rgba(184,101,10,0.5)] ring-1 ring-cream-300">
                    <PinIcon className="size-6" />
                  </span>
                </span>
                <p className="font-display absolute bottom-16 text-lg text-ink-500 italic sm:bottom-20">
                  Jogeshwari, Mumbai
                </p>
              </div>
              <iframe
                title="Map of King of Fruits, Jogeshwari, Mumbai"
                src={brand.mapEmbedUrl}
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
                allowFullScreen
                className="absolute inset-0 size-full border-0 grayscale-[0.9] sepia-[0.25] contrast-[0.92] brightness-[1.04] transition-[filter] duration-700 hover:grayscale-[0.3] hover:sepia-0"
              />
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 bg-linear-to-r from-cream-50/80 via-transparent to-transparent lg:from-cream-50/60"
              />
              <a
                href={brand.mapsUrl}
                target="_blank"
                rel="noreferrer"
                className="absolute bottom-5 left-5 inline-flex items-center gap-2 rounded-full bg-cream-50/90 px-4 py-2 text-xs font-medium text-ink-900 shadow-sm ring-1 ring-cream-300 backdrop-blur-sm transition-colors hover:bg-ink-900 hover:text-cream-50"
              >
                <PinIcon className="size-3.5" />
                Jogeshwari, Mumbai
              </a>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
