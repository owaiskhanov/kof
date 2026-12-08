import { motion } from "framer-motion";
import { ArrowUp, MapPin, MessageCircle, Phone, Store, Truck } from "lucide-react";
import { BUSINESS, whatsappLink } from "../data/business";
import { KingLogo } from "./KingLogo";
import { Reveal } from "./Motion3D";

interface FooterProps {
  onOpenReserve: () => void;
}

export function Footer({ onOpenReserve }: FooterProps) {
  return (
    <footer className="relative overflow-hidden bg-[#121611] px-5 pb-24 pt-12 text-[#FAF7F2] sm:px-8 lg:pb-10">
      <div className="relative mx-auto w-full max-w-none">
        <div className="grid gap-9 border-b border-white/10 pb-10 md:grid-cols-12">
          <Reveal className="space-y-4 md:col-span-5">
            <a href="/#top" className="flex items-center gap-3">
              <KingLogo size={48} />
              <span className="font-serif text-[23px] text-white">King of Fruits</span>
            </a>
            <p className="max-w-sm text-[13.5px] leading-[1.7] text-[#AFB8A8]">
              Seasonal Ratnagiri and Devgad Alphonso (Hapus) mangoes. Based in Jogeshwari West, with delivery enquiries across Mumbai. Availability and rates are confirmed personally.
            </p>
            <div className="flex flex-wrap gap-2.5">
              <a href={whatsappLink("Hi King of Fruits, please tell me about this season's Alphonso mangoes and delivery to my Mumbai PIN code.")} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 rounded-full bg-[#F59E0B] px-4 py-2 text-[12.5px] font-semibold text-[#121611]"><MessageCircle className="h-4 w-4" />Message on WhatsApp</a>
              <a href={`tel:${BUSINESS.telephone}`} className="inline-flex items-center gap-2 rounded-full border border-white/20 px-4 py-2 text-[12.5px] text-white"><Phone className="h-4 w-4" />{BUSINESS.phoneDisplay}</a>
            </div>
          </Reveal>

          <Reveal delay={0.08} className="space-y-3 md:col-span-4">
            <h2 className="flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.15em] text-[#F59E0B]"><Store className="h-4 w-4" />Our only Mumbai location</h2>
            <address className="max-w-xs text-[13px] leading-relaxed text-[#D2D9CB] not-italic">
              {BUSINESS.name}<br />{BUSINESS.fullAddress}
            </address>
            <p className="text-[12px] text-[#AFB8A8]">Please call or message before visiting to confirm availability and hours.</p>
            <a href={BUSINESS.mapsUrl} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1.5 text-[12.5px] text-[#F6C768] underline underline-offset-4"><MapPin className="h-3.5 w-3.5" />View directions</a>
          </Reveal>

          <Reveal delay={0.16} className="space-y-3 md:col-span-3">
            <h2 className="flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.15em] text-[#F59E0B]"><Truck className="h-4 w-4" />Explore</h2>
            <nav aria-label="Footer" className="flex flex-col items-start gap-2 text-[13px] text-[#CDD5C8]">
              <a href="/#harvest" className="hover:text-white">Alphonso mango boxes</a>
              <a href="/delivery-areas/" className="hover:text-white">Mumbai delivery areas</a>
              <a href="/replacement-policy/" className="hover:text-white">Foul mango replacement policy</a>
              <a href="/jogeshwari-west/" className="hover:text-white">Jogeshwari West address</a>
              <a href="/blog/" className="hover:text-white">Neighborhood ordering guides</a>
              <button type="button" onClick={onOpenReserve} className="mt-1 cursor-pointer text-[#F6C768] hover:underline">Ask about a box</button>
            </nav>
          </Reveal>
        </div>

        <div className="flex flex-col items-center justify-between gap-4 pt-6 font-mono text-[11px] text-[#9BA596] sm:flex-row">
          <p>© {new Date().getFullYear()} King of Fruits · Jogeshwari West, Mumbai 400102.</p>
          <div className="flex flex-wrap items-center justify-center gap-x-5 gap-y-2">
            <span>Same-day in season, subject to confirmation</span>
            <motion.a href="/#top" whileHover={{ y: -2 }} className="inline-flex items-center gap-1 text-[#D4DDCF]">Top <ArrowUp className="h-3.5 w-3.5" /></motion.a>
          </div>
        </div>
      </div>
    </footer>
  );
}
