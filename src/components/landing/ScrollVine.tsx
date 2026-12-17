"use client";

import { useEffect, useRef, useState } from "react";
import { Flower } from "@/components/brand/Logo";

const W = 56; // width of the vine column (px)
const COLORS = [
  ["#d6786e", "#e49a8e", "#d6786e", "#f0bcb2", "#d6786e"],
  ["#562a4b", "#9a6189", "#562a4b", "#7a4268", "#9a6189"],
  ["#7aa88c", "#c7d6c9", "#7aa88c", "#4f7d62", "#c7d6c9"],
];
const LEAF_GAP = 170;

const xAt = (y: number) => W / 2 + 12 * Math.sin(y / 150) + 5 * Math.sin(y / 53 + 1);

type Geo = { h: number; d: string; nodes: number[]; leaves: number[] };

/**
 * A line that grows down the left side of the page as you scroll. Leaves sprout
 * as it passes and a flower blooms at every element marked data-vine-node.
 * One scroll listener, one rAF; only stroke offset, transforms and data
 * attributes change, so it stays smooth on low-end phones.
 */
export function ScrollVine({ children }: { children: React.ReactNode }) {
  const wrap = useRef<HTMLDivElement>(null);
  const path = useRef<SVGPathElement>(null);
  const glow = useRef<SVGPathElement>(null);
  const bud = useRef<SVGGElement>(null);
  const flowerEls = useRef<(HTMLDivElement | null)[]>([]);
  const leafEls = useRef<(HTMLDivElement | null)[]>([]);
  const [geo, setGeo] = useState<Geo>({ h: 0, d: "", nodes: [], leaves: [] });

  // Measure the page and build the vine path (on load and whenever the size changes).
  useEffect(() => {
    const el = wrap.current;
    if (!el) return;
    const measure = () => {
      const h = el.offsetHeight;
      let d = `M${xAt(0).toFixed(1)} 0`;
      for (let y = 10; y <= h; y += 10) d += `L${xAt(y).toFixed(1)} ${y}`;
      const top = el.getBoundingClientRect().top;
      const nodes = [...el.querySelectorAll<HTMLElement>("[data-vine-node]")].map((n) => Math.round(n.getBoundingClientRect().top - top + 24));
      const leaves: number[] = [];
      for (let y = 90; y < h - 40; y += LEAF_GAP) if (!nodes.some((n) => Math.abs(n - y) < 70)) leaves.push(y);
      setGeo((g) => (g.h === h && g.nodes.join() === nodes.join() ? g : { h, d, nodes, leaves }));
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  // Grow the line with the scroll position.
  useEffect(() => {
    const el = wrap.current;
    if (!el || !geo.h) return;
    let frame = 0;
    const toggle = (list: (HTMLDivElement | null)[], ys: number[], y: number) =>
      ys.forEach((ny, i) => {
        const f = list[i];
        if (!f) return;
        const open = y >= ny;
        if (open !== ("open" in f.dataset)) { if (open) f.dataset.open = ""; else delete f.dataset.open; }
      });
    const update = () => {
      frame = 0;
      const rect = el.getBoundingClientRect();
      const y = Math.max(0, Math.min(geo.h, window.innerHeight * 0.6 - rect.top));
      const off = String(1 - y / geo.h);
      path.current?.style.setProperty("stroke-dashoffset", off);
      glow.current?.style.setProperty("stroke-dashoffset", off);
      bud.current?.setAttribute("transform", `translate(${xAt(y).toFixed(1)} ${y.toFixed(0)})`);
      toggle(flowerEls.current, geo.nodes, y);
      toggle(leafEls.current, geo.leaves, y);
    };
    const onScroll = () => { if (!frame) frame = requestAnimationFrame(update); };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      cancelAnimationFrame(frame);
    };
  }, [geo]);

  return (
    <div ref={wrap} className="relative">
      <div className="relative z-10">{children}</div>
      <div aria-hidden className="pointer-events-none absolute inset-y-0 left-0 right-0 z-20 mx-auto max-w-6xl px-1 sm:px-3">
        {geo.h > 0 && (
          <svg width={W} height={geo.h} viewBox={`0 0 ${W} ${geo.h}`} className="absolute top-0 overflow-visible">
            <defs>
              <linearGradient id="vineGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0" stopColor="#d6786e" />
                <stop offset=".35" stopColor="#9a6189" />
                <stop offset=".7" stopColor="#562a4b" />
                <stop offset="1" stopColor="#7aa88c" />
              </linearGradient>
            </defs>
            {/* faint guide so the path is visible ahead of the drawn part */}
            <path d={geo.d} fill="none" stroke="#e3d9d6" strokeWidth="3" strokeLinecap="round" strokeDasharray="1 11" />
            {/* soft glow + the line itself, both drawn by one dash offset */}
            <path ref={glow} d={geo.d} pathLength={1} fill="none" stroke="url(#vineGrad)" strokeWidth="16" strokeLinecap="round" opacity=".14"
              style={{ strokeDasharray: 1, strokeDashoffset: 1 }} />
            <path ref={path} d={geo.d} pathLength={1} fill="none" stroke="url(#vineGrad)" strokeWidth="6" strokeLinecap="round"
              style={{ strokeDasharray: 1, strokeDashoffset: 1 }} />
            <g ref={bud}>
              <circle r="16" fill="#d6786e" opacity=".22" className="vine-bud-halo" />
              <circle r="9" fill="#d6786e" stroke="#fffdfa" strokeWidth="3" />
            </g>
          </svg>
        )}
        {geo.leaves.map((y, i) => {
          const left = i % 2 === 0;
          return (
            <div key={`l${i}`} ref={(n) => { leafEls.current[i] = n; }} className="vine-leaf absolute"
              style={{ top: y - 11, left: xAt(y) + (left ? -24 : 2) + 4, transformOrigin: left ? "right center" : "left center" }}>
              <svg width="22" height="22" viewBox="-11 -11 22 22" style={{ transform: `rotate(${left ? 200 : -20}deg)` }}>
                <path d="M-10 0C-4-8 6-8 10 0 6 8-4 8-10 0Z" fill={i % 3 === 1 ? "#4f7d62" : "#7aa88c"} />
                <path d="M-9 0H8" stroke="#eff5f1" strokeWidth="1.2" opacity=".7" />
              </svg>
            </div>
          );
        })}
        {geo.nodes.map((y, i) => (
          <div key={i} ref={(n) => { flowerEls.current[i] = n; }} className="vine-flower absolute"
            style={{ top: y - 26, left: xAt(y) - 26 + 4 }}>
            <Flower size={52} colors={COLORS[i % COLORS.length]} />
            <span className="absolute inset-[38%] rounded-full bg-[#f6d27a] ring-2 ring-paper" />
          </div>
        ))}
      </div>
    </div>
  );
}
