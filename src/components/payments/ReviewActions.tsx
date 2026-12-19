"use client";

import { useActionState, useState } from "react";
import { reviewPayment } from "@/app/actions/appointments";
import { SubmitButton } from "@/components/ui/SubmitButton";
import { FormMessage } from "@/components/ui/FormMessage";
import { useI18n } from "@/components/i18n/I18nProvider";

export function ReviewActions({ appointmentId }: { appointmentId: string }) {
  const [state, action] = useActionState(reviewPayment, null);
  const [rejecting, setRejecting] = useState(false);
  const { t, tm } = useI18n();
  const a = t.admin;
  if (state?.ok) return <p className="alert-ok">{tm(state.ok)}</p>;
  return (
    <form action={action} className="space-y-3">
      <input type="hidden" name="appointment_id" value={appointmentId} />
      {rejecting ? (
        <>
          <label htmlFor={`reason-${appointmentId}`} className="label">{a.rejectWhy}</label>
          <input id={`reason-${appointmentId}`} name="reason" list={`reasons-${appointmentId}`} required className="input" />
          <datalist id={`reasons-${appointmentId}`}>{a.reasons.map((r) => <option key={r} value={r} />)}</datalist>
          <input type="hidden" name="decision" value="reject" />
          <FormMessage state={state} />
          <div className="flex gap-2">
            <SubmitButton className="btn-danger">{a.rejectPay}</SubmitButton>
            <button type="button" onClick={() => setRejecting(false)} className="btn-secondary">{t.common.back}</button>
          </div>
        </>
      ) : (
        <>
          <input type="hidden" name="decision" value="approve" />
          <FormMessage state={state} />
          <div className="flex gap-2">
            <SubmitButton className="btn-primary" pendingText={a.approving}>{a.approve}</SubmitButton>
            <button type="button" onClick={() => setRejecting(true)} className="btn-secondary text-red-700">{a.reject}</button>
          </div>
        </>
      )}
    </form>
  );
}
