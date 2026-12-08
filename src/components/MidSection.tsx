import { useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";
import {
  ArrowRight,
  Camera,
  Check,
  Clock3,
  MapPin,
  MessageCircle,
  Phone,
  Plus,
  Search,
  ShieldCheck,
  Store,
  Truck,
} from "lucide-react";
import {
  checkMumbaiPincode,
  HARVEST_BOXES,
  MUMBAI_ZONES,
  RIPENESS_OPTIONS,
  type HarvestBox,
  type RipenessId,
} from "../data/mangoes";
import { BUSINESS, whatsappLink } from "../data/business";
import { Crate3D, Reveal } from "./Motion3D";
import { RealisticCrate3D } from "./RealisticCrate3D";
import { Scooter3D } from "./Scooter3D";
import storeIllustration from "../assets/jogeshwari-store.jpg";

interface MidSectionProps {
  selectedRipeness: RipenessId;
  onChangeRipeness: (ripeness: RipenessId) => void;
  onAddBox: (box: HarvestBox, ripeness: RipenessId) => void;
  onSelectPincode: (pin: string) => void;
  onSchedulePickup: () => void;
}

const LOCAL_GUIDES = [
  { name: "Powai", href: "/blog/alphonso-mango-delivery-powai/" },
  { name: "Lokhandwala", href: "/blog/buy-hapus-mangoes-lokhandwala/" },
  { name: "Goregaon", href: "/blog/alphonso-mangoes-goregaon/" },
  { name: "Malad", href: "/blog/hapus-mangoes-malad/" },
  { name: "Bandra", href: "/blog/alphonso-mango-delivery-bandra/" },
];

const SAMPLE_PINS = [
  { name: "Jogeshwari West", pin: "400102" },
  { name: "Andheri West", pin: "400053" },
  { name: "Bandra", pin: "400050" },
  { name: "Powai", pin: "400076" },
  { name: "Worli", pin: "400018" },
];

function ViewportCrate({ pieces, ripeness }: { pieces: number; ripeness: RipenessId }) {
  const ref = useRef<HTMLDivElement | null>(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const node = ref.current;
    if (!node || ready) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setReady(true);
          observer.disconnect();
        }
      },
      { rootMargin: "220px 0px" }
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, [ready]);

  return (
    <div ref={ref} className="mb-2 h-[210px] sm:h-[230px]">
      {ready ? (
        <RealisticCrate3D pieces={pieces} ripeness={ripeness} height={210} />
      ) : (
        <div className="flex h-full items-center justify-center"><Crate3D pieces={pieces} /></div>
      )}
    </div>
  );
}

export function MidSection({
  selectedRipeness,
  onChangeRipeness,
  onAddBox,
  onSelectPincode,
  onSchedulePickup,
}: MidSectionProps) {
  const courierPathRef = useRef<HTMLDivElement | null>(null);
  const [pinInput, setPinInput] = useState(BUSINESS.postalCode);
  const [justAddedId, setJustAddedId] = useState<string | null>(null);
  const [showScooter, setShowScooter] = useState(false);

  useEffect(() => {
    const node = courierPathRef.current;
    if (!node || showScooter) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setShowScooter(true);
          observer.disconnect();
        }
      },
      { rootMargin: "250px 0px" }
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, [showScooter]);

  const pinResult = checkMumbaiPincode(pinInput);
  const ripeness = RIPENESS_OPTIONS.find((r) => r.id === selectedRipeness)!;

  const addBox = (box: HarvestBox) => {
    onAddBox(box, selectedRipeness);
    setJustAddedId(box.id);
    window.setTimeout(() => setJustAddedId((previous) => (previous === box.id ? null : previous)), 1200);
  };

  return (
    <section className="space-y-16 py-14 sm:space-y-24 sm:py-24">
      <div id="harvest" className="mx-auto w-full max-w-none scroll-mt-24 px-4 sm:px-8 xl:px-12 2xl:px-16">
        <div className="mb-8 flex flex-col justify-between gap-4 md:mb-10 md:flex-row md:items-end">
          <Reveal className="max-w-xl space-y-3">
            <span className="font-mono text-[11px] uppercase tracking-[0.16em] text-[#B45309]">
              Ratnagiri & Devgad | Seasonal harvest
            </span>
            <h2 className="font-serif text-[29px] font-light leading-[1.12] tracking-[-0.02em] text-[#182016] sm:text-[44px]">
              Alphonso mango boxes, <span className="font-normal italic text-[#B45309]">chosen for your table.</span>
            </h2>
          </Reveal>
          <p className="max-w-sm text-[14px] leading-relaxed text-[#5C6556]">
            Select a box size and tell us how ripe you would like your Hapus. Harvest, packing and rates change through the season; we confirm the details before you order.
          </p>
        </div>

        <div className="mb-7 flex flex-col gap-3 rounded-2xl border border-[#182016]/[0.08] bg-[#F2ECE1] p-3.5 sm:mb-9 sm:p-5">
          <span className="font-mono text-[11px] uppercase tracking-[0.12em] text-[#636C5D]">Ripeness preference</span>
          <div className="flex flex-wrap gap-2">
            {RIPENESS_OPTIONS.map((option) => (
              <button
                key={option.id}
                type="button"
                onClick={() => onChangeRipeness(option.id)}
                aria-pressed={selectedRipeness === option.id}
                      className={`inline-flex cursor-pointer items-center gap-2 rounded-full px-3 py-2 text-[12px] transition-colors sm:px-4 sm:text-[13px] ${
                  selectedRipeness === option.id
                    ? "bg-[#182016] text-[#FAF7F2]"
                    : "border border-[#182016]/[0.08] bg-[#FAF7F2] text-[#4D5548] hover:border-[#182016]/30"
                }`}
              >
                <span className="h-2 w-2 rounded-full" style={{ backgroundColor: option.colorDot }} />
                {option.label}
              </button>
            ))}
          </div>
          <p className="text-[13px] text-[#555E50]">{ripeness.description}</p>
        </div>

        <div className="grid gap-6 md:grid-cols-3 lg:gap-7">
          {HARVEST_BOXES.map((box, index) => (
            <Reveal key={box.id} delay={index * 0.09} y={30} className="h-full">
              <article className="flex h-full flex-col rounded-[24px] border border-[#182016]/[0.09] bg-[#FDFBF7] p-6 shadow-[0_20px_48px_-32px_rgba(24,32,22,0.3)] sm:p-7">
                <ViewportCrate pieces={box.pieces} ripeness={selectedRipeness} />
                <div className="mb-3 flex items-center justify-between gap-2">
                  <span className="font-mono text-[10.5px] uppercase tracking-[0.1em] text-[#6E7767]">{box.origin}</span>
                  {box.badge && <span className="shrink-0 rounded-full bg-[#F2ECE1] px-2.5 py-1 font-mono text-[10px] text-[#7A3F00]">{box.badge}</span>}
                </div>
                <h3 className="font-serif text-[25px] text-[#182016]">{box.title}</h3>
                <p className="text-[13px] text-[#6B7465]">{box.subtitle}</p>
                <p className="mt-5 flex-1 border-t border-[#182016]/[0.08] pt-4 text-[13.5px] leading-[1.65] text-[#555E50]">{box.tastingNote}</p>
                <div className="mt-6 flex items-center justify-between gap-3 border-t border-[#182016]/[0.08] pt-5">
                  <span className="font-mono text-[12px] text-[#555E50]">Ask today's rate</span>
                  <motion.button
                    type="button"
                    onClick={() => addBox(box)}
                    whileTap={{ scale: 0.95 }}
                    className="inline-flex cursor-pointer items-center gap-1.5 rounded-full bg-[#182016] px-4 py-2.5 text-[12.5px] font-medium text-white hover:bg-[#283525] sm:px-5 sm:text-[13px]"
                  >
                    {justAddedId === box.id ? <Check className="h-3.5 w-3.5" /> : <Plus className="h-3.5 w-3.5 text-[#F59E0B]" />}
                    {justAddedId === box.id ? "Added" : "Enquire"}
                  </motion.button>
                </div>
              </article>
            </Reveal>
          ))}
        </div>

        {/* Foul Mango Replacement Promise */}
        <Reveal delay={0.12} y={24} className="mt-8">
          <div className="rounded-[24px] border border-[#1E3A1E]/18 bg-[#EEF4EC]/85 p-5 sm:p-7">
            <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-center">
              <div className="max-w-2xl space-y-2.5">
                <span className="inline-flex items-center gap-1.5 font-mono text-[10.5px] uppercase tracking-[0.14em] text-[#1E3A1E]">
                  <ShieldCheck className="h-3.5 w-3.5" />
                  <span>Freshness &amp; Replacement Promise</span>
                </span>
                <h3 className="font-serif text-[24px] leading-snug text-[#182016] sm:text-[28px]">
                  Foul mangoes? We replace them on your next order.
                </h3>
                <p className="text-[13.5px] leading-relaxed text-[#455243] sm:text-[14.5px]">
                  Natural hay-ripened Alphonso is a live seasonal fruit. If any mangoes in your box turn out foul, simply{" "}
                  <strong className="font-medium text-[#182016]">send us clear photos on WhatsApp</strong>—we will add the exact same number of replacement mangoes to your next order.
                </p>
                <div className="inline-flex flex-wrap items-center gap-x-2 gap-y-1 rounded-xl border border-[#1E3A1E]/14 bg-[#FAF7F2] px-3.5 py-2 font-mono text-[11.5px] text-[#2B3B2A]">
                  <span className="font-semibold text-[#B45309]">Example:</span>
                  <span>Buy 1 Dozen (12)</span>
                  <span aria-hidden="true">→</span>
                  <span>3 turn out foul</span>
                  <span aria-hidden="true">→</span>
                  <span>Send photos</span>
                  <span aria-hidden="true">→</span>
                  <span className="font-semibold text-[#1E3A1E]">+3 mangoes added on your next order</span>
                </div>
              </div>

              <div className="flex flex-col gap-2.5 sm:flex-row lg:shrink-0 lg:flex-col">
                <a
                  href="/replacement-policy/"
                  className="inline-flex items-center justify-center gap-2 rounded-full bg-[#182016] px-5 py-3 text-[13px] font-medium text-[#FAF7F2] transition-colors hover:bg-[#283525]"
                >
                  <span>Read Replacement Policy</span>
                  <ArrowRight className="h-3.5 w-3.5 text-[#F59E0B]" />
                </a>
                <a
                  href={whatsappLink(
                    "Hi King of Fruits, I would like to share photos of foul mangoes from my order for replacement on my next order."
                  )}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center gap-2 rounded-full border border-[#182016]/20 bg-[#FAF7F2] px-5 py-3 text-[13px] font-medium text-[#182016] transition-colors hover:bg-white"
                >
                  <Camera className="h-3.5 w-3.5 text-[#B45309]" />
                  <span>Share Photos on WhatsApp</span>
                </a>
              </div>
            </div>
          </div>
        </Reveal>
      </div>

      <div id="mumbai-delivery" className="scroll-mt-20 border-y border-[#182016]/[0.08] bg-[#F2ECE1]/80 py-14 sm:py-16">
        <div className="mx-auto grid w-full max-w-none gap-10 px-4 sm:px-8 lg:grid-cols-12 lg:gap-14 xl:px-12 2xl:px-16">
          <Reveal className="space-y-5 lg:col-span-5">
            <div className="space-y-3">
              <span className="inline-flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-[0.16em] text-[#1E3A1E]">
                <Truck className="h-3.5 w-3.5" /> Same-day delivery in season
              </span>
              <h2 className="font-serif text-[32px] font-light leading-[1.12] text-[#182016] sm:text-[38px]">
                From Jogeshwari West to <span className="italic text-[#B45309]">your Mumbai door.</span>
              </h2>
              <p className="text-[14px] leading-relaxed text-[#555E50]">
                Same-day Alphonso delivery is available during mango season, subject to harvest stock and your exact route. Send your PIN and full address; our team will confirm whether today's delivery is possible.
              </p>
            </div>
            <div className="space-y-4 rounded-[22px] border border-[#182016]/[0.09] bg-[#FAF7F2] p-6">
              <label htmlFor="mumbai-mid-pin" className="font-mono text-[11px] uppercase tracking-[0.12em] text-[#6A7363]">Check a delivery PIN</label>
              <div className="relative">
                <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-[#7A8374]" />
                <input
                  id="mumbai-mid-pin"
                  type="text"
                  inputMode="numeric"
                  maxLength={6}
                  value={pinInput}
                  onChange={(e) => setPinInput(e.target.value.replace(/\D/g, ""))}
                  placeholder="400102"
                  className="w-full rounded-xl border border-[#182016]/15 bg-[#F2ECE1]/80 py-3.5 pl-11 pr-4 font-mono text-[15px] focus:border-[#182016]/50 focus:outline-none"
                />
              </div>
              <div className="flex flex-wrap gap-1.5">
                {SAMPLE_PINS.map((item) => (
                  <button
                    key={item.pin}
                    type="button"
                    onClick={() => setPinInput(item.pin)}
                    className={`cursor-pointer rounded-full px-2.5 py-1 font-mono text-[10.5px] ${pinInput === item.pin ? "bg-[#182016] text-white" : "bg-[#EAE3D4] text-[#555E50] hover:bg-[#DDD5C5]"}`}
                  >
                    {item.name} {item.pin}
                  </button>
                ))}
              </div>
              <div aria-live="polite" className="rounded-xl border border-[#1E3A1E]/15 bg-[#EBF2EB] p-4">
                <p className="font-medium text-[13px] text-[#182016]">{pinResult.zoneTitle}</p>
                <p className="mt-1 text-[12.5px] leading-relaxed text-[#555E50]">{pinResult.detail}</p>
                {pinResult.valid && (
                  <button type="button" onClick={() => onSelectPincode(pinInput)} className="mt-2 inline-flex cursor-pointer items-center gap-1 text-[12.5px] font-medium text-[#182016] underline underline-offset-4">
                    Ask about {pinInput} <ArrowRight className="h-3.5 w-3.5" />
                  </button>
                )}
              </div>
            </div>
          </Reveal>
          <Reveal delay={0.1} className="lg:col-span-7">
            <div className="space-y-5 rounded-[24px] border border-[#182016]/[0.09] bg-[#FAF7F2] p-6 sm:p-8">
              <div>
                <h3 className="font-serif text-[24px] text-[#182016]">Alphonso delivery areas in Mumbai</h3>
                <p className="text-[13px] text-[#6E7768]">Our only location is in Jogeshwari West. These are places customers ask us to deliver to, not additional branches.</p>
              </div>
              <div>
                <div className="mb-1 flex items-center justify-between gap-2 font-mono text-[10px] uppercase tracking-[0.14em] text-[#7A8374]">
                  <span>Scroll to follow the mango courier</span><span>Jogeshwari to your door</span>
                </div>
                <div ref={courierPathRef} className="relative -mx-3 h-[215px] sm:h-[260px] xl:h-[290px]">
                  {showScooter && <Scooter3D scrollTarget={courierPathRef} className="absolute inset-0" />}
                </div>
              </div>
              <div className="divide-y divide-[#182016]/[0.07] border-t border-[#182016]/[0.08]">
                {MUMBAI_ZONES.map((zone) => (
                  <div key={zone.id} className="py-3">
                    <h4 className="text-[14px] font-medium text-[#182016]">{zone.name}</h4>
                    <p className="text-[12.5px] leading-relaxed text-[#6E7768]">{zone.areas}</p>
                    <p className="mt-1 text-[11.5px] text-[#476043]">{zone.serviceNote}</p>
                  </div>
                ))}
              </div>
              <a href="/delivery-areas/" className="inline-flex items-center gap-1.5 text-[13px] font-medium text-[#1E3A1E] underline underline-offset-4">
                View all Mumbai delivery areas <ArrowRight className="h-4 w-4" />
              </a>
              <div className="border-t border-[#182016]/[0.08] pt-4">
                <p className="mb-2 font-mono text-[10px] uppercase tracking-[0.14em] text-[#7A8374]">Neighborhood ordering guides</p>
                <div className="flex flex-wrap gap-x-4 gap-y-2">
                  {LOCAL_GUIDES.map((guide) => <a key={guide.href} href={guide.href} className="text-[12.5px] text-[#1E3A1E] hover:underline">{guide.name}</a>)}
                </div>
              </div>
            </div>
          </Reveal>
        </div>
      </div>

      <div id="jogeshwari" className="mx-auto w-full max-w-none scroll-mt-24 px-4 sm:px-8 xl:px-12 2xl:px-16">
        <div className="grid items-center gap-10 lg:grid-cols-12 lg:gap-14">
          <Reveal y={30} className="lg:col-span-6">
            <figure>
              <img
                src={storeIllustration}
                alt="Illustrative image of Alphonso mango crates packed in straw"
                loading="lazy"
                width="800"
                height="600"
                className="aspect-[4/3] w-full rounded-[24px] object-cover"
              />
              <figcaption className="mt-2 font-mono text-[10px] text-[#7A8374]">Illustrative image; call before visiting the actual location.</figcaption>
            </figure>
          </Reveal>
          <Reveal delay={0.1} className="space-y-6 lg:col-span-6">
            <div className="space-y-3">
              <span className="font-mono text-[11px] uppercase tracking-[0.16em] text-[#B45309]">Our one Mumbai location</span>
              <h2 className="font-serif text-[34px] font-light leading-[1.12] text-[#182016] sm:text-[42px]">Find King of Fruits in <span className="italic text-[#B45309]">Jogeshwari West.</span></h2>
              <p className="text-[15px] leading-[1.7] text-[#555E50]">Our Shastri Nagar location is the starting point for Mumbai mango enquiries. Call or message before you visit to confirm seasonal stock and whether collection is available.</p>
            </div>
            <address className="space-y-3 border-y border-[#182016]/[0.08] py-5 not-italic">
              <div className="flex items-start gap-3"><MapPin className="mt-1 h-4 w-4 shrink-0 text-[#B45309]" /><p className="text-[14px] leading-relaxed text-[#182016]"><strong>{BUSINESS.name}</strong><br />{BUSINESS.fullAddress}</p></div>
              <a href={`tel:${BUSINESS.telephone}`} className="flex items-center gap-3 text-[14px] font-medium text-[#182016] hover:underline"><Phone className="h-4 w-4 text-[#1E3A1E]" />{BUSINESS.phoneDisplay}</a>
              <p className="flex items-center gap-3 text-[13px] text-[#6B7465]"><Clock3 className="h-4 w-4" />Please confirm visiting hours before coming.</p>
            </address>
                <div className="grid gap-2.5 sm:flex sm:flex-wrap sm:gap-3">
                  <a href={whatsappLink("Hi King of Fruits, I would like to enquire about Alphonso mangoes and visiting your Jogeshwari West location.")} target="_blank" rel="noopener noreferrer" className="inline-flex items-center justify-center gap-2 rounded-full bg-[#182016] px-5 py-3.5 text-[13px] font-medium text-white sm:justify-start"><MessageCircle className="h-4 w-4 text-[#F59E0B]" />Message us</a>
                  <button type="button" onClick={onSchedulePickup} className="cursor-pointer rounded-full border border-[#182016]/20 px-5 py-3.5 text-[13px] font-medium text-[#182016] hover:bg-[#F2ECE1]">Ask about collection</button>
                  <a href={BUSINESS.mapsUrl} target="_blank" rel="noopener noreferrer" className="inline-flex items-center justify-center gap-2 rounded-full border border-[#182016]/20 px-5 py-3.5 text-[13px] font-medium text-[#182016] hover:bg-[#F2ECE1] sm:justify-start"><Store className="h-4 w-4" />Directions</a>
                </div>
            <a href="/jogeshwari-west/" className="inline-flex items-center gap-1 text-[12.5px] text-[#1E3A1E] underline underline-offset-4">Full address and visiting details <ArrowRight className="h-4 w-4" /></a>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
