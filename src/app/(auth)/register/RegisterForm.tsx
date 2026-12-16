"use client";

import { useActionState } from "react";
import Link from "next/link";
import { register } from "@/app/actions/auth";
import { SubmitButton } from "@/components/ui/SubmitButton";
import { FormMessage } from "@/components/ui/FormMessage";

export function RegisterForm({ next }: { next: string }) {
  const [state, action] = useActionState(register, null);
  if (state?.ok) return <p className="alert-ok">{state.ok}</p>;
  return (
    <form action={action} className="space-y-4">
      <input type="hidden" name="next" value={next} />
      <div>
        <label htmlFor="full_name" className="label">Full name</label>
        <input id="full_name" name="full_name" autoComplete="name" required className="input" />
      </div>
      <div className="grid grid-cols-3 gap-3">
        <div className="col-span-2">
          <label htmlFor="phone" className="label">Phone number</label>
          <input id="phone" name="phone" type="tel" inputMode="tel" autoComplete="tel" placeholder="0911 234 567" required className="input" />
        </div>
        <div>
          <label htmlFor="age" className="label">Age</label>
          <input id="age" name="age" type="number" inputMode="numeric" min={1} max={120} required className="input" />
        </div>
      </div>
      <div>
        <label htmlFor="email" className="label">Email</label>
        <input id="email" name="email" type="email" autoComplete="email" required className="input" />
      </div>
      <div>
        <label htmlFor="password" className="label">Password</label>
        <input id="password" name="password" type="password" autoComplete="new-password" minLength={8} required className="input" />
        <p className="hint">At least 8 characters.</p>
      </div>
      <label className="flex items-start gap-3 text-sm">
        <input type="checkbox" name="consent" required className="mt-0.5 h-5 w-5 accent-brand-600" />
        <span>
          I agree to the <Link href="/terms" target="_blank" className="font-medium text-brand-700 underline">terms and consent to online consultation</Link> and
          the <Link href="/privacy" target="_blank" className="font-medium text-brand-700 underline">privacy policy</Link>.
        </span>
      </label>
      <FormMessage state={state} />
      <SubmitButton className="btn-primary w-full" pendingText="Creating account…">Create account</SubmitButton>
    </form>
  );
}
