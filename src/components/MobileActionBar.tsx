import React from "react";
import { MessageCircle, Phone } from "lucide-react";
import { BUSINESS, whatsappLink } from "../data/business";

interface MobileActionBarProps {
  hidden?: boolean;
}

export const MobileActionBar: React.FC<MobileActionBarProps> = ({
  hidden = false,
}) => {
  if (hidden) return null;

  return (
    <div
      aria-label="Quick contact actions"
      className="fixed inset-x-0 bottom-0 z-30 border-t border-[#182016]/12 bg-[#FAF7F2]/95 px-3.5 pt-2.5 pb-[max(0.65rem,env(safe-area-inset-bottom))] shadow-[0_-10px_30px_-14px_rgba(24,32,22,0.18)] backdrop-blur-md lg:hidden"
    >
      <div className="mx-auto grid max-w-md grid-cols-2 gap-2.5">
        <a
          href={`tel:${BUSINESS.telephone}`}
          className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-full border border-[#182016]/20 bg-white px-4 py-2.5 text-[13.5px] font-medium text-[#182016] active:scale-[0.98]"
        >
          <Phone className="h-4 w-4 text-[#1E3A1E]" />
          <span>Call Now</span>
        </a>

        <a
          href={whatsappLink(
            "Hi King of Fruits, I would like to enquire about Alphonso mangoes and Mumbai delivery."
          )}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-full bg-[#182016] px-4 py-2.5 text-[13.5px] font-medium text-[#FAF7F2] shadow-xs active:scale-[0.98]"
        >
          <MessageCircle className="h-4 w-4 text-[#F59E0B]" />
          <span>WhatsApp</span>
        </a>
      </div>
    </div>
  );
};
