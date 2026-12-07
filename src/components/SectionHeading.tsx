import type { ReactNode } from "react";
import { cn } from "@/utils/cn";
import { Reveal } from "./Reveal";

type Props = {
  eyebrow: string;
  title: ReactNode;
  lead?: ReactNode;
  align?: "left" | "center";
  /** Use on dark backgrounds */
  dark?: boolean;
  className?: string;
};

export function SectionHeading({ eyebrow, title, lead, align = "left", dark = false, className }: Props) {
  return (
    <div className={cn("max-w-2xl", align === "center" && "mx-auto text-center", className)}>
      <Reveal
        as="p"
        className={cn(
          "text-xs font-medium tracking-[0.22em] uppercase",
          dark ? "text-mango-400" : "text-mango-700"
        )}
      >
        {eyebrow}
      </Reveal>
      <Reveal
        as="h2"
        delay={80}
        className={cn(
          "font-display mt-4 text-4xl leading-[1.05] font-light sm:text-5xl",
          dark ? "text-cream-50" : "text-ink-900"
        )}
      >
        {title}
      </Reveal>
      {lead && (
        <Reveal
          as="p"
          delay={160}
          className={cn(
            "mt-5 text-base leading-relaxed sm:text-lg",
            dark ? "text-cream-300/80" : "text-ink-500"
          )}
        >
          {lead}
        </Reveal>
      )}
    </div>
  );
}
