"use client";

import { useActionState } from "react";
import { requestPasswordReset } from "@/app/actions/auth";
import { AuthCard } from "@/components/auth/AuthCard";
import { SubmitButton } from "@/components/ui/SubmitButton";
import { FormMessage } from "@/components/ui/FormMessage";

export default function ForgotPasswordPage() {
  const [state, action] = useActionState(requestPasswordReset, null);
  return (
    <AuthCard title="Reset your password" subtitle="We'll email you a link.">
      <form action={action} className="space-y-4">
        <div>
          <label htmlFor="email" className="label">Email</label>
          <input id="email" name="email" type="email" required className="input" />
        </div>
        <FormMessage state={state} />
        <SubmitButton className="btn-primary w-full">Send link</SubmitButton>
      </form>
    </AuthCard>
  );
}
