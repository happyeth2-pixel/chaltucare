"use client";

import { useActionState, useState } from "react";
import { addDoctorNote, cancelAppointment, completeAppointment, submitReview } from "@/app/actions/appointments";
import { SubmitButton } from "@/components/ui/SubmitButton";
import { FormMessage } from "@/components/ui/FormMessage";

export function CancelButton({ appointmentId, label = "Cancel booking" }: { appointmentId: string; label?: string }) {
  const [state, action] = useActionState(cancelAppointment, null);
  return (
    <form action={action} onSubmit={(e) => { if (!confirm("Cancel this consultation?")) e.preventDefault(); }} className="space-y-2">
      <input type="hidden" name="appointment_id" value={appointmentId} />
      <FormMessage state={state} />
      {!state?.ok && <SubmitButton className="btn-secondary w-full text-red-700" pendingText="Cancelling…">{label}</SubmitButton>}
    </form>
  );
}

export function CompleteForm({ appointmentId }: { appointmentId: string }) {
  const [state, action] = useActionState(completeAppointment, null);
  return (
    <form action={action} className="space-y-3"
      onSubmit={(e) => { if (!confirm("End this consultation? The chat and call will close.")) e.preventDefault(); }}>
      <input type="hidden" name="appointment_id" value={appointmentId} />
      <label htmlFor="summary" className="label">Summary for the patient</label>
      <textarea id="summary" name="summary" rows={4} maxLength={5000} className="input"
        placeholder="Advice, medicines, when to seek in-person care…" />
      <p className="hint">The patient will see this.</p>
      <FormMessage state={state} />
      <SubmitButton className="btn-primary w-full" pendingText="Finishing…">Finish consultation</SubmitButton>
    </form>
  );
}

export function NoteForm({ appointmentId }: { appointmentId: string }) {
  const [state, action] = useActionState(addDoctorNote, null);
  return (
    <form action={action} className="space-y-3">
      <input type="hidden" name="appointment_id" value={appointmentId} />
      <label htmlFor="note" className="label">Add a private note</label>
      <textarea id="note" name="note" rows={3} maxLength={10000} required className="input" />
      <FormMessage state={state} />
      <SubmitButton className="btn-secondary w-full">Save note</SubmitButton>
    </form>
  );
}

export function ReviewForm({ appointmentId, doctorId }: { appointmentId: string; doctorId: string }) {
  const [state, action] = useActionState(submitReview, null);
  const [rating, setRating] = useState(0);
  if (state?.ok) return <p className="alert-ok">{state.ok}</p>;
  return (
    <form action={action} className="space-y-3">
      <input type="hidden" name="appointment_id" value={appointmentId} />
      <input type="hidden" name="doctor_id" value={doctorId} />
      <input type="hidden" name="rating" value={rating} />
      <p className="label">How was your consultation?</p>
      <div className="flex gap-1" role="radiogroup" aria-label="Rating">
        {[1, 2, 3, 4, 5].map((n) => (
          <button key={n} type="button" role="radio" aria-checked={rating === n} aria-label={`${n} star${n > 1 ? "s" : ""}`}
            onClick={() => setRating(n)} className={`text-3xl ${n <= rating ? "text-amber-500" : "text-line"}`}>★</button>
        ))}
      </div>
      <textarea name="comment" rows={2} maxLength={1000} className="input" placeholder="Anything to add? (optional, shown publicly without your name)" />
      <FormMessage state={state} />
      <SubmitButton className="btn-primary">Send feedback</SubmitButton>
    </form>
  );
}
