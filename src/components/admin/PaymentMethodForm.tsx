"use client";

import { useActionState } from "react";
import { savePaymentMethod } from "@/app/actions/admin";
import { SubmitButton } from "@/components/ui/SubmitButton";
import { FormMessage } from "@/components/ui/FormMessage";
import type { PaymentMethod } from "@/lib/types";

export function PaymentMethodForm({ method }: { method?: PaymentMethod }) {
  const [state, action] = useActionState(savePaymentMethod, null);
  const id = method?.id ?? "new";
  return (
    <form action={action} className="space-y-3">
      <input type="hidden" name="id" value={method?.id ?? ""} />
      <div className="grid gap-3 sm:grid-cols-3">
        <div>
          <label htmlFor={`name-${id}`} className="label">Name</label>
          <input id={`name-${id}`} name="name" defaultValue={method?.name} placeholder="Telebirr" required className="input" />
        </div>
        <div>
          <label htmlFor={`an-${id}`} className="label">Account name</label>
          <input id={`an-${id}`} name="account_name" defaultValue={method?.account_name} required className="input" />
        </div>
        <div>
          <label htmlFor={`num-${id}`} className="label">Account / phone number</label>
          <input id={`num-${id}`} name="account_number" defaultValue={method?.account_number} required className="input font-mono" />
        </div>
      </div>
      <div>
        <label htmlFor={`ins-${id}`} className="label">Instructions for the patient (optional)</label>
        <textarea id={`ins-${id}`} name="instructions" rows={2} defaultValue={method?.instructions} className="input"
          placeholder="e.g. Open Telebirr → Send money → enter the number above" />
      </div>
      <div className="flex flex-wrap items-center gap-4">
        <label className="flex items-center gap-2 text-sm">
          <input type="checkbox" name="is_active" defaultChecked={method?.is_active ?? true} className="h-5 w-5 accent-brand-600" /> Show to patients
        </label>
        <label className="flex items-center gap-2 text-sm">
          Order <input name="sort_order" type="number" min={0} max={100} defaultValue={method?.sort_order ?? 0} className="input w-20" />
        </label>
        <SubmitButton className="btn-primary">{method ? "Save" : "Add method"}</SubmitButton>
      </div>
      <FormMessage state={state} />
    </form>
  );
}
