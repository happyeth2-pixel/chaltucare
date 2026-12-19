import { redirect } from "next/navigation";
import type { Metadata } from "next";
import { getSession } from "@/lib/auth";
import { AuthCard } from "@/components/auth/AuthCard";
import { ProfileForm } from "@/components/auth/ProfileForm";
import { getI18n } from "@/lib/i18n/server";

export const metadata: Metadata = { title: "Complete your profile" };

export default async function OnboardingPage() {
  const session = await getSession();
  if (!session) redirect("/login");
  const p = session.profile;
  if (p.full_name && p.phone && p.age != null) redirect("/dashboard");
  const { t } = await getI18n();
  return (
    <AuthCard title={t.auth.onboardTitle} subtitle={t.auth.onboardSub}>
      <ProfileForm profile={p} next="/dashboard" submitLabel={t.auth.continue} />
    </AuthCard>
  );
}
