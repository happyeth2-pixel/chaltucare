"use client";

import { createContext, useContext } from "react";
import type { Locale } from "@/lib/i18n/config";
import type { Dict } from "@/lib/i18n/dict/en";

interface I18n { locale: Locale; t: Dict; usdRate: number | null }

const Ctx = createContext<I18n | null>(null);

export function I18nProvider({ locale, t, usdRate, children }: I18n & { children: React.ReactNode }) {
  return <Ctx.Provider value={{ locale, t, usdRate }}>{children}</Ctx.Provider>;
}

export function useI18n() {
  const v = useContext(Ctx);
  if (!v) throw new Error("useI18n must be used inside I18nProvider");
  return { ...v, tm: (msg: string) => v.t.msgs[msg] ?? msg };
}
