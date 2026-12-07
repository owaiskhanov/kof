import { Reveal } from "./Reveal";

const PHOTO =
  "https://images.pexels.com/photos/16724967/pexels-photo-16724967.jpeg?auto=compress&cs=tinysrgb&w=1200";

const notes = [
  { label: "Origin", value: "Ratnagiri & Devgad" },
  { label: "Ripening", value: "Hay, 5–7 days" },
  { label: "Season", value: "March – June" },
];

export function Story() {
  return (
    <section className="relative overflow-hidden bg-cream-200/60 py-24 sm:py-32">
      <div
        aria-hidden="true"
        className="animate-drift pointer-events-none absolute -bottom-40 left-1/2 size-[30rem] -translate-x-1/2 rounded-full bg-mango-100/70 blur-3xl [animation-delay:-5s]"
      />

      <div className="relative mx-auto grid max-w-6xl items-center gap-14 px-6 lg:grid-cols-2 lg:gap-20">
        <Reveal className="relative mx-auto w-full max-w-md lg:max-w-none">
          <div className="animate-blob-slow relative aspect-[4/5] overflow-hidden bg-cream-300 sm:aspect-square">
            <img
              src={PHOTO}
              alt="Alphonso mango cut open, showing deep saffron flesh, resting on a wooden board with mango leaves"
              loading="lazy"
              className="size-full object-cover transition-transform duration-[1800ms] ease-out hover:scale-105"
            />
          </div>
          <div
            aria-hidden="true"
            className="animate-float-slow absolute -right-3 -bottom-4 rounded-full bg-cream-50 px-5 py-3 shadow-[0_18px_40px_-20px_rgba(28,23,18,0.35)] ring-1 ring-cream-300/80 sm:-right-6"
          >
            <p className="font-display text-sm text-ink-900 italic">"Cut it. Then smell the room."</p>
          </div>
        </Reveal>

        <div>
          <Reveal as="p" className="text-xs font-medium tracking-[0.22em] text-mango-700 uppercase">
            From the Konkan coast
          </Reveal>
          <Reveal
            as="blockquote"
            delay={80}
            className="font-display mt-5 text-3xl leading-[1.15] font-light text-ink-900 sm:text-4xl"
          >
            A good Alphonso isn't grown fast or ripened fast. It's grown on red laterite soil by
            the sea, picked a touch early, and left in hay until it's ready to tell you so.
          </Reveal>
          <Reveal as="p" delay={160} className="mt-6 leading-relaxed text-ink-500">
            We visit the orchards every season, buy by the crate and ripen everything ourselves at
            the Jogeshwari warehouse. No chemicals, no cold storage; just hay, patience and a daily
            sniff test.
          </Reveal>

          <Reveal as="dl" delay={240} className="mt-10 grid grid-cols-3 gap-6 border-t border-cream-400/60 pt-7">
            {notes.map((note) => (
              <div key={note.label}>
                <dt className="text-[11px] font-medium tracking-[0.18em] text-ink-400 uppercase">
                  {note.label}
                </dt>
                <dd className="font-display mt-1.5 text-base text-ink-900 sm:text-lg">{note.value}</dd>
              </div>
            ))}
          </Reveal>
        </div>
      </div>
    </section>
  );
}
