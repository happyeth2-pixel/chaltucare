"use client";

import { useActionState, useState } from "react";
import { reviewPayment } from "@/app/actions/appointments";
import { SubmitButton } from "@/components/ui/SubmitButton";
import { FormMessage } from "@/components/ui/FormMessage";

const REASONS = ["Money not received", "Wrong amount", "Transaction ID does not match", "Screenshot is unclear"];

export function ReviewActions({ appointmentId }: { appointmentId: string }) {
  const [state, action] = useActionState(reviewPayment, null);
  const [rejecting, setRejecting] = useState(false);
  if (state?.ok) return <p className="alert-ok">{state.ok}</p>;
  return (
    <form action={action} className="space-y-3">
      <input type="hidden" name="appointment_id" value={appointmentId} />
      {rejecting ? (
        <>
          <label htmlFor={`reason-${appointmentId}`} className="label">Why is it rejected? (the patient sees this)</label>
          <input id={`reason-${appointmentId}`} name="reason" list={`reasons-${appointmentId}`} required className="input" />
          <datalist id={`reasons-${appointmentId}`}>{REASONS.map((r) => <option key={r} value={r} />)}</datalist>
          <input type="hidden" name="decision" value="reject" />
          <FormMessage state={state} />
          <div className="flex gap-2">
            <SubmitButton className="btn-danger">Reject payment</SubmitButton>
            <button type="button" onClick={() => setRejecting(false)} className="btn-secondary">Back</button>
          </div>
        </>
      ) : (
        <>
          <input type="hidden" name="decision" value="approve" />
          <FormMessage state={state} />
          <div className="flex gap-2">
            <SubmitButton className="btn-primary" pendingText="Approving…">Approve</SubmitButton>
            <button type="button" onClick={() => setRejecting(true)} className="btn-secondary text-red-700">Reject</button>
          </div>
        </>
      )}
    </form>
  );
}
