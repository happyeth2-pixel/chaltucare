import type { Metadata } from "next";
import { createClient } from "@/lib/supabase/server";
import { PageHeader } from "@/components/ui/PageHeader";
import { PaymentMethodForm } from "@/components/admin/PaymentMethodForm";
import type { PaymentMethod } from "@/lib/types";

export const metadata: Metadata = { title: "Payment methods" };

export default async function PaymentMethodsPage() {
  const supabase = await createClient();
  const { data } = await supabase.from("payment_methods").select("*").order("sort_order").order("id");
  return (
    <div className="max-w-3xl space-y-4">
      <PageHeader title="Payment methods" subtitle="Where patients send money. Shown on the payment screen." />
      {((data ?? []) as PaymentMethod[]).map((m) => (
        <div key={m.id} className="card"><PaymentMethodForm method={m} /></div>
      ))}
      <div className="card border-dashed">
        <h2 className="mb-3 font-semibold">Add a payment method</h2>
        <PaymentMethodForm />
      </div>
    </div>
  );
}
