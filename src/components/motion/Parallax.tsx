"use client";

import { useEffect, useRef } from "react";

// One scroll listener + one rAF for every parallax layer on the page. Only layers
// that are on screen are updated, and only `transform` is written.
type Layer = { el: HTMLElement; speed: number };
const layers = new Set<Layer>();
const visible = new Set<Layer>();
let frame = 0;
let io: IntersectionObserver | null = null;
const byEl = new WeakMap<Element, Layer>();

function tick() {
  frame = 0;
  const vh = window.innerHeight;
  const moves: [HTMLElement, number][] = [];
  for (const l of visible) {
    const r = l.el.parentElement!.getBoundingClientRect(); // measure the still parent, not the moving layer
    moves.push([l.el, (r.top + r.height / 2 - vh / 2) * -l.speed]);
  }
  for (const [el, y] of moves) el.style.transform = `translate3d(0, ${y.toFixed(1)}px, 0)`;
}
const schedule = () => { if (!frame) frame = requestAnimationFrame(tick); };

function start() {
  io = new IntersectionObserver((entries) => {
    for (const e of entries) {
      const l = byEl.get(e.target);
      if (!l) continue;
      if (e.isIntersecting) visible.add(l); else visible.delete(l);
    }
    schedule();
  }, { rootMargin: "20% 0px" });
  window.addEventListener("scroll", schedule, { passive: true });
  window.addEventListener("resize", schedule, { passive: true });
}

/** Moves its content slower (or faster) than the page as you scroll. */
export function Parallax({ speed = 0.2, className, children }: { speed?: number; className?: string; children: React.ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    if (!io) start();
    const layer = { el, speed };
    layers.add(layer);
    byEl.set(el, layer);
    io!.observe(el);
    return () => { io?.unobserve(el); layers.delete(layer); visible.delete(layer); };
  }, [speed]);
  return <div ref={ref} aria-hidden className={`will-change-transform ${className ?? ""}`}>{children}</div>;
}
