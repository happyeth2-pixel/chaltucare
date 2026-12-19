import "server-only";
import { cache } from "react";
import { cookies } from "next/headers";
import { DEFAULT_LOCALE, LOCALE_COOKIE, isLocale, type Locale } from "./config";
import type { Dict } from "./dict/en";
import en from "./dict/en";
import am from "./dict/am";
import om from "./dict/om";
import so from "./dict/so";
import { publicClient } from "@/lib/site";

export const DICTS: Record<Locale, Dict> = { en, am, om, so };

/** The visitor's language (from the cookie the language button sets). */
export const getLocale = cache(async (): Promise<Locale> => {
  const v = (await cookies()).get(LOCALE_COOKIE)?.value;
  return isLocale(v) ? v : DEFAULT_LOCALE;
});

export async function getI18n() {
  const locale = await getLocale();
  return { locale, t: DICTS[locale] };
}

/** Birr per 1 US dollar, or null when not set (then dollar prices are hidden). */
export const getUsdRate = cache(async (): Promise<number | null> => {
  const { data, error } = await publicClient().from("site_settings").select("usd_rate").maybeSingle();
  if (error || !data?.usd_rate) return null;
  const rate = Number(data.usd_rate);
  return rate > 0 ? rate : null;
});

/** Translate a message that came from a server action or the database. */
export function tm(t: Dict, msg: string) {
  return t.msgs[msg] ?? msg;
}
