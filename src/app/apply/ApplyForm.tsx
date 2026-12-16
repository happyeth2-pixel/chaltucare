"use client";

import { useActionState } from "react";
import { applyAsDoctor } from "@/app/actions/doctor";
import { SubmitButton } from "@/components/ui/SubmitButton";
import { FormMessage } from "@/components/ui/FormMessage";

export function ApplyForm() {
  const [state, action] = useActionState(applyAsDoctor, null);
  if (state?.ok) return <p className="alert-ok">{state.ok}</p>;
  return (
    <form action={action} className="space-y-4">
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="specialty" className="label">Specialty</label>
          <input id="specialty" name="specialty" required placeholder="General Practitioner" className="input" />
        </div>
        <div>
          <label htmlFor="years_experience" className="label">Years of experience</label>
          <input id="years_experience" name="years_experience" type="number" min={0} max={80} defaultValue={0} className="input" />
        </div>
      </div>
      <div>
        <label htmlFor="license_number" className="label">Medical license number</label>
        <input id="license_number" name="license_number" required className="input font-mono" />
        <p className="hint">We verify this before your profile goes live.</p>
      </div>
      <div>
        <label htmlFor="qualifications" className="label">Qualifications</label>
        <textarea id="qualifications" name="qualifications" rows={2} className="input" placeholder="MD, Addis Ababa University, 2015" />
      </div>
      <div>
        <label htmlFor="bio" className="label">Short introduction for patients</label>
        <textarea id="bio" name="bio" rows={3} className="input" />
      </div>
      <FormMessage state={state} />
      <SubmitButton className="btn-primary w-full">Send application</SubmitButton>
    </form>
  );
}
