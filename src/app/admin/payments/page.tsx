import type { Metadata } from "next";
import { PageHeader } from "@/components/ui/PageHeader";
import { ReviewQueue } from "@/components/payments/ReviewQueue";
import { getI18n } from "@/lib/i18n/server";

export const metadata: Metadata = { title: "Payments to check" };

export default async function AdminPaymentsPage() {
  const { t } = await getI18n();
  return (
    <div className="max-w-4xl">
      <PageHeader title={t.admin.toCheck} subtitle={t.admin.paymentsSub} />
      <ReviewQueue />
    </div>
  );
}
