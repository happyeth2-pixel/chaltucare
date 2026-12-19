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
  // getClaims() verifies the login token's signature locally (keys are cached), so it
  // doesn't make a network round-trip on every page like getUser() does.
  const { data } = await supabase.auth.getClaims();
  const claims = data?.claims;
  if (!claims?.sub) return null;
  const userId = claims.sub;
  const [{ data: profile }, { data: doctor }] = await Promise.all([
    supabase.from("profiles").select("*").eq("id", userId).single<Profile>(),
    supabase.from("doctors").select("*").eq("id", userId).maybeSingle<Doctor>(),
  ]);
  if (!profile) return null;
  return { userId, email: typeof claims.email === "string" ? claims.email : undefined, profile, doctor };
});

/** Require a signed-in user (optionally with one of the given roles); otherwise redirect. */
export async function requireSession(roles?: Role[]): Promise<Session> {
  const session = await getSession();
  if (!session) redirect("/login");
  if (!session.profile.phone || session.profile.age == null || !session.profile.full_name) redirect("/onboarding");
  if (roles && !roles.includes(session.profile.role)) redirect("/dashboard");
  return session;
}

/** Admin, or an approved doctor the admin gave full admin access. Mirrors is_admin() in the database. */
export function isAdmin(session: Session | null) {
  if (!session) return false;
  if (session.profile.role === "admin") return true;
  const d = session.doctor;
  return session.profile.role === "doctor" && !!d && d.status === "approved" && !!d.has_admin_access;
}

/** For admin pages: signed in with admin rights, otherwise back to the dashboard. */
export async function requireAdmin(): Promise<Session> {
  const session = await requireSession();
  if (!isAdmin(session)) redirect("/dashboard");
  return session;
}

export function homeFor(role: Role) {
  return role === "admin" ? "/admin" : role === "doctor" ? "/doctor" : "/patient";
}

/** Only allow same-site relative redirect targets. */
export function safeNext(next: string | null | undefined, fallback = "/dashboard") {
  return next && next.startsWith("/") && !next.startsWith("//") && !next.startsWith("/\\") ? next : fallback;
}
