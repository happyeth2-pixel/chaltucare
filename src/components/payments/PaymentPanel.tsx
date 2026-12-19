"use client";

import { useActionState, useState } from "react";
import { Check, Copy } from "lucide-react";
import { submitPayment } from "@/app/actions/appointments";
import { createClient } from "@/lib/supabase/client";
import { SubmitButton } from "@/components/ui/SubmitButton";
import { FormMessage } from "@/components/ui/FormMessage";
import { useI18n } from "@/components/i18n/I18nProvider";
import { fmt } from "@/lib/i18n/config";
import { birrText, usdText } from "@/lib/format";
import { MethodLogo } from "./MethodLogo";
import type { PaymentMethod } from "@/lib/types";

const MAX = 5 * 1024 * 1024;

export function PaymentPanel({
  appointmentId, userId, amount, methods, rejectionReason,
}: { appointmentId: string; userId: string; amount: number; methods: PaymentMethod[]; rejectionReason: string | null }) {
  const [state, action] = useActionState(submitPayment, null);
  const { t, tm, usdRate } = useI18n();
  const p = t.payment;
  const [methodId, setMethodId] = useState<number | null>(methods.length === 1 ? methods[0].id : null);
  const [receiptPath, setReceiptPath] = useState("");
  const [preview, setPreview] = useState("");
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState("");
  const [copied, setCopied] = useState(false);
  const method = methods.find((m) => m.id === methodId);

  const birr = birrText(amount, t);
  const usd = usdText(amount, usdRate, t);
  // Dollar methods (e.g. Dahabshiil) ask for the dollar amount; Birr methods for Birr.
  const sendAmount = method?.currency === "USD" && usd ? usd : birr;

  if (state?.ok) return <p className="alert-ok">{tm(state.ok)}</p>;

  async function onFile(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadError(""); setReceiptPath("");
    if (!/^image\/(jpeg|png|webp)$/.test(file.type)) { setUploadError(p.badType); return; }
    if (file.size > MAX) { setUploadError(p.tooBig); return; }
    setPreview(URL.createObjectURL(file));
    setUploading(true);
    const ext = file.type === "image/png" ? "png" : file.type === "image/webp" ? "webp" : "jpg";
    const path = `${userId}/${appointmentId}/${Date.now()}.${ext}`;
    const { error } = await createClient().storage.from("receipts").upload(path, file, { contentType: file.type });
    setUploading(false);
    if (error) { setUploadError(p.uploadFailed); setPreview(""); return; }
    setReceiptPath(path);
  }

  if (!methods.length) return <p className="alert-info">{p.setup}</p>;

  return (
    <form action={action} className="space-y-5">
      <input type="hidden" name="appointment_id" value={appointmentId} />
      <input type="hidden" name="method_id" value={methodId ?? ""} />
      <input type="hidden" name="receipt_path" value={receiptPath} />

      {rejectionReason && (
        <p className="alert-error"><strong>{p.rejected}</strong> {rejectionReason}. {p.rejectedEnd}</p>
      )}

      {/* The amount, big, in Birr and US dollars */}
      <div className="rounded-3xl bg-gradient-to-br from-plum-50 to-coral-50 p-5 text-center">
        <p className="text-sm font-bold text-plum-800">{p.amount}</p>
        <div className={`mt-1 grid gap-2 ${usd ? "grid-cols-2 divide-x divide-plum-100" : ""}`}>
          <p className="text-3xl font-extrabold text-plum-700 sm:text-4xl">{birr}</p>
          {usd && <p className="text-3xl font-extrabold text-sage-700 sm:text-4xl" dir="ltr">{usd}</p>}
        </div>
        {usd && usdRate && <p className="mt-2 text-xs font-bold text-muted">{fmt(t.money.rateNote, { rate: usdRate.toLocaleString("en-US") })}</p>}
      </div>

      <fieldset>
        <legend className="label text-base">{p.choose}</legend>
        <div className="grid gap-2 sm:grid-cols-2">
          {methods.map((m) => (
            <button key={m.id} type="button" onClick={() => setMethodId(m.id)} aria-pressed={methodId === m.id}
              className={`flex items-center gap-3 rounded-2xl border-2 p-3 text-left transition active:scale-[0.98] ${methodId === m.id ? "border-coral-600 bg-coral-50" : "border-line bg-white hover:border-plum-200"}`}>
              <MethodLogo name={m.name} logoPath={m.logo_path} size={48} />
              <span className="min-w-0 flex-1">
                <span className="block font-extrabold">{m.name}</span>
                <span className="block text-xs font-bold text-muted">{m.currency === "USD" ? p.inDollars : p.inBirr}</span>
              </span>
              {methodId === m.id && <Check size={20} className="shrink-0 text-coral-600" />}
            </button>
          ))}
        </div>
      </fieldset>

      {method && (
        <div className="rounded-2xl border border-line p-4">
          <p className="label text-base">{fmt(p.sendTo, { amount: sendAmount })}</p>
          {method.currency === "USD" && usd && <p className="-mt-1 mb-2 text-sm text-muted">{fmt(p.sameAs, { amount: birr })}</p>}
          <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-1">
            <dt className="text-muted">{p.name}</dt><dd className="font-semibold">{method.account_name}</dd>
            <dt className="text-muted">{p.number}</dt>
            <dd className="flex flex-wrap items-center gap-2 font-mono text-lg font-bold">
              {method.account_number}
              <button type="button" onClick={() => { void navigator.clipboard?.writeText(method.account_number); setCopied(true); setTimeout(() => setCopied(false), 1500); }}
                className="inline-flex items-center gap-1 rounded-lg border border-line px-2 py-0.5 font-sans text-xs font-bold">
                {copied ? <Check size={13} /> : <Copy size={13} />} {copied ? t.common.copied : t.common.copy}
              </button>
            </dd>
          </dl>
          {method.instructions && <p className="mt-3 whitespace-pre-line text-sm text-muted">{method.instructions}</p>}
        </div>
      )}

      <div>
        <label htmlFor="receipt" className="label text-base">{p.upload}</label>
        <input id="receipt" type="file" accept="image/jpeg,image/png,image/webp" onChange={onFile}
          className="block w-full text-sm file:mr-3 file:rounded-xl file:border-0 file:bg-brand-600 file:px-4 file:py-2.5 file:font-semibold file:text-white" />
        {uploading && <p className="hint">{p.uploading}</p>}
        {uploadError && <p className="mt-1 text-sm text-red-700">{uploadError}</p>}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        {preview && <img src={preview} alt={p.preview} className="mt-3 max-h-56 rounded-lg border border-line" />}
      </div>

      <div>
        <label htmlFor="transaction_ref" className="label text-base">{p.txid} <span className="font-normal text-muted">{t.common.optional}</span></label>
        <input id="transaction_ref" name="transaction_ref" maxLength={100} className="input font-mono" placeholder={p.txidPh} />
        <p className="hint">{p.txidHint}</p>
      </div>

      <FormMessage state={state} />
      <SubmitButton className="btn-primary btn-lg w-full" pendingText={p.sending}>{p.submit}</SubmitButton>
    </form>
  );
}
