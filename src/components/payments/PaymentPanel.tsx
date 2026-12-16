"use client";

import { useActionState, useState } from "react";
import { submitPayment } from "@/app/actions/appointments";
import { createClient } from "@/lib/supabase/client";
import { SubmitButton } from "@/components/ui/SubmitButton";
import { FormMessage } from "@/components/ui/FormMessage";
import { formatBirr } from "@/lib/format";
import type { PaymentMethod } from "@/lib/types";

const MAX = 5 * 1024 * 1024;

export function PaymentPanel({
  appointmentId, userId, amount, methods, rejectionReason,
}: { appointmentId: string; userId: string; amount: number; methods: PaymentMethod[]; rejectionReason: string | null }) {
  const [state, action] = useActionState(submitPayment, null);
  const [methodId, setMethodId] = useState<number | null>(methods.length === 1 ? methods[0].id : null);
  const [receiptPath, setReceiptPath] = useState("");
  const [preview, setPreview] = useState("");
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState("");
  const method = methods.find((m) => m.id === methodId);

  if (state?.ok) return <p className="alert-ok">{state.ok}</p>;

  async function onFile(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadError(""); setReceiptPath("");
    if (!/^image\/(jpeg|png|webp)$/.test(file.type)) { setUploadError("Upload a screenshot image (JPG or PNG)."); return; }
    if (file.size > MAX) { setUploadError("Image is too large (max 5 MB)."); return; }
    setPreview(URL.createObjectURL(file));
    setUploading(true);
    const ext = file.type === "image/png" ? "png" : file.type === "image/webp" ? "webp" : "jpg";
    const path = `${userId}/${appointmentId}/${Date.now()}.${ext}`;
    const { error } = await createClient().storage.from("receipts").upload(path, file, { contentType: file.type });
    setUploading(false);
    if (error) { setUploadError("Upload failed. Please try again."); setPreview(""); return; }
    setReceiptPath(path);
  }

  if (!methods.length) return <p className="alert-info">Payment details are being set up. Please check back shortly.</p>;

  return (
    <form action={action} className="space-y-5">
      <input type="hidden" name="appointment_id" value={appointmentId} />
      <input type="hidden" name="method_id" value={methodId ?? ""} />
      <input type="hidden" name="receipt_path" value={receiptPath} />

      {rejectionReason && (
        <p className="alert-error"><strong>Your last payment was not accepted:</strong> {rejectionReason}. Please check and send it again.</p>
      )}

      <div className="rounded-xl bg-brand-50 p-4 text-center">
        <p className="text-sm text-brand-900">Amount to pay</p>
        <p className="text-3xl font-extrabold text-brand-700">{formatBirr(amount)}</p>
      </div>

      <fieldset>
        <legend className="label text-base">1. Choose how you will pay</legend>
        <div className="grid gap-2 sm:grid-cols-2">
          {methods.map((m) => (
            <button key={m.id} type="button" onClick={() => setMethodId(m.id)} aria-pressed={methodId === m.id}
              className={`rounded-xl border-2 p-3 text-left font-semibold ${methodId === m.id ? "border-brand-600 bg-brand-50" : "border-line bg-white"}`}>
              {m.name}
            </button>
          ))}
        </div>
      </fieldset>

      {method && (
        <div className="rounded-xl border border-line p-4">
          <p className="label text-base">2. Send {formatBirr(amount)} to:</p>
          <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-1">
            <dt className="text-muted">Name</dt><dd className="font-semibold">{method.account_name}</dd>
            <dt className="text-muted">Number</dt>
            <dd className="flex items-center gap-2 font-mono text-lg font-bold">
              {method.account_number}
              <button type="button" onClick={() => navigator.clipboard?.writeText(method.account_number)}
                className="rounded-lg border border-line px-2 py-0.5 font-sans text-xs font-medium">Copy</button>
            </dd>
          </dl>
          {method.instructions && <p className="mt-3 whitespace-pre-line text-sm text-muted">{method.instructions}</p>}
        </div>
      )}

      <div>
        <label htmlFor="receipt" className="label text-base">3. Upload a screenshot of the receipt</label>
        <input id="receipt" type="file" accept="image/jpeg,image/png,image/webp" onChange={onFile}
          className="block w-full text-sm file:mr-3 file:rounded-xl file:border-0 file:bg-brand-600 file:px-4 file:py-2.5 file:font-semibold file:text-white" />
        {uploading && <p className="hint">Uploading…</p>}
        {uploadError && <p className="mt-1 text-sm text-red-700">{uploadError}</p>}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        {preview && <img src={preview} alt="Receipt preview" className="mt-3 max-h-56 rounded-lg border border-line" />}
      </div>

      <div>
        <label htmlFor="transaction_ref" className="label text-base">4. Transaction ID <span className="font-normal text-muted">(optional)</span></label>
        <input id="transaction_ref" name="transaction_ref" maxLength={100} className="input font-mono" placeholder="e.g. FT24123ABC45" />
        <p className="hint">If you have it, it&apos;s in the payment SMS or receipt. It helps us confirm your payment faster.</p>
      </div>

      <FormMessage state={state} />
      <SubmitButton className="btn-primary btn-lg w-full" pendingText="Sending…">I have paid — send for checking</SubmitButton>
    </form>
  );
}
