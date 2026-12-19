"use client";

import { useActionState, useState } from "react";
import { ImagePlus, Trash2 } from "lucide-react";
import { savePaymentMethod } from "@/app/actions/admin";
import { createClient } from "@/lib/supabase/client";
import { SubmitButton } from "@/components/ui/SubmitButton";
import { FormMessage } from "@/components/ui/FormMessage";
import { MethodLogo } from "@/components/payments/MethodLogo";
import { useI18n } from "@/components/i18n/I18nProvider";
import type { PaymentMethod } from "@/lib/types";

const MAX_LOGO = 1024 * 1024;

export function PaymentMethodForm({ method }: { method?: PaymentMethod }) {
  const [state, action] = useActionState(savePaymentMethod, null);
  const { t } = useI18n();
  const a = t.admin;
  const id = method?.id ?? "new";
  const [name, setName] = useState(method?.name ?? "");
  const [logoPath, setLogoPath] = useState(method?.logo_path ?? "");
  const [uploading, setUploading] = useState(false);
  const [logoError, setLogoError] = useState("");

  async function onLogo(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    setLogoError("");
    if (!/^image\/(png|jpeg|webp)$/.test(file.type) || file.size > MAX_LOGO) { setLogoError(a.logoBad); return; }
    setUploading(true);
    const ext = file.type === "image/png" ? "png" : file.type === "image/webp" ? "webp" : "jpg";
    const path = `payment-logos/${crypto.randomUUID()}.${ext}`;
    const { error } = await createClient().storage.from("public-assets").upload(path, file, { contentType: file.type, cacheControl: "31536000" });
    setUploading(false);
    if (error) { setLogoError(a.logoFailed); return; }
    setLogoPath(path); // saved with the rest of the form
  }

  return (
    <form action={action} className="space-y-3">
      <input type="hidden" name="id" value={method?.id ?? ""} />
      <input type="hidden" name="logo_path" value={logoPath} />

      <div className="flex flex-wrap items-center gap-3 rounded-2xl bg-canvas p-3">
        <MethodLogo name={name || "?"} logoPath={logoPath || null} size={56} />
        <div className="flex-1">
          <p className="label mb-0.5">{a.logo}</p>
          <p className="text-xs text-muted">{a.logoHint}</p>
          {uploading && <p className="text-sm font-bold text-plum-700">{a.logoUploading}</p>}
          {logoError && <p role="alert" className="text-sm font-bold text-red-700">{logoError}</p>}
        </div>
        <label className="btn-secondary cursor-pointer">
          <ImagePlus size={18} /> {logoPath ? a.logoChange : a.logoUpload}
          <input type="file" accept="image/png,image/jpeg,image/webp" onChange={onLogo} className="sr-only" disabled={uploading} />
        </label>
        {logoPath && (
          <button type="button" onClick={() => setLogoPath("")} className="btn-secondary text-red-700" aria-label={a.logoRemove}>
            <Trash2 size={18} />
          </button>
        )}
      </div>

      <div className="grid gap-3 sm:grid-cols-3">
        <div>
          <label htmlFor={`name-${id}`} className="label">{a.name}</label>
          <input id={`name-${id}`} name="name" value={name} onChange={(e) => setName(e.target.value)} placeholder="Telebirr / CBE / Dahabshiil" required className="input" />
        </div>
        <div>
          <label htmlFor={`an-${id}`} className="label">{a.accountName}</label>
          <input id={`an-${id}`} name="account_name" defaultValue={method?.account_name} required className="input" />
        </div>
        <div>
          <label htmlFor={`num-${id}`} className="label">{a.accountNumber}</label>
          <input id={`num-${id}`} name="account_number" defaultValue={method?.account_number} required className="input font-mono" />
        </div>
      </div>
      <div>
        <label htmlFor={`cur-${id}`} className="label">{a.currency}</label>
        <select id={`cur-${id}`} name="currency" defaultValue={method?.currency ?? "ETB"} className="input sm:w-64">
          <option value="ETB">{a.currencyEtb}</option>
          <option value="USD">{a.currencyUsd}</option>
        </select>
      </div>
      <div>
        <label htmlFor={`ins-${id}`} className="label">{a.instructions}</label>
        <textarea id={`ins-${id}`} name="instructions" rows={2} defaultValue={method?.instructions} className="input"
          placeholder={a.instructionsPh} />
      </div>
      <div className="flex flex-wrap items-center gap-4">
        <label className="flex items-center gap-2 text-sm">
          <input type="checkbox" name="is_active" defaultChecked={method?.is_active ?? true} className="h-5 w-5 accent-brand-600" /> {a.show}
        </label>
        <label className="flex items-center gap-2 text-sm">
          {a.order} <input name="sort_order" type="number" min={0} max={100} defaultValue={method?.sort_order ?? 0} className="input w-20" />
        </label>
        <SubmitButton className="btn-primary">{method ? t.common.save : a.add}</SubmitButton>
      </div>
      <FormMessage state={state} />
    </form>
  );
}
