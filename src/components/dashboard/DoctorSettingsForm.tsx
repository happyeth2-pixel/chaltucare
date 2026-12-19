"use client";

import { useActionState } from "react";
import { saveDoctorSettings } from "@/app/actions/doctor";
import { SubmitButton } from "@/components/ui/SubmitButton";
import { FormMessage } from "@/components/ui/FormMessage";
import type { Doctor } from "@/lib/types";
import { useI18n } from "@/components/i18n/I18nProvider";
import { fmt } from "@/lib/i18n/config";
import { Money } from "@/components/ui/Money";

export function DoctorSettingsForm({ doctor }: { doctor: Doctor }) {
  const [state, action] = useActionState(saveDoctorSettings, null);
  const { t } = useI18n();
  const s = t.settings;
  const modes = [
    { key: "chat", label: t.consult.chat }, { key: "audio", label: t.consult.audio }, { key: "video", label: t.consult.video },
  ] as const;
  return (
    <form action={action} className="space-y-4">
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="specialty" className="label">{s.specialty}</label>
          <input id="specialty" name="specialty" defaultValue={doctor.specialty} required className="input" />
        </div>
        <div>
          <label htmlFor="years_experience" className="label">{s.years}</label>
          <input id="years_experience" name="years_experience" type="number" min={0} max={80} defaultValue={doctor.years_experience} className="input" />
        </div>
      </div>
      <div>
        <label htmlFor="bio" className="label">{s.about}</label>
        <textarea id="bio" name="bio" rows={3} defaultValue={doctor.bio} className="input" />
      </div>
      <div>
        <label htmlFor="qualifications" className="label">{s.qualifications}</label>
        <textarea id="qualifications" name="qualifications" rows={2} defaultValue={doctor.qualifications} className="input" />
      </div>

      <fieldset>
        <legend className="label">{s.typesPrices}</legend>
        <div className="space-y-2">
          {modes.map((m) => (
            <div key={m.key} className="flex items-center gap-3 rounded-xl border border-line p-3">
              <label className="flex flex-1 items-center gap-3 font-medium">
                <input type="checkbox" name={`offers_${m.key}`} defaultChecked={doctor[`offers_${m.key}`]} className="h-5 w-5 accent-brand-600" />
                {m.label}
              </label>
              <span className="hidden text-right text-xs font-bold sm:block"><Money birr={doctor[`price_${m.key}`]} layout="stack" /></span>
              <input name={`price_${m.key}`} type="number" min={0} defaultValue={doctor[`price_${m.key}`]} aria-label={fmt(s.price, { type: m.label })} className="input w-28" />
            </div>
          ))}
        </div>
      </fieldset>

      <div>
        <label htmlFor="slot_minutes" className="label">{s.length}</label>
        <select id="slot_minutes" name="slot_minutes" defaultValue={doctor.slot_minutes} className="input">
          {[15, 20, 30, 45, 60].map((n) => <option key={n} value={n}>{fmt(s.minutes, { n })}</option>)}
        </select>
      </div>
      <FormMessage state={state} />
      <SubmitButton>{s.saveProfile}</SubmitButton>
    </form>
  );
}
