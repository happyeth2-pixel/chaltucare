"use client";

import { useActionState } from "react";
import { saveDoctorSettings } from "@/app/actions/doctor";
import { SubmitButton } from "@/components/ui/SubmitButton";
import { FormMessage } from "@/components/ui/FormMessage";
import type { Doctor } from "@/lib/types";

export function DoctorSettingsForm({ doctor }: { doctor: Doctor }) {
  const [state, action] = useActionState(saveDoctorSettings, null);
  const modes = [
    { key: "chat", label: "Chat" }, { key: "audio", label: "Voice call" }, { key: "video", label: "Video call" },
  ] as const;
  return (
    <form action={action} className="space-y-4">
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="specialty" className="label">Specialty</label>
          <input id="specialty" name="specialty" defaultValue={doctor.specialty} required className="input" />
        </div>
        <div>
          <label htmlFor="years_experience" className="label">Years of experience</label>
          <input id="years_experience" name="years_experience" type="number" min={0} max={80} defaultValue={doctor.years_experience} className="input" />
        </div>
      </div>
      <div>
        <label htmlFor="bio" className="label">About you</label>
        <textarea id="bio" name="bio" rows={3} defaultValue={doctor.bio} className="input" />
      </div>
      <div>
        <label htmlFor="qualifications" className="label">Qualifications</label>
        <textarea id="qualifications" name="qualifications" rows={2} defaultValue={doctor.qualifications} className="input" />
      </div>

      <fieldset>
        <legend className="label">Consultation types and prices (Birr)</legend>
        <div className="space-y-2">
          {modes.map((m) => (
            <div key={m.key} className="flex items-center gap-3 rounded-xl border border-line p-3">
              <label className="flex flex-1 items-center gap-3 font-medium">
                <input type="checkbox" name={`offers_${m.key}`} defaultChecked={doctor[`offers_${m.key}`]} className="h-5 w-5 accent-brand-600" />
                {m.label}
              </label>
              <input name={`price_${m.key}`} type="number" min={0} defaultValue={doctor[`price_${m.key}`]} aria-label={`${m.label} price`} className="input w-28" />
            </div>
          ))}
        </div>
      </fieldset>

      <div>
        <label htmlFor="slot_minutes" className="label">Length of each consultation</label>
        <select id="slot_minutes" name="slot_minutes" defaultValue={doctor.slot_minutes} className="input">
          {[15, 20, 30, 45, 60].map((n) => <option key={n} value={n}>{n} minutes</option>)}
        </select>
      </div>
      <FormMessage state={state} />
      <SubmitButton>Save profile</SubmitButton>
    </form>
  );
}
