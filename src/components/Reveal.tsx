import { createElement, type CSSProperties, type HTMLAttributes, type JSX } from "react";
import { cn } from "@/utils/cn";
import { useInView } from "@/hooks/useInView";

type RevealProps = HTMLAttributes<HTMLElement> & {
  as?: keyof JSX.IntrinsicElements;
  /** Stagger delay in ms */
  delay?: number;
};

/**
 * Fades + lifts its children into view the first time they scroll on screen.
 * Pure CSS transitions; respects prefers-reduced-motion via index.css.
 */
export function Reveal({ as = "div", delay = 0, className, style, children, ...rest }: RevealProps) {
  const { ref, inView } = useInView<HTMLElement>();

  const mergedStyle = {
    ...style,
    "--reveal-delay": `${delay}ms`,
  } as CSSProperties;

  return createElement(
    as,
    {
      ref,
      className: cn("reveal", inView && "is-visible", className),
      style: mergedStyle,
      ...rest,
    },
    children
  );
}
