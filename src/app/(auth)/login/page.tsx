import Link from "next/link";
import { redirect } from "next/navigation";
import type { Metadata } from "next";
import { getSession, safeNext } from "@/lib/auth";
import { AuthCard } from "@/components/auth/AuthCard";
import { GoogleButton } from "@/components/auth/GoogleButton";
import { LoginForm } from "./LoginForm";

export const metadata: Metadata = { title: "Sign in" };

export default async function LoginPage(props: PageProps<"/login">) {
  const sp = await props.searchParams;
  const next = safeNext(typeof sp.next === "string" ? sp.next : undefined);
  if (await getSession()) redirect(next);
  return (
    <AuthCard title="Welcome back" subtitle="Sign in to see your consultations.">
      {sp.error === "link" && <p className="alert-error mb-4">That link has expired or was already used. Please sign in or request a new one.</p>}
      <GoogleButton next={next} />
      <div className="my-5 flex items-center gap-3 text-sm text-muted"><span className="h-px flex-1 bg-line" />or<span className="h-px flex-1 bg-line" /></div>
      <LoginForm next={next} />
      <p className="mt-6 text-center text-sm text-muted">
        New here? <Link href={`/register?next=${encodeURIComponent(next)}`} className="font-semibold text-brand-700 hover:underline">Create an account</Link>
      </p>
    </AuthCard>
  );
}
