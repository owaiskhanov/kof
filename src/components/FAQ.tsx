import { faqs } from "@/content";
import { Reveal } from "./Reveal";

const faqStructuredData = {
  "@context": "https://schema.org",
  "@type": "FAQPage",
  mainEntity: faqs.map(({ question, answer }) => ({
    "@type": "Question",
    name: question,
    acceptedAnswer: {
      "@type": "Answer",
      text: answer,
    },
  })),
};

export function FAQ() {
  return (
    <section id="faq" className="relative scroll-mt-24 py-24 sm:py-32">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqStructuredData) }}
      />
      <div className="mx-auto max-w-4xl px-6">
        <div className="mx-auto max-w-2xl text-center">
          <p className="text-[11px] font-medium tracking-[0.2em] text-mango-700 uppercase">
            Alphonso mango delivery in Mumbai
          </p>
          <h2 className="font-display mt-4 text-4xl leading-tight font-light text-ink-900 sm:text-5xl">
            Hapus mango <em className="text-mango-600 italic">FAQs.</em>
          </h2>
          <p className="mt-5 leading-relaxed text-ink-500">
            Answers about ordering Alphonso mangoes, delivery areas, box sizes, and our Jogeshwari
            West warehouse.
          </p>
        </div>

        <div className="mt-12 space-y-3">
          {faqs.map(({ question, answer }, index) => (
            <Reveal key={question} delay={index * 50}>
              <details className="group rounded-2xl border border-cream-300 bg-cream-50/80 px-6 py-5 open:bg-white">
                <summary className="font-display flex cursor-pointer list-none items-center justify-between gap-4 text-lg text-ink-900 marker:hidden [&::-webkit-details-marker]:hidden">
                  <span>{question}</span>
                  <span aria-hidden="true" className="text-xl text-mango-700 transition-transform group-open:rotate-45">
                    +
                  </span>
                </summary>
                <p className="mt-4 max-w-3xl leading-relaxed text-ink-500">{answer}</p>
              </details>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
