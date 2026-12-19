import type { Metadata } from "next";
import Link from "next/link";
import { Globe, LayoutDashboard } from "lucide-react";
import { homeFor, requireSession } from "@/lib/auth";
import { SignOutButton } from "@/components/auth/SignOutButton";
import { getI18n } from "@/lib/i18n/server";
import { PageHeader } from "@/components/ui/PageHeader";
import { ProfileForm } from "@/components/auth/ProfileForm";

export const metadata: Metadata = { title: "My details" };

export default async function ProfilePage() {
  const [session, { t }] = await Promise.all([requireSession(), getI18n()]);
  const k = t.profile;
  return (
    <div className="container-page max-w-xl py-8">
      <PageHeader title={k.title} subtitle={session.email} />
      <div className="card"><ProfileForm profile={session.profile} /></div>
      <div className="card mt-5 space-y-3">
        <p className="font-extrabold">{k.account}</p>
        <div className="grid gap-3 sm:grid-cols-2">
          <Link href={homeFor(session.profile.role)} className="btn-secondary btn-lg justify-center"><LayoutDashboard size={20} /> {k.dashboard}</Link>
          <Link href="/" className="btn-secondary btn-lg justify-center"><Globe size={20} /> {k.website}</Link>
        </div>
        <SignOutButton variant="big" />
      </div>
    </div>
  );
}
