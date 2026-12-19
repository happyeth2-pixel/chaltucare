import Link from "next/link";
import type { Metadata } from "next";
import { pageMeta } from "@/lib/site";
import { getSession } from "@/lib/auth";
import { AuthCard } from "@/components/auth/AuthCard";
import { ApplyForm } from "./ApplyForm";
import { getI18n } from "@/lib/i18n/server";

export const metadata: Metadata = pageMeta({ title: "Join as a doctor", description: "Are you a licensed doctor in Ethiopia? Apply to consult patients online on ChaltuCare by chat, voice and video.", path: "/apply" });

export default async function ApplyPage() {
  const [session, { t }] = await Promise.all([getSession(), getI18n()]);
  const k = t.apply;
  if (!session) {
    return (
      <AuthCard title={k.title} subtitle={k.subFirst}>
        <div className="space-y-3">
          <Link href="/register?next=/apply" className="btn-primary w-full">{k.createAccount}</Link>
          <Link href="/login?next=/apply" className="btn-secondary w-full">{k.haveAccount}</Link>
        </div>
      </AuthCard>
    );
  }
  const d = session.doctor;
  return (
    <AuthCard title={k.title} subtitle={k.sub}>
      {d?.status === "approved" ? (
        <p className="alert-ok">{k.approved} <Link href="/doctor" className="font-semibold underline">{k.goDash}</Link></p>
      ) : d?.status === "pending" ? (
        <p className="alert-info">{k.pending}</p>
      ) : d?.status === "suspended" ? (
        <p className="alert-error">{k.suspended}</p>
      ) : (
        <ApplyForm />
      )}
    </AuthCard>
  );
}
