import { redirect } from "next/navigation";
import type { Metadata } from "next";
import { requireSession } from "@/lib/auth";
import { PageHeader } from "@/components/ui/PageHeader";
import { ReviewQueue } from "@/components/payments/ReviewQueue";

export const metadata: Metadata = { title: "Payments to check" };

export default async function DoctorPaymentsPage() {
  const session = await requireSession(["doctor", "admin"]);
  if (!session.doctor?.can_verify_payments) redirect("/doctor");
  return (
    <div className="container-page max-w-4xl py-8">
      <PageHeader title="Payments to check" subtitle="Payments for your consultations." />
      <ReviewQueue doctorId={session.userId} />
    </div>
  );
}
