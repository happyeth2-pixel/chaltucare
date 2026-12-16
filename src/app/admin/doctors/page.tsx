import Link from "next/link";
import type { Metadata } from "next";
import { createClient } from "@/lib/supabase/server";
import { formatDate } from "@/lib/format";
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
  return (
    <>
      <PageHeader title="Doctors" subtitle="Check each license with the Ethiopian Medical Council / MoH before approving." />
      {!rows.length ? <EmptyState title="No doctor applications yet">Doctors apply from the “Join as a doctor” link.</EmptyState> : (
        <ul className="space-y-4">
          {rows.map((d) => (
            <li key={d.id} className="card space-y-3">
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div>
                  <p className="text-lg font-semibold">Dr. {d.profile?.full_name}</p>
                  <p className="text-muted">{d.specialty} · {d.years_experience} yrs · {d.profile?.phone}</p>
                </div>
                <Badge tone={d.status === "approved" ? "green" : d.status === "pending" ? "amber" : "red"}>{d.status}</Badge>
              </div>
              <dl className="grid gap-x-4 gap-y-1 text-sm sm:grid-cols-[auto_1fr]">
                <dt className="text-muted">License no.</dt><dd className="font-mono font-semibold">{d.license_number || "—"}</dd>
                <dt className="text-muted">Qualifications</dt><dd className="whitespace-pre-line">{d.qualifications || "—"}</dd>
                <dt className="text-muted">Applied</dt><dd>{formatDate(d.created_at)}</dd>
              </dl>
              {d.status === "approved" && <Link href={`/doctors/${d.id}`} className="text-sm font-medium text-brand-700 hover:underline">View public page →</Link>}
              <div className="border-t border-line pt-3"><DoctorAdminForm doctorId={d.id} status={d.status} canVerify={d.can_verify_payments} /></div>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
