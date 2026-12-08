import React, { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  MapPin,
  Menu,
  MessageCircle,
  Phone,
  ShieldCheck,
  ShoppingBag,
  X,
} from "lucide-react";
import { KingLogo } from "./KingLogo";
import { BUSINESS, whatsappLink } from "../data/business";

interface NavbarProps {
  cartCount: number;
  onOpenDrawer: () => void;
  onMobileMenuChange?: (open: boolean) => void;
}

const LINKS = [
  { href: "/#harvest", label: "Harvest" },
  { href: "/delivery-areas/", label: "Delivery areas" },
  { href: "/replacement-policy/", label: "Replacement policy" },
  { href: "/jogeshwari-west/", label: "Find us" },
  { href: "/blog/", label: "Local guides" },
];

export const Navbar: React.FC<NavbarProps> = ({
  cartCount,
  onOpenDrawer,
  onMobileMenuChange,
}) => {
  const [menuOpen, setMenuOpen] = useState(false);

  const setOpen = (next: boolean) => {
    setMenuOpen(next);
    onMobileMenuChange?.(next);
  };

  useEffect(() => {
    if (!menuOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [menuOpen]);

  return (
    <>
      <motion.header
        initial={{ y: -90, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
        className="sticky top-0 z-40 border-b border-[#182016]/[0.08] bg-[#FAF7F2]/92 backdrop-blur-md"
      >
        <div className="mx-auto flex h-[64px] w-full max-w-none items-center justify-between gap-2 px-4 sm:h-20 sm:px-8 xl:px-12 2xl:px-16">
          {/* Brand — logo flips like a coin on hover */}
          <a
            href="/#top"
            className="kof-coin-wrap flex min-w-0 items-center gap-2 sm:gap-3.5"
          >
            <div className="kof-coin shrink-0">
              <KingLogo
                size={34}
                className="sm:!h-[42px] sm:!w-[42px]"
                variant="floating"
              />
            </div>
            <div className="flex min-w-0 flex-col">
              <span className="whitespace-nowrap font-serif text-[17px] font-normal leading-tight tracking-[-0.015em] text-[#182016] sm:text-[22px]">
                King of Fruits
              </span>
              <span className="whitespace-nowrap font-mono text-[7.5px] uppercase tracking-[0.1em] text-[#666F60] sm:text-[10px] sm:tracking-[0.16em]">
                Jogeshwari West · Mumbai
              </span>
            </div>
          </a>

          {/* Desktop Navigation */}
          <nav
            aria-label="Primary"
            className="hidden items-center gap-6 whitespace-nowrap text-[13px] text-[#4C5547] lg:flex"
          >
            {LINKS.map((link) => (
              <a key={link.href} href={link.href} className="kof-link">
                {link.label}
              </a>
            ))}
          </nav>

          {/* Right Actions */}
          <div className="flex shrink-0 items-center gap-2 sm:gap-2.5">
            <a
              href={`tel:${BUSINESS.telephone}`}
              aria-label={`Call King of Fruits at ${BUSINESS.phoneDisplay}`}
              className="hidden items-center gap-1.5 whitespace-nowrap text-[12px] font-medium text-[#273B28] hover:text-[#B45309] xl:inline-flex"
            >
              <Phone className="h-3.5 w-3.5" />
              <span>{BUSINESS.phoneDisplay}</span>
            </a>

            <motion.button
              type="button"
              onClick={onOpenDrawer}
              whileHover={{ scale: 1.04 }}
              whileTap={{ scale: 0.95 }}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-full bg-[#182016] px-3.5 py-2 text-[12.5px] font-medium text-[#FAF7F2] shadow-xs transition-colors hover:bg-[#273324] sm:gap-2 sm:px-4 sm:text-[13.5px]"
            >
              <ShoppingBag className="h-3.5 w-3.5 text-[#F59E0B]" />
              <span>Enquire</span>
              <AnimatePresence mode="popLayout">
                {cartCount > 0 && (
                  <motion.span
                    key={cartCount}
                    initial={{ scale: 0.3, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    exit={{ scale: 0.3, opacity: 0 }}
                    transition={{ type: "spring", stiffness: 500, damping: 22 }}
                    className="ml-0.5 inline-flex h-[19px] min-w-[19px] items-center justify-center rounded-full bg-[#F59E0B] px-1 font-mono text-[10.5px] font-semibold text-[#182016]"
                  >
                    {cartCount}
                  </motion.span>
                )}
              </AnimatePresence>
            </motion.button>

            {/* Mobile Hamburger Menu Toggle (< 1024px) */}
            <button
              type="button"
              onClick={() => setOpen(!menuOpen)}
              aria-expanded={menuOpen}
              aria-controls="mobile-nav-drawer"
              aria-label={menuOpen ? "Close navigation menu" : "Open navigation menu"}
              className="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-[#182016]/15 bg-[#FAF7F2] text-[#182016] transition-colors hover:bg-[#F2ECE1] lg:hidden"
            >
              {menuOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
            </button>
          </div>
        </div>
      </motion.header>

      {/* Mobile Navigation Drawer (< 1024px) */}
      <AnimatePresence>
        {menuOpen && (
          <div
            id="mobile-nav-drawer"
            role="dialog"
            aria-modal="true"
            aria-label="Mobile navigation"
            className="fixed inset-0 z-50 flex justify-end lg:hidden"
          >
            <motion.button
              type="button"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setOpen(false)}
              aria-label="Close navigation menu"
              className="fixed inset-0 cursor-default bg-[#0E120D]/55 backdrop-blur-xs"
            />

            <motion.div
              initial={{ x: "100%" }}
              animate={{ x: 0 }}
              exit={{ x: "100%" }}
              transition={{ type: "spring", stiffness: 320, damping: 32 }}
              className="relative z-10 flex h-full w-[min(86vw,340px)] flex-col justify-between overflow-y-auto border-l border-[#182016]/10 bg-[#FAF7F2] shadow-2xl"
            >
              <div>
                {/* Drawer Header */}
                <div className="flex items-center justify-between border-b border-[#182016]/[0.08] px-5 py-4">
                  <div className="flex items-center gap-2.5">
                    <KingLogo size={32} variant="floating" />
                    <div>
                      <p className="font-serif text-[18px] leading-none text-[#182016]">
                        King of Fruits
                      </p>
                      <p className="mt-1 font-mono text-[9px] uppercase tracking-[0.14em] text-[#666F60]">
                        Jogeshwari West · 400102
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => setOpen(false)}
                    aria-label="Close menu"
                    className="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-[#182016]/12 text-[#182016] hover:bg-[#F2ECE1]"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>

                {/* Navigation Links */}
                <nav aria-label="Mobile" className="divide-y divide-[#182016]/[0.07] px-5 py-2">
                  {LINKS.map((link) => (
                    <a
                      key={link.href}
                      href={link.href}
                      onClick={() => setOpen(false)}
                      className="flex items-center justify-between py-3.5 text-[15px] font-medium text-[#182016] transition-colors hover:text-[#B45309]"
                    >
                      <span>{link.label}</span>
                      {link.href === "/replacement-policy/" && (
                        <span className="inline-flex items-center gap-1 rounded-full bg-[#EBF2EB] px-2.5 py-0.5 font-mono text-[10px] text-[#1E3A1E]">
                          <ShieldCheck className="h-3 w-3" />
                          Promise
                        </span>
                      )}
                    </a>
                  ))}
                </nav>

                {/* Direct Contact CTAs */}
                <div className="space-y-2.5 px-5 pt-4">
                  <a
                    href={whatsappLink(
                      "Hi King of Fruits, I would like to enquire about Alphonso mangoes and Mumbai delivery."
                    )}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={() => setOpen(false)}
                    className="flex w-full items-center justify-center gap-2 rounded-full bg-[#182016] px-4 py-3 text-[13.5px] font-medium text-[#FAF7F2]"
                  >
                    <MessageCircle className="h-4 w-4 text-[#F59E0B]" />
                    <span>WhatsApp King of Fruits</span>
                  </a>

                  <a
                    href={`tel:${BUSINESS.telephone}`}
                    onClick={() => setOpen(false)}
                    className="flex w-full items-center justify-center gap-2 rounded-full border border-[#182016]/20 bg-white px-4 py-3 text-[13.5px] font-medium text-[#182016]"
                  >
                    <Phone className="h-4 w-4 text-[#1E3A1E]" />
                    <span>Call {BUSINESS.phoneDisplay}</span>
                  </a>
                </div>
              </div>

              {/* Location Footer inside Drawer */}
              <div className="mt-6 border-t border-[#182016]/[0.08] bg-[#F2ECE1]/70 px-5 py-4">
                <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-[#B45309]">
                  Jogeshwari West Location
                </p>
                <p className="mt-1.5 flex items-start gap-2 text-[12px] leading-relaxed text-[#4C5547]">
                  <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#B45309]" />
                  <span>{BUSINESS.fullAddress}</span>
                </p>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </>
  );
};
