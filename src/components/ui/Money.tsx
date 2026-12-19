"use client";

import { useI18n } from "@/components/i18n/I18nProvider";
import { birrText, usdText } from "@/lib/format";

/**
 * A price in Birr and, when an exchange rate is set, in US dollars — both big.
 * `stack` puts dollars on a second line; `inline` puts them side by side.
 */
export function Money({ birr, layout = "inline", className = "", usdClassName = "" }: {
  birr: number; layout?: "inline" | "stack"; className?: string; usdClassName?: string;
}) {
  const { t, usdRate } = useI18n();
  const usd = usdText(birr, usdRate, t);
  return (
    <span className={`${layout === "stack" ? "inline-flex flex-col leading-tight" : "inline-flex flex-wrap items-baseline gap-x-2"} ${className}`}>
      <span className="whitespace-nowrap">{birrText(birr, t)}</span>
      {usd && <span className={`whitespace-nowrap text-sage-700 ${usdClassName}`} dir="ltr">{layout === "inline" ? "· " : ""}{usd}</span>}
    </span>
  );
}
