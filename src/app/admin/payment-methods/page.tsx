import type { Metadata } from "next";
import { createClient } from "@/lib/supabase/server";
import { getI18n } from "@/lib/i18n/server";
import { PageHeader } from "@/components/ui/PageHeader";
import { PaymentMethodForm } from "@/components/admin/PaymentMethodForm";
import { ExchangeRateForm } from "@/components/admin/ExchangeRateForm";
import type { PaymentMethod } from "@/lib/types";

export const metadata: Metadata = { title: "Payment methods" };

export default async function PaymentMethodsPage() {
  const supabase = await createClient();
  const [{ data }, { t }] = await Promise.all([
    supabase.from("payment_methods").select("*").order("sort_order").order("id"),
    getI18n(),
  ]);
  return (
    <div className="max-w-3xl space-y-4">
      <PageHeader title={t.admin.methodsTitle} subtitle={t.admin.methodsSub} />
      <div id="rate" className="card scroll-mt-24 border-2 border-sage-200"><ExchangeRateForm /></div>
      {((data ?? []) as PaymentMethod[]).map((m) => (
        <div key={m.id} className="card"><PaymentMethodForm method={m} /></div>
      ))}
      <div className="card border-dashed">
        <h2 className="mb-3 font-semibold">{t.admin.addMethod}</h2>
        <PaymentMethodForm />
      </div>
    </div>
  );
}
