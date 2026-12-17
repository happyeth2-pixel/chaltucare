"use client";

import { useEffect } from "react";

const MIN_MS = 1500, MAX_MS = 2000;

export function LoaderController() {
  useEffect(() => {
    const el = document.getElementById("loader");
    if (!el || document.documentElement.hasAttribute("data-seen")) return;
    const start = performance.now();
    let done = false;
    const finish = () => {
      if (done) return;
      done = true;
      el.dataset.done = "";
      try { sessionStorage.setItem("cc-seen", "1"); } catch {}
      setTimeout(() => document.documentElement.setAttribute("data-seen", ""), 600);
    };
    const whenReady = () => setTimeout(finish, Math.max(0, MIN_MS - (performance.now() - start)));
    if (document.readyState === "complete") whenReady();
    else window.addEventListener("load", whenReady, { once: true });
    const cap = setTimeout(finish, MAX_MS);
    return () => { clearTimeout(cap); window.removeEventListener("load", whenReady); };
  }, []);
  return null;
}
