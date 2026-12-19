import Link from "next/link";
import type { Metadata } from "next";
import { createClient } from "@/lib/supabase/server";
import { APPOINTMENT_STATUSES } from "@/lib/format";
import { getI18n } from "@/lib/i18n/server";
import { PageHeader } from "@/components/ui/PageHeader";
import { AppointmentList, type AppointmentRow } from "@/components/dashboard/AppointmentList";
import type { AppointmentStatus } from "@/lib/types";

export const metadata: Metadata = { title: "Appointments" };

export default async function AdminAppointmentsPage(props: PageProps<"/admin/appointments">) {
  const sp = await props.searchParams;
  const status = typeof sp.status === "string" && (APPOINTMENT_STATUSES as string[]).includes(sp.status) ? (sp.status as AppointmentStatus) : null;
  const { t } = await getI18n();
  const supabase = await createClient();
  let q = supabase.from("appointments")
    .select("*, patient:profiles!appointments_patient_id_fkey(full_name), doctor:profiles!appointments_doctor_id_fkey(full_name)")
    .order("scheduled_at", { ascending: false }).limit(200);
  if (status) q = q.eq("status", status);
  const { data } = await q;
  return (
    <>
      <PageHeader title={t.admin.apptsTitle} subtitle={t.admin.apptsSub} />
      <div className="mb-4 flex flex-wrap gap-2">
        <Link href="/admin/appointments" className={`rounded-full px-3 py-1 text-sm ring-1 ring-line ${!status ? "bg-brand-600 text-white" : "bg-white"}`}>{t.doctors.all}</Link>
        {APPOINTMENT_STATUSES.map((k) => (
          <Link key={k} href={`/admin/appointments?status=${k}`} className={`rounded-full px-3 py-1 text-sm ring-1 ring-line ${status === k ? "bg-brand-600 text-white" : "bg-white"}`}>{t.apptStatus[k]}</Link>
        ))}
      </div>
      <AppointmentList items={(data ?? []) as AppointmentRow[]} show="both" empty={t.admin.noAppts} />
    </>
  );
}
