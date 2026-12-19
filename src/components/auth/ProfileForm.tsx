"use client";

import { useActionState } from "react";
import { saveProfile } from "@/app/actions/auth";
import { SubmitButton } from "@/components/ui/SubmitButton";
import { FormMessage } from "@/components/ui/FormMessage";
import type { Profile } from "@/lib/types";
import { useI18n } from "@/components/i18n/I18nProvider";

export function ProfileForm({ profile, next, submitLabel }: { profile: Profile; next?: string; submitLabel?: string }) {
  const [state, action] = useActionState(saveProfile, null);
  const { t } = useI18n();
  const a = t.auth;
  return (
    <form action={action} className="space-y-4">
      {next && <input type="hidden" name="next" value={next} />}
      <div>
        <label htmlFor="full_name" className="label">{a.fullName}</label>
        <input id="full_name" name="full_name" defaultValue={profile.full_name} required className="input" />
      </div>
      <div className="grid grid-cols-3 gap-3">
        <div className="col-span-2">
          <label htmlFor="phone" className="label">{a.phone}</label>
          <input id="phone" name="phone" type="tel" defaultValue={profile.phone ?? ""} placeholder="0911 234 567" required className="input" />
        </div>
        <div>
          <label htmlFor="age" className="label">{a.age}</label>
          <input id="age" name="age" type="number" min={1} max={120} defaultValue={profile.age ?? ""} required className="input" />
        </div>
      </div>
      <FormMessage state={state} />
      <SubmitButton className="btn-primary w-full">{submitLabel ?? t.common.save}</SubmitButton>
    </form>
  );
}
