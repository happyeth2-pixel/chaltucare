"use client";

import { useActionState } from "react";
import Link from "next/link";
import { signIn } from "@/app/actions/auth";
import { SubmitButton } from "@/components/ui/SubmitButton";
import { FormMessage } from "@/components/ui/FormMessage";
import { useI18n } from "@/components/i18n/I18nProvider";

export function LoginForm({ next }: { next: string }) {
  const [state, action] = useActionState(signIn, null);
  const { t } = useI18n();
  const a = t.auth;
  return (
    <form action={action} className="space-y-4">
      <input type="hidden" name="next" value={next} />
      <div>
        <label htmlFor="email" className="label">{a.email}</label>
        <input id="email" name="email" type="email" autoComplete="email" required className="input" />
      </div>
      <div>
        <div className="flex items-center justify-between">
          <label htmlFor="password" className="label">{a.password}</label>
          <Link href="/forgot-password" className="mb-1.5 text-sm text-brand-700 hover:underline">{a.forgot}</Link>
        </div>
        <input id="password" name="password" type="password" autoComplete="current-password" required className="input" />
      </div>
      <FormMessage state={state} />
      <SubmitButton className="btn-primary w-full" pendingText={a.signingIn}>{a.signIn}</SubmitButton>
    </form>
  );
}
