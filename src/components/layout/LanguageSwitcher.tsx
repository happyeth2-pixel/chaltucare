"use client";

import { useEffect, useRef, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Check, Globe, Loader2 } from "lucide-react";
import { setLocale } from "@/app/actions/locale";
import { LOCALES, LOCALE_NAMES, LOCALE_SHORT, type Locale } from "@/lib/i18n/config";
import { useI18n } from "@/components/i18n/I18nProvider";

/** Globe button in the header. Opens a list of the four languages, each written in itself. */
export function LanguageSwitcher() {
  const { locale, t } = useI18n();
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [pending, start] = useTransition();
  const box = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const close = (e: MouseEvent | KeyboardEvent) => {
      if (e instanceof KeyboardEvent ? e.key === "Escape" : !box.current?.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("mousedown", close);
    document.addEventListener("keydown", close);
    return () => { document.removeEventListener("mousedown", close); document.removeEventListener("keydown", close); };
  }, [open]);

  const choose = (l: Locale) => {
    setOpen(false);
    if (l === locale) return;
    start(async () => { await setLocale(l); router.refresh(); });
  };

  return (
    <div ref={box} className="relative">
      <button type="button" onClick={() => setOpen((o) => !o)} aria-haspopup="listbox" aria-expanded={open}
        aria-label={`${t.common.language}: ${LOCALE_NAMES[locale]}`}
        className="flex min-h-11 items-center gap-1.5 rounded-xl px-2.5 text-[14px] font-bold text-ink hover:bg-plum-50">
        {pending ? <Loader2 size={18} className="animate-spin" aria-hidden /> : <Globe size={18} aria-hidden />}
        <span>{LOCALE_SHORT[locale]}</span>
      </button>
      {open && (
        <ul role="listbox" aria-label={t.common.language}
          className="lang-pop absolute right-0 z-50 mt-1 w-52 overflow-hidden rounded-2xl border border-line bg-paper p-1.5 shadow-xl shadow-plum-900/15">
          {LOCALES.map((l) => (
            <li key={l} role="option" aria-selected={l === locale}>
              <button type="button" onClick={() => choose(l)} lang={l}
                className={`flex w-full items-center justify-between gap-3 rounded-xl px-3.5 py-3 text-left text-[16px] font-bold ${l === locale ? "bg-plum-50 text-plum-800" : "hover:bg-canvas"}`}>
                {LOCALE_NAMES[l]}
                {l === locale && <Check size={18} className="text-coral-600" aria-hidden />}
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
