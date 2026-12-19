import Link from "next/link";
import { redirect } from "next/navigation";
import type { Metadata } from "next";
import { pageMeta } from "@/lib/site";
import { getSession, safeNext } from "@/lib/auth";
import { AuthCard } from "@/components/auth/AuthCard";
import { LoginForm } from "./LoginForm";
import { getI18n } from "@/lib/i18n/server";

export const metadata: Metadata = pageMeta({ title: "Sign in", description: "Sign in to ChaltuCare to see your consultations, chat and calls.", path: "/login" });

export default async function LoginPage(props: PageProps<"/login">) {
  const sp = await props.searchParams;
  const next = safeNext(typeof sp.next === "string" ? sp.next : undefined);
  if (await getSession()) redirect(next);
  const { t } = await getI18n();
  const a = t.auth;
  return (
    <AuthCard title={a.welcome} subtitle={a.welcomeSub}>
      {sp.error === "link" && <p className="alert-error mb-4">{a.linkExpired}</p>}
      <LoginForm next={next} />
      <p className="mt-6 text-center text-sm text-muted">
        {a.newHere} <Link href={`/register?next=${encodeURIComponent(next)}`} className="font-semibold text-brand-700 hover:underline">{a.createLink}</Link>
      </p>
    </AuthCard>
  );
}
