"use client";

import { useActionState } from "react";
import { applyAsDoctor } from "@/app/actions/doctor";
import { SubmitButton } from "@/components/ui/SubmitButton";
import { FormMessage } from "@/components/ui/FormMessage";
import { useI18n } from "@/components/i18n/I18nProvider";

export function ApplyForm() {
  const [state, action] = useActionState(applyAsDoctor, null);
  const { t, tm } = useI18n();
  const k = t.apply;
  if (state?.ok) return <p className="alert-ok">{tm(state.ok)}</p>;
  return (
    <form action={action} className="space-y-4">
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="specialty" className="label">{k.specialty}</label>
          <input id="specialty" name="specialty" required placeholder={k.specialtyPh} className="input" />
        </div>
        <div>
          <label htmlFor="years_experience" className="label">{k.years}</label>
          <input id="years_experience" name="years_experience" type="number" min={0} max={80} defaultValue={0} className="input" />
        </div>
      </div>
      <div>
        <label htmlFor="license_number" className="label">{k.license}</label>
        <input id="license_number" name="license_number" required className="input font-mono" />
        <p className="hint">{k.licenseHint}</p>
      </div>
      <div>
        <label htmlFor="qualifications" className="label">{k.qualifications}</label>
        <textarea id="qualifications" name="qualifications" rows={2} className="input" placeholder={k.qualPh} />
      </div>
      <div>
        <label htmlFor="bio" className="label">{k.bio}</label>
        <textarea id="bio" name="bio" rows={3} className="input" />
      </div>
      <FormMessage state={state} />
      <SubmitButton className="btn-primary w-full">{k.send}</SubmitButton>
    </form>
  );
}
