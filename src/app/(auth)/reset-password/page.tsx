"use client";

import { useActionState } from "react";
import { updatePassword } from "@/app/actions/auth";
import { AuthCard } from "@/components/auth/AuthCard";
import { SubmitButton } from "@/components/ui/SubmitButton";
import { FormMessage } from "@/components/ui/FormMessage";
import { useI18n } from "@/components/i18n/I18nProvider";

export default function ResetPasswordPage() {
  const [state, action] = useActionState(updatePassword, null);
  const { t } = useI18n();
  const a = t.auth;
  return (
    <AuthCard title={a.newPwTitle}>
      <form action={action} className="space-y-4">
        <div>
          <label htmlFor="password" className="label">{a.newPw}</label>
          <input id="password" name="password" type="password" autoComplete="new-password" minLength={8} required className="input" />
        </div>
        <FormMessage state={state} />
        <SubmitButton className="btn-primary w-full">{a.savePw}</SubmitButton>
      </form>
    </AuthCard>
  );
}
