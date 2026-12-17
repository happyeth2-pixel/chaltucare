import Link from "next/link";
import { redirect } from "next/navigation";
import type { Metadata } from "next";
import { pageMeta } from "@/lib/site";
import { getSession, safeNext } from "@/lib/auth";
import { AuthCard } from "@/components/auth/AuthCard";
import { RegisterForm } from "./RegisterForm";

export const metadata: Metadata = pageMeta({ title: "Create an account", description: "Create a free ChaltuCare account in one minute and talk to a doctor from your phone.", path: "/register" });

export default async function RegisterPage(props: PageProps<"/register">) {
  const sp = await props.searchParams;
  const next = safeNext(typeof sp.next === "string" ? sp.next : undefined);
  if (await getSession()) redirect(next);
  return (
    <AuthCard title="Create your account" subtitle="It takes one minute.">
      <RegisterForm next={next} />
      <p className="mt-6 text-center text-sm text-muted">
        Already have an account? <Link href={`/login?next=${encodeURIComponent(next)}`} className="font-semibold text-brand-700 hover:underline">Sign in</Link>
      </p>
    </AuthCard>
  );
}
