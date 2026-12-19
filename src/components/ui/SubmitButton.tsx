"use client";

import { useFormStatus } from "react-dom";
import { useI18n } from "@/components/i18n/I18nProvider";

export function SubmitButton({
  children, pendingText, className = "btn-primary",
}: { children: React.ReactNode; pendingText?: string; className?: string }) {
  const { pending } = useFormStatus();
  const { t } = useI18n();
  return (
    <button type="submit" disabled={pending} className={className} aria-busy={pending}>
      {pending ? pendingText ?? t.common.pleaseWait : children}
    </button>
  );
}
