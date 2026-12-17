"use client";

import { useEffect, useRef } from "react";
import { Petal } from "@/components/brand/Logo";

// Petals scattered around the hero. They float on their own and drift away from
// your finger or mouse, then settle back.
const PETALS = [
  { x: 6, y: 14, c: "#d6786e", s: 26, r: -20 }, { x: 84, y: 8, c: "#7aa88c", s: 22, r: 25 },
  { x: 92, y: 52, c: "#562a4b", s: 18, r: 60 }, { x: 2, y: 64, c: "#7aa88c", s: 20, r: -40 },
  { x: 74, y: 88, c: "#e49a8e", s: 24, r: 140 }, { x: 18, y: 92, c: "#9a6189", s: 16, r: 200 },
  { x: 48, y: -2, c: "#f0bcb2", s: 18, r: 10 }, { x: 98, y: 28, c: "#d6786e", s: 14, r: 80 },
];

export function FloatingPetals() {
  const box = useRef<HTMLDivElement>(null);
  const items = useRef<(HTMLDivElement | null)[]>([]);

  useEffect(() => {
    const el = box.current;
    if (!el || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let frame = 0;
    let px = -9999, py = -9999;
    const offsets = PETALS.map(() => ({ x: 0, y: 0 }));
    let settling = false;

    const tick = () => {
      frame = 0;
      const r = el.getBoundingClientRect();
      settling = false;
      PETALS.forEach((p, i) => {
        const cx = r.left + (p.x / 100) * r.width, cy = r.top + (p.y / 100) * r.height;
        const dx = cx - px, dy = cy - py, dist = Math.hypot(dx, dy);
        const push = dist < 140 ? (140 - dist) / 140 : 0;
        const tx = push ? (dx / (dist || 1)) * push * 60 : 0, ty = push ? (dy / (dist || 1)) * push * 60 : 0;
        const o = offsets[i];
        o.x += (tx - o.x) * 0.18; o.y += (ty - o.y) * 0.18;
        if (Math.abs(tx - o.x) > 0.3 || Math.abs(ty - o.y) > 0.3) settling = true;
        const n = items.current[i];
        if (n) n.style.transform = `translate3d(${o.x.toFixed(1)}px, ${o.y.toFixed(1)}px, 0)`;
      });
      if (settling) frame = requestAnimationFrame(tick);
    };
    const onMove = (e: PointerEvent) => { px = e.clientX; py = e.clientY; if (!frame) frame = requestAnimationFrame(tick); };
    const onLeave = () => { px = py = -9999; if (!frame) frame = requestAnimationFrame(tick); };
    window.addEventListener("pointermove", onMove, { passive: true });
    window.addEventListener("pointerup", onLeave, { passive: true });
    document.addEventListener("pointerleave", onLeave);
    return () => {
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerup", onLeave);
      document.removeEventListener("pointerleave", onLeave);
      cancelAnimationFrame(frame);
    };
  }, []);

  return (
    <div ref={box} aria-hidden className="pointer-events-none absolute inset-0">
      {PETALS.map((p, i) => (
        <div key={i} ref={(n) => { items.current[i] = n; }} className="absolute will-change-transform" style={{ left: `${p.x}%`, top: `${p.y}%` }}>
          <div style={{ animation: `float ${5 + (i % 3)}s ease-in-out ${i * -0.7}s infinite`, "--r": `${p.r}deg` } as React.CSSProperties}>
            <Petal color={p.c} size={p.s} />
          </div>
        </div>
      ))}
    </div>
  );
}
