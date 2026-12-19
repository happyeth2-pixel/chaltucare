"use client";

import { useActionState, useState } from "react";
import { addDoctorNote, cancelAppointment, completeAppointment, submitReview } from "@/app/actions/appointments";
import { SubmitButton } from "@/components/ui/SubmitButton";
import { FormMessage } from "@/components/ui/FormMessage";
import { useI18n } from "@/components/i18n/I18nProvider";
import { fmt } from "@/lib/i18n/config";

export function CancelButton({ appointmentId, label }: { appointmentId: string; label?: string }) {
  const [state, action] = useActionState(cancelAppointment, null);
  const { t } = useI18n();
  return (
    <form action={action} onSubmit={(e) => { if (!confirm(t.forms.cancelConfirm)) e.preventDefault(); }} className="space-y-2">
      <input type="hidden" name="appointment_id" value={appointmentId} />
      <FormMessage state={state} />
      {!state?.ok && <SubmitButton className="btn-secondary w-full text-red-700" pendingText={t.forms.cancelling}>{label ?? t.appt.cancelBooking}</SubmitButton>}
    </form>
  );
}

export function CompleteForm({ appointmentId }: { appointmentId: string }) {
  const [state, action] = useActionState(completeAppointment, null);
  const { t } = useI18n();
  const f = t.forms;
  return (
    <form action={action} className="space-y-3"
      onSubmit={(e) => { if (!confirm(f.finishConfirm)) e.preventDefault(); }}>
      <input type="hidden" name="appointment_id" value={appointmentId} />
      <label htmlFor="summary" className="label">{f.summaryLabel}</label>
      <textarea id="summary" name="summary" rows={4} maxLength={5000} className="input"
        placeholder={f.summaryPh} />
      <p className="hint">{f.summaryHint}</p>
      <FormMessage state={state} />
      <SubmitButton className="btn-primary w-full" pendingText={f.finishing}>{f.finish}</SubmitButton>
    </form>
  );
}

export function NoteForm({ appointmentId }: { appointmentId: string }) {
  const [state, action] = useActionState(addDoctorNote, null);
  const { t } = useI18n();
  return (
    <form action={action} className="space-y-3">
      <input type="hidden" name="appointment_id" value={appointmentId} />
      <label htmlFor="note" className="label">{t.forms.noteLabel}</label>
      <textarea id="note" name="note" rows={3} maxLength={10000} required className="input" />
      <FormMessage state={state} />
      <SubmitButton className="btn-secondary w-full">{t.forms.saveNote}</SubmitButton>
    </form>
  );
}

export function ReviewForm({ appointmentId, doctorId }: { appointmentId: string; doctorId: string }) {
  const [state, action] = useActionState(submitReview, null);
  const [rating, setRating] = useState(0);
  const { t, tm } = useI18n();
  const f = t.forms;
  if (state?.ok) return <p className="alert-ok">{tm(state.ok)}</p>;
  return (
    <form action={action} className="space-y-3">
      <input type="hidden" name="appointment_id" value={appointmentId} />
      <input type="hidden" name="doctor_id" value={doctorId} />
      <input type="hidden" name="rating" value={rating} />
      <p className="label">{f.reviewTitle}</p>
      <div className="flex gap-1" role="radiogroup" aria-label={f.rating}>
        {[1, 2, 3, 4, 5].map((n) => (
          <button key={n} type="button" role="radio" aria-checked={rating === n} aria-label={fmt(f.stars, { n })}
            onClick={() => setRating(n)} className={`text-3xl ${n <= rating ? "text-amber-500" : "text-line"}`}>★</button>
        ))}
      </div>
      <textarea name="comment" rows={2} maxLength={1000} className="input" placeholder={f.reviewPh} />
      <FormMessage state={state} />
      <SubmitButton className="btn-primary">{f.sendFeedback}</SubmitButton>
    </form>
  );
}
