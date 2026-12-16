import Link from "next/link";
import type { Metadata } from "next";
import { requireSession } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import { formatBirr, isoDaysAgo } from "@/lib/format";
import { PageHeader } from "@/components/ui/PageHeader";

export const metadata: Metadata = { title: "Admin" };

export default async function AdminHome() {
  await requireSession(["admin"]);
  const supabase = await createClient();
  const head = { count: "exact" as const, head: true };
  const since = isoDaysAgo(30);
  const [reviewing, pendingDoctors, confirmed, patients, revenue] = await Promise.all([
    supabase.from("payments").select("id", head).eq("status", "under_review"),
    supabase.from("doctors").select("id", head).eq("status", "pending"),
    supabase.from("appointments").select("id", head).eq("status", "confirmed"),
    supabase.from("profiles").select("id", head).eq("role", "patient"),
    supabase.from("payments").select("amount").eq("status", "approved").gte("reviewed_at", since),
  ]);
  const income = (revenue.data ?? []).reduce((s, p) => s + (p.amount as number), 0);

  const tiles = [
    { label: "Payments to check", value: reviewing.count ?? 0, href: "/admin/payments", urgent: (reviewing.count ?? 0) > 0 },
    { label: "Doctor applications", value: pendingDoctors.count ?? 0, href: "/admin/doctors", urgent: (pendingDoctors.count ?? 0) > 0 },
    { label: "Confirmed consultations", value: confirmed.count ?? 0, href: "/admin/appointments" },
    { label: "Patients", value: patients.count ?? 0 },
    { label: "Approved payments (30 days)", value: formatBirr(income) },
  ];

  return (
    <>
      <PageHeader title="Admin overview" />
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {tiles.map((t) => {
          const body = (
            <div className={`card h-full ${t.urgent ? "border-amber-300 bg-amber-50" : ""}`}>
              <p className="text-sm text-muted">{t.label}</p>
              <p className="mt-1 text-3xl font-extrabold">{t.value}</p>
            </div>
          );
          return t.href ? <Link key={t.label} href={t.href} className="hover:opacity-90">{body}</Link> : <div key={t.label}>{body}</div>;
        })}
      </div>
    </>
  );
}
