"use client";

import { useActionState } from "react";
import { updatePassword } from "@/app/actions/auth";
import { AuthCard } from "@/components/auth/AuthCard";
import { SubmitButton } from "@/components/ui/SubmitButton";
import { FormMessage } from "@/components/ui/FormMessage";

export default function ResetPasswordPage() {
  const [state, action] = useActionState(updatePassword, null);
  return (
    <AuthCard title="Choose a new password">
      <form action={action} className="space-y-4">
        <div>
          <label htmlFor="password" className="label">New password</label>
          <input id="password" name="password" type="password" autoComplete="new-password" minLength={8} required className="input" />
        </div>
        <FormMessage state={state} />
        <SubmitButton className="btn-primary w-full">Save password</SubmitButton>
      </form>
    </AuthCard>
  );
}
