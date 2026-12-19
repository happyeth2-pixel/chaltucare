"use client";

import { useActionState } from "react";
import { setDoctor } from "@/app/actions/admin";
import { SubmitButton } from "@/components/ui/SubmitButton";
import { FormMessage } from "@/components/ui/FormMessage";
import type { DoctorStatus } from "@/lib/types";
import { useI18n } from "@/components/i18n/I18nProvider";

export function DoctorAdminForm({ doctorId, status, canVerify, adminAccess }: { doctorId: string; status: DoctorStatus; canVerify: boolean; adminAccess: boolean }) {
  const [state, action] = useActionState(setDoctor, null);
  const { t } = useI18n();
  return (
    <form action={action} className="flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center">
      <input type="hidden" name="doctor_id" value={doctorId} />
      <select name="status" defaultValue={status} className="input sm:w-40" aria-label={t.admin.status}>
        <option value="pending">{t.doctorStatus.pending}</option>
        <option value="approved">{t.doctorStatus.approved}</option>
        <option value="suspended">{t.doctorStatus.suspended}</option>
      </select>
      <label className="flex items-center gap-2 text-sm">
        <input type="checkbox" name="can_verify" defaultChecked={canVerify} className="h-5 w-5 accent-brand-600" />
        {t.admin.canVerify}
      </label>
      <label className="flex items-center gap-2 text-sm font-bold text-plum-800">
        <input type="checkbox" name="admin_access" defaultChecked={adminAccess} className="h-5 w-5 accent-brand-600" />
        {t.admin.fullAdmin}
      </label>
      <SubmitButton className="btn-secondary">{t.common.save}</SubmitButton>
      <FormMessage state={state} />
    </form>
  );
}
