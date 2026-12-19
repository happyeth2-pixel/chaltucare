"use client";

import { useActionState } from "react";
import { requestPasswordReset } from "@/app/actions/auth";
import { AuthCard } from "@/components/auth/AuthCard";
import { SubmitButton } from "@/components/ui/SubmitButton";
import { FormMessage } from "@/components/ui/FormMessage";
import { useI18n } from "@/components/i18n/I18nProvider";

export default function ForgotPasswordPage() {
  const [state, action] = useActionState(requestPasswordReset, null);
  const { t } = useI18n();
  const a = t.auth;
  return (
    <AuthCard title={a.resetTitle} subtitle={a.resetSub}>
      <form action={action} className="space-y-4">
        <div>
          <label htmlFor="email" className="label">{a.email}</label>
          <input id="email" name="email" type="email" required className="input" />
        </div>
        <FormMessage state={state} />
        <SubmitButton className="btn-primary w-full">{a.sendLink}</SubmitButton>
      </form>
    </AuthCard>
  );
}
