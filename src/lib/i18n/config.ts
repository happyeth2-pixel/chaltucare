export const LOCALES = ["en", "am", "om", "so"] as const;
export type Locale = (typeof LOCALES)[number];
export const DEFAULT_LOCALE: Locale = "en";
export const LOCALE_COOKIE = "lang";

/** Each language written in itself, so people recognise their own. */
export const LOCALE_NAMES: Record<Locale, string> = {
  en: "English",
  am: "አማርኛ",
  om: "Afaan Oromoo",
  so: "Soomaali",
};

/** Short label for the language button. */
export const LOCALE_SHORT: Record<Locale, string> = { en: "EN", am: "አማ", om: "OM", so: "SO" };

/** Locale used for dates and numbers. */
export const INTL_LOCALE: Record<Locale, string> = { en: "en-GB", am: "am-ET", om: "om-ET", so: "so-SO" };

export function isLocale(v: unknown): v is Locale {
  return typeof v === "string" && (LOCALES as readonly string[]).includes(v);
}

/** Replace {name} placeholders. */
export function fmt(s: string, vars: Record<string, string | number> = {}) {
  return s.replace(/\{(\w+)\}/g, (m, k: string) => (k in vars ? String(vars[k]) : m));
}
