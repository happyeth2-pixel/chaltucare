import Link from "next/link";
import { redirect } from "next/navigation";
import type { Metadata } from "next";
import { pageMeta } from "@/lib/site";
import { getSession, safeNext } from "@/lib/auth";
import { AuthCard } from "@/components/auth/AuthCard";
import { RegisterForm } from "./RegisterForm";
import { getI18n } from "@/lib/i18n/server";

export const metadata: Metadata = pageMeta({ title: "Create an account", description: "Create a free ChaltuCare account in one minute and talk to a doctor from your phone.", path: "/register" });

export default async function RegisterPage(props: PageProps<"/register">) {
  const sp = await props.searchParams;
  const next = safeNext(typeof sp.next === "string" ? sp.next : undefined);
  if (await getSession()) redirect(next);
  const { t } = await getI18n();
  const a = t.auth;
  return (
    <AuthCard title={a.registerTitle} subtitle={a.registerSub}>
      <RegisterForm next={next} />
      <p className="mt-6 text-center text-sm text-muted">
        {a.haveAccount} <Link href={`/login?next=${encodeURIComponent(next)}`} className="font-semibold text-brand-700 hover:underline">{a.signIn}</Link>
      </p>
    </AuthCard>
  );
}
