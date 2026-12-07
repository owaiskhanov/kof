import { features } from "@/content";
import { Reveal } from "./Reveal";
import { SectionHeading } from "./SectionHeading";

export function Features() {
  return (
    <section id="why" className="relative scroll-mt-24 py-24 sm:py-32">
      <div className="mx-auto max-w-6xl px-6">
        <SectionHeading
          eyebrow="Why Alphonso"
          title={
            <>
              There's a reason it's called{" "}
              <em className="text-mango-600 italic whitespace-nowrap">the king.</em>
            </>
          }
          lead="Saffron flesh, no fibre, and a fragrance that fills the room before you've cut it open. We only sell Alphonso — and only when it's at its best."
        />

        <div className="mt-16 grid gap-12 md:grid-cols-3 md:gap-10">
          {features.map((feature, i) => (
            <Reveal
              key={feature.title}
              as="article"
              delay={i * 120}
              className="group border-t border-cream-300 pt-7"
            >
              <span className="font-display text-sm text-mango-600 italic">0{i + 1}</span>
              <h3 className="font-display mt-4 text-2xl leading-snug text-ink-900">{feature.title}</h3>
              <p className="mt-3 leading-relaxed text-ink-500">{feature.body}</p>
              <span className="mt-6 block h-px w-10 origin-left bg-mango-400 transition-transform duration-700 ease-out group-hover:scale-x-[2.4]" />
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
