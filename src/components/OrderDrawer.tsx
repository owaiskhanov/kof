import { useEffect, useState, type FormEvent } from "react";
import { MessageCircle, Minus, Phone, Plus, ShoppingBag, Store, Trash2, Truck, X } from "lucide-react";
import { BUSINESS, whatsappLink } from "../data/business";
import {
  checkMumbaiPincode,
  HARVEST_BOXES,
  RIPENESS_OPTIONS,
  type HarvestBox,
  type RipenessId,
} from "../data/mangoes";
import { KingLogo } from "./KingLogo";

export interface CartItem {
  key: string;
  box: HarvestBox;
  ripeness: RipenessId;
  qty: number;
}

interface OrderDrawerProps {
  open: boolean;
  onClose: () => void;
  items: CartItem[];
  mode: "delivery" | "pickup";
  onChangeMode: (mode: "delivery" | "pickup") => void;
  pincode: string;
  onChangePincode: (pin: string) => void;
  onUpdateQty: (key: string, delta: number) => void;
  onQuickAdd: (box: HarvestBox) => void;
  onClearCart: () => void;
}

export function OrderDrawer({
  open,
  onClose,
  items,
  mode,
  onChangeMode,
  pincode,
  onChangePincode,
  onUpdateQty,
  onQuickAdd,
  onClearCart,
}: OrderDrawerProps) {
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [address, setAddress] = useState("");
  const [preferredDate, setPreferredDate] = useState("");
  const [whatsAppOpened, setWhatsAppOpened] = useState(false);

  useEffect(() => {
    if (!open) return;
    const oldOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = oldOverflow;
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [open, onClose]);

  if (!open) return null;

  const totalPieces = items.reduce((total, item) => total + item.box.pieces * item.qty, 0);
  const pinStatus = checkMumbaiPincode(pincode);

  const sendEnquiry = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (items.length === 0) return;
    const selection = items
      .map((item) => {
        const ripeness = RIPENESS_OPTIONS.find((r) => r.id === item.ripeness)?.label ?? "Current harvest";
        return `- ${item.qty} x ${item.box.title} (${item.box.pieces} mangoes each); preference: ${ripeness}`;
      })
      .join("\n");
    const lines = [
      `Hi ${BUSINESS.name}, I would like to enquire about Alphonso mangoes.`,
      "",
      selection,
      `Total requested: ${totalPieces} mangoes`,
      `Request: ${mode === "pickup" ? "Collection enquiry at Jogeshwari West" : "Delivery enquiry"}`,
      `Name: ${name.trim()}`,
      `Contact: ${phone.trim()}`,
      ...(mode === "delivery" ? [`PIN: ${pincode.trim()}`, `Address: ${address.trim()}`] : []),
      ...(preferredDate.trim() ? [`Preferred date/time: ${preferredDate.trim()}`] : []),
      "Please confirm current stock, price, delivery/collection availability and timing before I place an order.",
    ];
    const link = whatsappLink(lines.join("\n"));
    const opened = window.open(link, "_blank");
    if (opened) opened.opener = null;
    else window.location.assign(link);
    setWhatsAppOpened(true);
  };

  return (
    <div className="fixed inset-0 z-50 flex justify-end" role="dialog" aria-modal="true" aria-label="Enquire about an Alphonso mango box">
      <button type="button" onClick={onClose} aria-label="Close enquiry" className="kof-fade-in fixed inset-0 cursor-default bg-[#0E120D]/60" />
      <div className="kof-slide-in relative z-10 flex h-full w-full max-w-md flex-col overflow-hidden border-l border-[#182016]/10 bg-[#FAF7F2] shadow-2xl">
        <div className="flex items-center justify-between border-b border-white/10 bg-[#121611] px-6 py-5 text-white">
          <div className="flex items-center gap-3">
            <KingLogo size={36} />
            <div>
              <h2 className="font-serif text-[21px] leading-none">Alphonso box enquiry</h2>
              <p className="mt-1 font-mono text-[10px] uppercase tracking-[0.14em] text-[#F59E0B]">Jogeshwari West, Mumbai</p>
            </div>
          </div>
          <button type="button" onClick={onClose} aria-label="Close" className="cursor-pointer rounded-full p-2 text-[#C5CDC0] hover:bg-white/10 hover:text-white"><X className="h-5 w-5" /></button>
        </div>

        <div className="flex-1 space-y-5 overflow-y-auto px-6 py-6">
          <p className="text-[13px] leading-relaxed text-[#555E50]">Choose a box and message us to check this season's stock, current rate and delivery. Nothing is booked or charged on this page.</p>
          <div className="grid grid-cols-2 gap-1 rounded-full bg-[#EAE3D5] p-1">
            {(["delivery", "pickup"] as const).map((option) => (
              <button
                key={option}
                type="button"
                onClick={() => { onChangeMode(option); setWhatsAppOpened(false); }}
                aria-pressed={mode === option}
                className={`inline-flex cursor-pointer items-center justify-center gap-1.5 rounded-full py-2 text-[12px] font-medium ${mode === option ? "bg-[#182016] text-white" : "text-[#555E50]"}`}
              >
                {option === "delivery" ? <Truck className="h-3.5 w-3.5" /> : <Store className="h-3.5 w-3.5" />}
                {option === "delivery" ? "Mumbai delivery" : "Collection enquiry"}
              </button>
            ))}
          </div>

          {items.length === 0 ? (
            <div className="space-y-3 py-3">
              <ShoppingBag className="mx-auto h-7 w-7 text-[#8C9587]" />
              <p className="text-center font-serif text-[21px] text-[#182016]">Choose a seasonal box</p>
              {HARVEST_BOXES.map((box) => (
                <button key={box.id} type="button" onClick={() => onQuickAdd(box)} className="flex w-full cursor-pointer items-center justify-between rounded-xl border border-[#182016]/[0.09] bg-[#FDFBF7] p-4 text-left hover:border-[#182016]/30">
                  <span><strong className="block font-serif text-[17px] font-normal">{box.title}</strong><span className="font-mono text-[11px] text-[#6E7768]">{box.pieces} mangoes</span></span>
                  <span className="inline-flex items-center gap-1 rounded-full bg-[#182016] px-3 py-1.5 text-[12px] text-white"><Plus className="h-3.5 w-3.5 text-[#F59E0B]" />Add</span>
                </button>
              ))}
            </div>
          ) : (
            <>
              <div className="space-y-2">
                {items.map((item) => (
                  <div key={item.key} className="flex items-center justify-between gap-3 rounded-xl border border-[#182016]/[0.08] bg-[#FDFBF7] p-4">
                    <div>
                      <h3 className="font-serif text-[17px]">{item.box.title}</h3>
                      <p className="font-mono text-[11px] text-[#6E7768]">{item.box.pieces} fruit · {RIPENESS_OPTIONS.find((r) => r.id === item.ripeness)?.label}</p>
                    </div>
                    <div className="flex items-center gap-2 rounded-full bg-[#F2ECE1] px-2 py-1 font-mono text-[12px]">
                      <button type="button" onClick={() => onUpdateQty(item.key, -1)} aria-label={`Remove one ${item.box.title}`} className="cursor-pointer rounded-full p-1 hover:bg-white">{item.qty === 1 ? <Trash2 className="h-3.5 w-3.5" /> : <Minus className="h-3.5 w-3.5" />}</button>
                      <span>{item.qty}</span>
                      <button type="button" onClick={() => onUpdateQty(item.key, 1)} aria-label={`Add one ${item.box.title}`} className="cursor-pointer rounded-full p-1 hover:bg-white"><Plus className="h-3.5 w-3.5" /></button>
                    </div>
                  </div>
                ))}
                <button type="button" onClick={onClearCart} className="text-[11px] text-[#6E7768] underline underline-offset-2">Clear selection</button>
              </div>

              <form id="mango-enquiry-form" onSubmit={sendEnquiry} className="space-y-3 border-t border-[#182016]/[0.08] pt-4">
                <div className="grid grid-cols-2 gap-2.5">
                  <label className="space-y-1 font-mono text-[10px] uppercase tracking-[0.1em] text-[#6E7768]">Your name
                    <input required value={name} onChange={(e) => setName(e.target.value)} className="w-full rounded-lg border border-[#182016]/15 bg-white px-3 py-2 font-sans text-[13px] normal-case text-[#182016] focus:border-[#182016] focus:outline-none" placeholder="Your name" />
                  </label>
                  <label className="space-y-1 font-mono text-[10px] uppercase tracking-[0.1em] text-[#6E7768]">Mobile / WhatsApp
                    <input required type="tel" value={phone} onChange={(e) => setPhone(e.target.value)} className="w-full rounded-lg border border-[#182016]/15 bg-white px-3 py-2 font-sans text-[13px] normal-case text-[#182016] focus:border-[#182016] focus:outline-none" placeholder="Your mobile number" />
                  </label>
                </div>
                {mode === "delivery" ? (
                  <>
                    <label className="block space-y-1 font-mono text-[10px] uppercase tracking-[0.1em] text-[#6E7768]">Delivery PIN
                      <input required inputMode="numeric" pattern="[0-9]{6}" maxLength={6} value={pincode} onChange={(e) => onChangePincode(e.target.value.replace(/\D/g, ""))} className="w-full rounded-lg border border-[#182016]/15 bg-white px-3 py-2 text-[13px] normal-case text-[#182016] focus:border-[#182016] focus:outline-none" placeholder="400102" />
                    </label>
                    <p aria-live="polite" className="text-[11px] leading-relaxed text-[#476043]">{pinStatus.detail}</p>
                    <label className="block space-y-1 font-mono text-[10px] uppercase tracking-[0.1em] text-[#6E7768]">Full address and building
                      <input required value={address} onChange={(e) => setAddress(e.target.value)} className="w-full rounded-lg border border-[#182016]/15 bg-white px-3 py-2 font-sans text-[13px] normal-case text-[#182016] focus:border-[#182016] focus:outline-none" placeholder="Building, street, locality" />
                    </label>
                  </>
                ) : (
                  <p className="rounded-xl bg-[#F2ECE1] p-3 text-[12px] leading-relaxed text-[#4E5648]">Collection location: {BUSINESS.fullAddress}. Please wait for confirmation before visiting.</p>
                )}
                <label className="block space-y-1 font-mono text-[10px] uppercase tracking-[0.1em] text-[#6E7768]">Preferred date or time (optional)
                  <input value={preferredDate} onChange={(e) => setPreferredDate(e.target.value)} className="w-full rounded-lg border border-[#182016]/15 bg-white px-3 py-2 font-sans text-[13px] normal-case text-[#182016] focus:border-[#182016] focus:outline-none" placeholder="e.g. tomorrow afternoon" />
                </label>
              </form>
            </>
          )}
        </div>
        <div className="space-y-2 border-t border-[#182016]/[0.08] bg-[#F2ECE1] px-6 py-4">
          <p className="text-center text-[11px] text-[#476043]">
            Foul mango replacement added on your next order with photo proof ·{" "}
            <a href="/replacement-policy/" className="font-medium text-[#182016] underline underline-offset-2 hover:text-[#B45309]">
              Read policy
            </a>
          </p>
          {items.length > 0 && <button type="submit" form="mango-enquiry-form" className="flex w-full cursor-pointer items-center justify-center gap-2 rounded-full bg-[#182016] py-3.5 text-[14px] font-medium text-white hover:bg-[#283525]"><MessageCircle className="h-4 w-4 text-[#F59E0B]" />Continue enquiry on WhatsApp</button>}
          {whatsAppOpened && <p role="status" className="text-center text-[11px] text-[#476043]">WhatsApp opened. Please tap Send there; your order is not yet confirmed.</p>}
          <a href={`tel:${BUSINESS.telephone}`} className="flex items-center justify-center gap-1.5 text-[12px] text-[#4E5648]"><Phone className="h-3.5 w-3.5" />Or call {BUSINESS.phoneDisplay}</a>
        </div>
      </div>
    </div>
  );
}
