"use client";

import { useActionState } from "react";
import { DollarSign } from "lucide-react";
import { saveUsdRate } from "@/app/actions/admin";
import { SubmitButton } from "@/components/ui/SubmitButton";
import { FormMessage } from "@/components/ui/FormMessage";
import { useI18n } from "@/components/i18n/I18nProvider";
import { fmt } from "@/lib/i18n/config";
import { birrText, usdText } from "@/lib/format";

/** Admins (and doctors with admin access) write how many Birr one US dollar costs. */
export function ExchangeRateForm() {
  const { t, usdRate } = useI18n();
  const [state, action] = useActionState(saveUsdRate, null);
  const r = t.rate;
  return (
    <form action={action} className="space-y-4">
      <div className="flex items-start gap-3">
        <span className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl bg-sage-50 text-sage-700"><DollarSign size={24} /></span>
        <div>
          <h2 className="text-lg font-extrabold">{r.title}</h2>
          <p className="text-[15px] text-muted">{r.text}</p>
        </div>
      </div>
      <p className={`rounded-2xl px-4 py-3 text-lg font-extrabold ${usdRate ? "bg-sage-50 text-sage-700" : "bg-amber-50 text-amber-800"}`}>
        {usdRate ? fmt(r.current, { rate: usdRate.toLocaleString("en-US") }) : r.notSet}
        {usdRate && <span className="block text-sm font-bold text-sage-700/80">{birrText(500, t)} = {usdText(500, usdRate, t)}</span>}
      </p>
      <div className="flex flex-wrap items-end gap-3">
        <div>
          <label htmlFor="usd_rate" className="label">{r.label}</label>
          <div className="flex items-center gap-2">
            <span className="font-bold text-muted" dir="ltr">1 $ =</span>
            <input id="usd_rate" name="usd_rate" type="number" inputMode="decimal" step="0.01" min="0.01" required
              defaultValue={usdRate ?? ""} placeholder="200" className="input w-36 text-lg font-bold" />
            <span className="font-bold text-muted">{fmt(t.money.birr, { n: "" }).trim()}</span>
          </div>
        </div>
        <SubmitButton className="btn-primary">{r.save}</SubmitButton>
      </div>
      <FormMessage state={state} />
    </form>
  );
}
