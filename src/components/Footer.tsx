import { brand, navLinks, whatsappLink } from "@/content";
import { LeafMark } from "./Icons";
const logo = "/king-of-fruits-logo.webp";

export function Footer() {
  return (
    <footer className="relative border-t border-cream-300/80 pt-16 pb-10">
      <div className="mx-auto max-w-6xl px-6">
        <div className="flex flex-col gap-12 md:flex-row md:items-start md:justify-between">
          <div className="max-w-sm">
            <a href="/" className="inline-flex items-center gap-3">
              <img src={logo} alt="" width={1200} height={1100} className="h-9 w-auto" />
              <span className="font-display text-xl text-ink-900">
                King <span className="text-ink-400 italic">of</span> Fruits
              </span>
            </a>
            <p className="mt-5 leading-relaxed text-ink-500">
              Hand-picked Alphonso (Hapus) mangoes from Ratnagiri and Devgad, naturally ripened in hay
              and delivered across Mumbai from Jogeshwari West.
            </p>
          </div>

          <div className="grid grid-cols-2 gap-10 sm:gap-20">
            <div>
              <p className="text-[11px] font-medium tracking-[0.2em] text-ink-400 uppercase">Explore</p>
              <ul className="mt-4 space-y-2.5">
                {navLinks.map((link) => (
                  <li key={link.href}>
                    <a href={`/${link.href}`} className="text-ink-700 transition-colors hover:text-mango-700">
                      {link.label}
                    </a>
                  </li>
                ))}
                <li>
                  <a href="/blog/" className="text-ink-700 transition-colors hover:text-mango-700">
                    Blog
                  </a>
                </li>
              </ul>
            </div>
            <div>
              <p className="text-[11px] font-medium tracking-[0.2em] text-ink-400 uppercase">Reach us</p>
              <ul className="mt-4 space-y-2.5">
                <li>
                  <a
                    href={whatsappLink()}
                    target="_blank"
                    rel="noreferrer"
                    className="text-ink-700 transition-colors hover:text-mango-700"
                  >
                    WhatsApp
                  </a>
                </li>
                <li>
                  <a href={brand.phoneHref} className="text-ink-700 transition-colors hover:text-mango-700">
                    {brand.phoneDisplay}
                  </a>
                </li>
                <li>
                  <a
                    href={`mailto:${brand.email}`}
                    className="text-ink-700 transition-colors hover:text-mango-700"
                  >
                    {brand.email}
                  </a>
                </li>
              </ul>
            </div>
          </div>
        </div>

        <div className="hairline mt-14 h-px w-full" />

        <div className="flex flex-col items-center justify-between gap-4 pt-7 text-xs text-ink-400 sm:flex-row">
          <p>
            © {brand.name}. {brand.area}.
          </p>
          <p className="flex items-center gap-2">
            Season runs March to June
            <LeafMark className="size-3.5 text-leaf-500" />
          </p>
        </div>
      </div>
    </footer>
  );
}
