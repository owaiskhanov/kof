import { motion } from "framer-motion";
import { ArrowUp, BadgeCheck, MapPin, MessageCircle, Phone, Store, Truck } from "lucide-react";
import { BUSINESS, whatsappLink } from "../data/business";
import { KingLogo } from "./KingLogo";
import { Reveal } from "./Motion3D";

interface FooterProps {
  onOpenReserve: () => void;
}

export function Footer({ onOpenReserve }: FooterProps) {
  return (
    <footer className="relative overflow-hidden bg-[#121611] px-5 pb-28 pt-14 text-[#FAF7F2] sm:px-8 sm:pb-16 sm:pt-16 lg:pb-10">
      <div className="relative mx-auto w-full max-w-none">
        <div className="grid gap-10 border-b border-white/10 pb-10 sm:gap-12 md:grid-cols-12 md:pb-12">
          <Reveal className="space-y-5 md:col-span-5">
            <a href="/#top" className="flex items-center gap-3">
              <KingLogo size={44} />
              <span className="font-serif text-[22px] text-white sm:text-[23px]">King of Fruits</span>
            </a>
            <p className="max-w-sm text-[13.5px] leading-[1.7] text-[#AFB8A8]">
              Seasonal Ratnagiri and Devgad Alphonso (Hapus) mangoes from Jogeshwari West, Mumbai. Availability and rates are confirmed personally.
            </p>
            <div className="flex flex-wrap gap-2.5">
              <a href={whatsappLink("Hi King of Fruits, please tell me about this season's Alphonso mangoes and delivery to my Mumbai PIN code.")} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 rounded-full bg-[#F59E0B] px-4 py-2.5 text-[12.5px] font-semibold text-[#121611]"><MessageCircle className="h-4 w-4" />WhatsApp</a>
              <a href={`tel:${BUSINESS.telephone}`} className="inline-flex items-center gap-2 rounded-full border border-white/20 px-4 py-2.5 text-[12.5px] text-white"><Phone className="h-4 w-4" />{BUSINESS.phoneDisplay}</a>
            </div>
          </Reveal>

          <Reveal delay={0.08} className="space-y-3 md:col-span-4">
            <h2 className="flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.15em] text-[#F59E0B]"><Store className="h-4 w-4" />Our Mumbai location</h2>
            <address className="max-w-xs text-[13px] leading-relaxed text-[#D2D9CB] not-italic">
              {BUSINESS.name}<br />{BUSINESS.fullAddress}
            </address>
            <p className="text-[12px] text-[#AFB8A8]">Call or message before visiting to confirm stock and hours.</p>
            <a href={BUSINESS.mapsUrl} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1.5 text-[12.5px] text-[#F6C768] underline underline-offset-4"><MapPin className="h-3.5 w-3.5" />View directions</a>
          </Reveal>

          <Reveal delay={0.16} className="space-y-3 md:col-span-3">
            <h2 className="flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.15em] text-[#F59E0B]"><Truck className="h-4 w-4" />Explore</h2>
            <nav aria-label="Footer" className="flex flex-col items-start gap-2.5 text-[13px] text-[#CDD5C8]">
              <a href="/#harvest" className="hover:text-white">Alphonso mango boxes</a>
              <a href="/delivery-areas/" className="hover:text-white">Mumbai delivery areas</a>
              <a href="/replacement-policy/" className="hover:text-white">Replacement policy</a>
              <a href="/jogeshwari-west/" className="hover:text-white">Jogeshwari West address</a>
              <a href="/blog/" className="hover:text-white">Local ordering guides</a>
              <button type="button" onClick={onOpenReserve} className="mt-1 cursor-pointer text-[#F6C768] hover:underline">Ask about a box</button>
            </nav>
          </Reveal>
        </div>

        {/* FSSAI licence — the one piece of compliance detail we always show */}
        <div className="flex flex-col gap-4 border-b border-white/10 py-7 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-3">
            <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-[#F59E0B]/35 bg-[#F59E0B]/10">
              <BadgeCheck className="h-5 w-5 text-[#F59E0B]" />
            </span>
            <div>
              <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-[#9BA596]">FSSAI Licence No.</p>
              <p className="mt-0.5 font-mono text-[15px] tracking-[0.06em] text-white">11526005000077</p>
            </div>
          </div>
          <a
            href="https://foscos.fssai.gov.in/consumereducation/search"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex w-fit items-center gap-1.5 rounded-full border border-white/15 px-4 py-2 text-[12px] text-[#CDD5C8] transition-colors hover:border-white/35 hover:text-white"
          >
            Verify on FSSAI FoSCoS
          </a>
        </div>

        <div className="flex flex-col gap-3 pt-7 font-mono text-[11px] text-[#9BA596] sm:flex-row sm:items-center sm:justify-between">
          <p>© {new Date().getFullYear()} King of Fruits · Jogeshwari West, Mumbai 400102</p>
          <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
            <span>Same-day in season, subject to confirmation</span>
            <motion.a href="/#top" whileHover={{ y: -2 }} className="inline-flex items-center gap-1 text-[#D4DDCF]">Top <ArrowUp className="h-3.5 w-3.5" /></motion.a>
          </div>
        </div>
      </div>
    </footer>
  );
}
