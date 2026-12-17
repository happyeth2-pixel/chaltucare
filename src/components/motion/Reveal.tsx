"use client";

import { useEffect, useRef } from "react";

// One IntersectionObserver for the whole page (cheap even with many elements).
let observer: IntersectionObserver | null = null;
function getObserver() {
  if (!observer && typeof IntersectionObserver !== "undefined") {
    observer = new IntersectionObserver((entries) => {
      for (const e of entries) {
        if (e.isIntersecting) {
          (e.target as HTMLElement).dataset.shown = "";
          observer!.unobserve(e.target);
        }
      }
    }, { rootMargin: "0px 0px -8% 0px", threshold: 0.12 });
  }
  return observer;
}

type Props = {
  children: React.ReactNode;
  as?: "div" | "section" | "li" | "article" | "span";
  delay?: number;
  variant?: "up" | "left" | "scale" | "curtain";
  className?: string;
};

/** Fades/slides its content in the first time it scrolls into view. */
export function Reveal({ children, as: Tag = "div", delay = 0, variant = "up", className }: Props) {
  const ref = useRef<HTMLElement>(null);
  useEffect(() => {
    const el = ref.current;
    const io = getObserver();
    if (!el) return;
    if (!io) { el.dataset.shown = ""; return; }
    io.observe(el);
    return () => io.unobserve(el);
  }, []);
  return (
    <Tag ref={ref as never} data-reveal={variant === "up" ? "" : variant} style={{ "--d": `${delay}ms` } as React.CSSProperties} className={className}>
      {children}
    </Tag>
  );
}
