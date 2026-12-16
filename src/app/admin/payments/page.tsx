import type { Metadata } from "next";
import { PageHeader } from "@/components/ui/PageHeader";
import { ReviewQueue } from "@/components/payments/ReviewQueue";

export const metadata: Metadata = { title: "Payments to check" };

export default function AdminPaymentsPage() {
  return (
    <div className="max-w-4xl">
      <PageHeader title="Payments to check" subtitle="Oldest first. Approve only after you see the money in the account." />
      <ReviewQueue />
    </div>
  );
}
