import { redirect } from "next/navigation";
import type { Metadata } from "next";
import { getSession } from "@/lib/auth";
import { AuthCard } from "@/components/auth/AuthCard";
import { ProfileForm } from "@/components/auth/ProfileForm";

export const metadata: Metadata = { title: "Complete your profile" };

export default async function OnboardingPage() {
  const session = await getSession();
  if (!session) redirect("/login");
  const p = session.profile;
  if (p.full_name && p.phone && p.age != null) redirect("/dashboard");
  return (
    <AuthCard title="One more step" subtitle="The doctor needs these details to help you.">
      <ProfileForm profile={p} next="/dashboard" submitLabel="Continue" />
    </AuthCard>
  );
}
