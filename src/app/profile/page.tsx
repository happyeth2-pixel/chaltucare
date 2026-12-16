import type { Metadata } from "next";
import { requireSession } from "@/lib/auth";
import { PageHeader } from "@/components/ui/PageHeader";
import { ProfileForm } from "@/components/auth/ProfileForm";

export const metadata: Metadata = { title: "My details" };

export default async function ProfilePage() {
  const session = await requireSession();
  return (
    <div className="container-page max-w-xl py-8">
      <PageHeader title="My details" subtitle={session.email} />
      <div className="card"><ProfileForm profile={session.profile} /></div>
    </div>
  );
}
