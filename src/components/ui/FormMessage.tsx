import type { ActionState } from "@/lib/types";

export function FormMessage({ state }: { state: ActionState }) {
  if (state?.error) return <p role="alert" className="alert-error">{state.error}</p>;
  if (state?.ok) return <p role="status" className="alert-ok">{state.ok}</p>;
  return null;
}
