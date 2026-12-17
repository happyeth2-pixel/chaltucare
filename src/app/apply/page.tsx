import Link from "next/link";
import type { Metadata } from "next";
import { pageMeta } from "@/lib/site";
import { getSession } from "@/lib/auth";
import { AuthCard } from "@/components/auth/AuthCard";
import { ApplyForm } from "./ApplyForm";

export const metadata: Metadata = pageMeta({ title: "Join as a doctor", description: "Are you a licensed doctor in Ethiopia? Apply to consult patients online on ChaltuCare by chat, voice and video.", path: "/apply" });

export default async function ApplyPage() {
  const session = await getSession();
  if (!session) {
    return (
      <AuthCard title="Join ChaltuCare as a doctor" subtitle="Create an account first, then send your application.">
        <div className="space-y-3">
          <Link href="/register?next=/apply" className="btn-primary w-full">Create account</Link>
          <Link href="/login?next=/apply" className="btn-secondary w-full">I already have an account</Link>
        </div>
      </AuthCard>
    );
  }
  const d = session.doctor;
  return (
    <AuthCard title="Join ChaltuCare as a doctor" subtitle="Consult patients online from anywhere.">
      {d?.status === "approved" ? (
        <p className="alert-ok">You are an approved doctor. <Link href="/doctor" className="font-semibold underline">Go to your dashboard</Link></p>
      ) : d?.status === "pending" ? (
        <p className="alert-info">Your application is being reviewed. We&apos;ll notify you when it&apos;s approved.</p>
      ) : d?.status === "suspended" ? (
        <p className="alert-error">Your doctor account is suspended. Please contact support.</p>
      ) : (
        <ApplyForm />
      )}
    </AuthCard>
  );
}
