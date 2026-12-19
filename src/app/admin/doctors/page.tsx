import Link from "next/link";
import type { Metadata } from "next";
import { createClient } from "@/lib/supabase/server";
import { formatDate } from "@/lib/format";
import { getI18n } from "@/lib/i18n/server";
import { fmt } from "@/lib/i18n/config";
import { PageHeader } from "@/components/ui/PageHeader";
import { EmptyState } from "@/components/ui/EmptyState";
import { Badge } from "@/components/ui/Badge";
import { DoctorAdminForm } from "@/components/admin/DoctorAdminRow";
import type { Doctor } from "@/lib/types";

export const metadata: Metadata = { title: "Doctors" };

type Row = Doctor & { profile: { full_name: string; phone: string | null } | null };

export default async function AdminDoctorsPage() {
  const supabase = await createClient();
  const { data } = await supabase.from("doctors").select("*, profile:profiles(full_name, phone)").order("status").order("created_at", { ascending: false });
  const rows = (data ?? []) as Row[];
  const { t, locale } = await getI18n();
  const a = t.admin;
  return (
    <>
      <PageHeader title={a.doctorsTitle} subtitle={a.doctorsSub} />
      {!rows.length ? <EmptyState title={a.noApps}>{a.noAppsHint}</EmptyState> : (
        <ul className="space-y-4">
          {rows.map((d) => (
            <li key={d.id} className="card space-y-3">
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div>
                  <p className="text-lg font-semibold">{fmt(t.common.dr, { name: d.profile?.full_name ?? "" })}</p>
                  <p className="text-muted">{d.specialty} · {fmt(a.yrs, { n: d.years_experience })} · {d.profile?.phone}</p>
                </div>
                <span className="flex flex-wrap gap-1.5">
                  {d.has_admin_access && <Badge tone="blue">{a.hasAdmin}</Badge>}
                  <Badge tone={d.status === "approved" ? "green" : d.status === "pending" ? "amber" : "red"}>{t.doctorStatus[d.status]}</Badge>
                </span>
              </div>
              <dl className="grid gap-x-4 gap-y-1 text-sm sm:grid-cols-[auto_1fr]">
                <dt className="text-muted">{a.license}</dt><dd className="font-mono font-semibold">{d.license_number || "—"}</dd>
                <dt className="text-muted">{a.qualifications}</dt><dd className="whitespace-pre-line">{d.qualifications || "—"}</dd>
                <dt className="text-muted">{a.applied}</dt><dd>{formatDate(d.created_at, locale)}</dd>
              </dl>
              {d.status === "approved" && <Link href={`/doctors/${d.id}`} className="text-sm font-medium text-brand-700 hover:underline">{a.viewPublic}</Link>}
              <div className="border-t border-line pt-3"><DoctorAdminForm doctorId={d.id} status={d.status} canVerify={d.can_verify_payments} adminAccess={!!d.has_admin_access} /></div>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
