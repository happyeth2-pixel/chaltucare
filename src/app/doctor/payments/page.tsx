import { redirect } from "next/navigation";
import type { Metadata } from "next";
import { isAdmin, requireSession } from "@/lib/auth";
import { getI18n } from "@/lib/i18n/server";
import { PageHeader } from "@/components/ui/PageHeader";
import { ReviewQueue } from "@/components/payments/ReviewQueue";

export const metadata: Metadata = { title: "Payments to check" };

export default async function DoctorPaymentsPage() {
  const [session, { t }] = await Promise.all([requireSession(["doctor", "admin"]), getI18n()]);
  if (isAdmin(session)) redirect("/admin/payments");
  if (!session.doctor?.can_verify_payments) redirect("/doctor");
  return (
    <div className="container-page max-w-4xl py-8">
      <PageHeader title={t.admin.toCheck} subtitle={t.admin.doctorPaymentsSub} />
      <ReviewQueue doctorId={session.userId} />
    </div>
  );
}
