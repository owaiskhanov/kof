import { brand, steps, whatsappLink } from "@/content";
import { useCutoff } from "@/hooks/useCutoff";
import { Button } from "./Button";
import { WhatsAppIcon } from "./Icons";
import { Reveal } from "./Reveal";
import { SectionHeading } from "./SectionHeading";

const areas = [
  "Andheri",
  "Juhu",
  "Bandra",
  "Goregaon",
  "Malad",
  "Borivali",
  "Powai",
  "Dadar",
  "Colaba",
  "Thane",
  "Navi Mumbai",
];

export function Delivery() {
  const cutoff = useCutoff(14);

  return (
    <section id="delivery" className="relative scroll-mt-24 overflow-hidden bg-ink-900 py-24 text-cream-100 sm:py-32">
      {/* warm glow */}
      <div
        aria-hidden="true"
        className="animate-drift pointer-events-none absolute -top-56 right-[-10%] size-[40rem] rounded-full bg-mango-600/20 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="animate-drift pointer-events-none absolute -bottom-64 left-[-10%] size-[34rem] rounded-full bg-leaf-600/15 blur-3xl [animation-delay:-11s]"
      />

      <div className="relative mx-auto grid max-w-6xl gap-16 px-6 lg:grid-cols-[1fr_0.9fr] lg:gap-20">
        <div>
          <SectionHeading
            dark
            eyebrow="Same-day delivery"
            title={
              <>
                Same-day Alphonso delivery <em className="text-mango-400 italic">across Mumbai.</em>
              </>
            }
            lead="During the March to June season, order Hapus mangoes online in Mumbai. Orders placed before 2 pm qualify for same-day delivery to Andheri, Bandra, Juhu, Powai, Thane, Navi Mumbai, and more."
          />

          <ol className="mt-14 space-y-10">
            {steps.map((step, i) => (
              <Reveal as="li" key={step.title} delay={i * 120} className="relative flex gap-6">
                <div className="flex flex-col items-center">
                  <span className="font-display grid size-11 shrink-0 place-items-center rounded-full border border-cream-100/15 text-sm text-mango-400 italic">
                    0{i + 1}
                  </span>
                  {i < steps.length - 1 && (
                    <span className="mt-3 w-px flex-1 bg-linear-to-b from-cream-100/20 to-transparent" />
                  )}
                </div>
                <div className="pb-2">
                  <h3 className="font-display text-2xl text-cream-50">{step.title}</h3>
                  <p className="mt-2 max-w-md leading-relaxed text-cream-300/75">{step.body}</p>
                </div>
              </Reveal>
            ))}
          </ol>
        </div>

        <Reveal delay={200} className="lg:pt-10">
          <div className="relative overflow-hidden rounded-[2.25rem] border border-cream-100/10 bg-cream-100/5 p-8 backdrop-blur-sm sm:p-10">
            <span
              aria-hidden="true"
              className="blob-shape animate-blob-slow pointer-events-none absolute -top-20 -right-20 size-56 bg-mango-500/20 blur-xl"
            />

            <p className="text-[11px] font-medium tracking-[0.2em] text-cream-300/70 uppercase">
              In-season cutoff
            </p>
            <p className="font-display mt-3 text-5xl font-light text-cream-50 sm:text-6xl">
              Order by <span className="text-mango-400">{brand.orderCutoff}</span>
            </p>

            <div className="mt-6 flex items-center gap-3 rounded-full border border-cream-100/10 bg-ink-800/60 py-2.5 pr-5 pl-3 text-sm text-cream-200">
              <span className="relative flex size-2.5 shrink-0">
                <span
                  className={`animate-ping-soft absolute inline-flex size-full rounded-full ${
                    cutoff?.beforeCutoff ? "bg-leaf-300" : cutoff ? "bg-mango-400" : "bg-cream-300"
                  }`}
                />
                <span
                  className={`relative inline-flex size-2.5 rounded-full ${
                    cutoff?.beforeCutoff ? "bg-leaf-300" : cutoff ? "bg-mango-400" : "bg-cream-300"
                  }`}
                />
              </span>
              {cutoff ? (
                cutoff.beforeCutoff ? (
                  <span>
                    <span className="font-medium text-cream-50">{cutoff.label}</span> left for delivery today
                  </span>
                ) : (
                  <span>Cutoff passed. Order now for first thing tomorrow.</span>
                )
              ) : (
                <span>During mango season, orders before {brand.orderCutoff} IST qualify for same-day delivery.</span>
              )}
            </div>

            <div className="mt-8 border-t border-cream-100/10 pt-7">
              <p className="text-[11px] font-medium tracking-[0.2em] text-cream-300/70 uppercase">
                We deliver across
              </p>
              <ul className="mt-4 flex flex-wrap gap-x-5 gap-y-2 text-sm text-cream-200/90">
                {areas.map((area) => (
                  <li key={area} className="flex items-center gap-2">
                    <span className="size-1 rounded-full bg-mango-400" />
                    {area}
                  </li>
                ))}
                <li className="text-cream-300/60 italic">…and everywhere in between</li>
              </ul>
            </div>

            <div className="mt-9">
              <Button
                href={whatsappLink()}
                icon={<WhatsAppIcon />}
                className="w-full bg-mango-500 text-ink-900 hover:bg-cream-50 hover:text-ink-900 sm:w-auto"
              >
                Place an order
              </Button>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
