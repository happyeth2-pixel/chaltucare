"use client";

import { useActionState } from "react";
import { saveProfile } from "@/app/actions/auth";
import { SubmitButton } from "@/components/ui/SubmitButton";
import { FormMessage } from "@/components/ui/FormMessage";
import type { Profile } from "@/lib/types";

export function ProfileForm({ profile, next, submitLabel = "Save" }: { profile: Profile; next?: string; submitLabel?: string }) {
  const [state, action] = useActionState(saveProfile, null);
  return (
    <form action={action} className="space-y-4">
      {next && <input type="hidden" name="next" value={next} />}
      <div>
        <label htmlFor="full_name" className="label">Full name</label>
        <input id="full_name" name="full_name" defaultValue={profile.full_name} required className="input" />
      </div>
      <div className="grid grid-cols-3 gap-3">
        <div className="col-span-2">
          <label htmlFor="phone" className="label">Phone number</label>
          <input id="phone" name="phone" type="tel" defaultValue={profile.phone ?? ""} placeholder="0911 234 567" required className="input" />
        </div>
        <div>
          <label htmlFor="age" className="label">Age</label>
          <input id="age" name="age" type="number" min={1} max={120} defaultValue={profile.age ?? ""} required className="input" />
        </div>
      </div>
      <FormMessage state={state} />
      <SubmitButton className="btn-primary w-full">{submitLabel}</SubmitButton>
    </form>
  );
}
