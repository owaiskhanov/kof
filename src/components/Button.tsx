import type { AnchorHTMLAttributes, ReactNode } from "react";
import { cn } from "@/utils/cn";
import { ArrowIcon } from "./Icons";

type ButtonProps = AnchorHTMLAttributes<HTMLAnchorElement> & {
  variant?: "primary" | "secondary" | "ghost";
  size?: "md" | "lg";
  icon?: ReactNode;
  arrow?: boolean;
  children: ReactNode;
};

const base =
  "group inline-flex items-center justify-center gap-2.5 rounded-full font-medium transition-all duration-300 ease-out focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-mango-600 active:scale-[0.98]";

const variants = {
  primary:
    "bg-ink-900 text-cream-50 hover:bg-mango-600 hover:shadow-[0_18px_40px_-16px_rgba(220,127,6,0.75)]",
  secondary:
    "border border-ink-900/15 bg-transparent text-ink-900 hover:border-ink-900/40 hover:bg-cream-50/80",
  ghost: "text-ink-900 hover:text-mango-700 px-0",
};

const sizes = {
  md: "px-5 py-2.5 text-sm",
  lg: "px-6.5 py-3.5 text-[15px]",
};

export function Button({
  variant = "primary",
  size = "lg",
  icon,
  arrow = false,
  className,
  children,
  ...rest
}: ButtonProps) {
  const isExternal = rest.href?.startsWith("http");
  return (
    <a
      {...(isExternal ? { target: "_blank", rel: "noreferrer" } : {})}
      {...rest}
      className={cn(base, variants[variant], variant !== "ghost" && sizes[size], className)}
    >
      {icon && <span className="size-4.5 shrink-0 [&>svg]:size-full">{icon}</span>}
      <span>{children}</span>
      {arrow && (
        <ArrowIcon className="size-4 shrink-0 transition-transform duration-300 ease-out group-hover:translate-x-1" />
      )}
    </a>
  );
}
