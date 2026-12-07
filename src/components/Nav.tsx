import { useEffect, useState } from "react";
import { cn } from "@/utils/cn";
import { brand, navLinks, whatsappLink } from "@/content";
import { Button } from "./Button";
import { MenuIcon, WhatsAppIcon } from "./Icons";
const logo = "/king-of-fruits-logo.webp";

export function Nav() {
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  return (
    <header
      className={cn(
        "animate-fade-in fixed inset-x-0 top-0 z-50 transition-[background-color,box-shadow,padding,backdrop-filter] duration-500",
        scrolled || open
          ? "bg-cream-100/85 py-3 shadow-[0_1px_0_0_rgba(217,203,176,0.6)] backdrop-blur-md"
          : "bg-transparent py-5"
      )}
    >
      <div className="mx-auto flex max-w-6xl items-center justify-between px-6">
        <a href="/" className="group flex items-center gap-3" aria-label={`${brand.name}, home`}>
          <img
            src={logo}
            alt=""
            width={1200}
            height={1100}
            className="h-8 w-auto transition-transform duration-500 ease-out group-hover:-rotate-6"
          />
          <span className="font-display text-[1.15rem] leading-none text-ink-900">
            King <span className="text-ink-400 italic">of</span> Fruits
          </span>
        </a>

        <nav className="hidden items-center gap-9 md:flex" aria-label="Primary">
          {navLinks.map((link) => (
            <a
              key={link.href}
              href={`/${link.href}`}
              className="relative text-sm text-ink-500 transition-colors duration-300 after:absolute after:-bottom-1 after:left-0 after:h-px after:w-full after:origin-right after:scale-x-0 after:bg-mango-600 after:transition-transform after:duration-300 after:ease-out hover:text-ink-900 hover:after:origin-left hover:after:scale-x-100"
            >
              {link.label}
            </a>
          ))}
        </nav>

        <div className="flex items-center gap-2">
          <Button
            href={whatsappLink()}
            size="md"
            icon={<WhatsAppIcon />}
            className="hidden sm:inline-flex"
          >
            Order on WhatsApp
          </Button>
          <button
            type="button"
            onClick={() => setOpen((v) => !v)}
            aria-expanded={open}
            aria-controls="mobile-menu"
            aria-label={open ? "Close menu" : "Open menu"}
            className="grid size-10 place-items-center rounded-full text-ink-900 transition-colors hover:bg-cream-200/80 md:hidden"
          >
            <MenuIcon open={open} className="size-5" />
          </button>
        </div>
      </div>

      {/* Mobile menu */}
      <div
        id="mobile-menu"
        className={cn(
          "grid overflow-hidden transition-[grid-template-rows,opacity] duration-500 ease-out md:hidden",
          open ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0"
        )}
      >
        <div className="min-h-0">
          <nav className="mx-auto flex max-w-6xl flex-col gap-1 px-6 pt-4 pb-6" aria-label="Mobile">
            {navLinks.map((link, i) => (
              <a
                key={link.href}
                href={`/${link.href}`}
                onClick={() => setOpen(false)}
                style={{ transitionDelay: open ? `${80 + i * 50}ms` : "0ms" }}
                className={cn(
                  "font-display border-b border-cream-300/70 py-3 text-2xl text-ink-900 transition-all duration-500",
                  open ? "translate-y-0 opacity-100" : "translate-y-2 opacity-0"
                )}
              >
                {link.label}
              </a>
            ))}
            <Button href={whatsappLink()} icon={<WhatsAppIcon />} className="mt-5 sm:hidden">
              Order on WhatsApp
            </Button>
          </nav>
        </div>
      </div>
    </header>
  );
}
