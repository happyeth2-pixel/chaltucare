"use client";

import type { ActionState } from "@/lib/types";
import { useI18n } from "@/components/i18n/I18nProvider";

/** Shows a server message in the visitor's language (messages are keyed by their English text). */
export function FormMessage({ state }: { state: ActionState }) {
  const { tm } = useI18n();
  if (state?.error) return <p role="alert" className="alert-error">{tm(state.error)}</p>;
  if (state?.ok) return <p role="status" className="alert-ok">{tm(state.ok)}</p>;
  return null;
}
