"use client";

import { useActionState } from "react";
import { setDoctor } from "@/app/actions/admin";
import { SubmitButton } from "@/components/ui/SubmitButton";
import { FormMessage } from "@/components/ui/FormMessage";
import type { DoctorStatus } from "@/lib/types";

export function DoctorAdminForm({ doctorId, status, canVerify }: { doctorId: string; status: DoctorStatus; canVerify: boolean }) {
  const [state, action] = useActionState(setDoctor, null);
  return (
    <form action={action} className="flex flex-col gap-3 sm:flex-row sm:items-center">
      <input type="hidden" name="doctor_id" value={doctorId} />
      <select name="status" defaultValue={status} className="input sm:w-40" aria-label="Status">
        <option value="pending">Pending</option>
        <option value="approved">Approved</option>
        <option value="suspended">Suspended</option>
      </select>
      <label className="flex items-center gap-2 text-sm">
        <input type="checkbox" name="can_verify" defaultChecked={canVerify} className="h-5 w-5 accent-brand-600" />
        Can verify own payments
      </label>
      <SubmitButton className="btn-secondary">Save</SubmitButton>
      <FormMessage state={state} />
    </form>
  );
}
