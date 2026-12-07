import { useEffect, useState } from "react";
import { cn } from "@/utils/cn";
import { whatsappLink } from "@/content";
import { WhatsAppIcon } from "./Icons";

/** Small, quiet WhatsApp shortcut that appears once the visitor scrolls past the hero. */
export function FloatingWhatsApp() {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const onScroll = () => setVisible(window.scrollY > window.innerHeight * 0.7);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <a
      href={whatsappLink()}
      target="_blank"
      rel="noreferrer"
      aria-label="Order on WhatsApp"
      className={cn(
        "fixed right-5 bottom-5 z-40 grid size-13 place-items-center rounded-full bg-ink-900 text-cream-50 shadow-[0_18px_40px_-14px_rgba(28,23,18,0.55)] transition-all duration-500 ease-out hover:scale-105 hover:bg-mango-600 sm:right-7 sm:bottom-7",
        visible ? "translate-y-0 opacity-100" : "pointer-events-none translate-y-4 opacity-0"
      )}
    >
      <WhatsAppIcon className="size-5.5" />
    </a>
  );
}
