import "server-only";
import { cache } from "react";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import type { Doctor, Profile, Role } from "@/lib/types";

export interface Session {
  userId: string;
  email: string | undefined;
  profile: Profile;
  doctor: Doctor | null;
}

/** The signed-in user with profile (and doctor row, if any). Cached per request. */
export const getSession = cache(async (): Promise<Session | null> => {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return null;
  const [{ data: profile }, { data: doctor }] = await Promise.all([
    supabase.from("profiles").select("*").eq("id", user.id).single<Profile>(),
    supabase.from("doctors").select("*").eq("id", user.id).maybeSingle<Doctor>(),
  ]);
  if (!profile) return null;
  return { userId: user.id, email: user.email, profile, doctor };
});

/** Require a signed-in user (optionally with one of the given roles); otherwise redirect. */
export async function requireSession(roles?: Role[]): Promise<Session> {
  const session = await getSession();
  if (!session) redirect("/login");
  if (!session.profile.phone || session.profile.age == null || !session.profile.full_name) redirect("/onboarding");
  if (roles && !roles.includes(session.profile.role)) redirect("/dashboard");
  return session;
}

export function homeFor(role: Role) {
  return role === "admin" ? "/admin" : role === "doctor" ? "/doctor" : "/patient";
}

/** Only allow same-site relative redirect targets. */
export function safeNext(next: string | null | undefined, fallback = "/dashboard") {
  return next && next.startsWith("/") && !next.startsWith("//") && !next.startsWith("/\\") ? next : fallback;
}
