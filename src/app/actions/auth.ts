"use server";

import { z } from "zod";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { safeNext } from "@/lib/auth";
import type { ActionState } from "@/lib/types";

async function siteOrigin() {
  if (process.env.NEXT_PUBLIC_SITE_URL) return process.env.NEXT_PUBLIC_SITE_URL.replace(/\/$/, "");
  const h = await headers();
  const host = h.get("x-forwarded-host") ?? h.get("host");
  const proto = h.get("x-forwarded-proto") ?? "http";
  return `${proto}://${host}`;
}

const phoneSchema = z.string().trim()
  .transform((v) => v.replace(/[\s-]/g, ""))
  .refine((v) => /^(\+2519\d{8}|\+2517\d{8}|09\d{8}|07\d{8}|\+\d{8,15})$/.test(v), "Enter a valid phone number, e.g. 0911234567");

const ageSchema = z.coerce.number({ message: "Enter your age" }).int().min(1, "Enter your age").max(120, "Enter a valid age");

const registerSchema = z.object({
  full_name: z.string().trim().min(2, "Enter your full name").max(120),
  phone: phoneSchema,
  age: ageSchema,
  email: z.email("Enter a valid email address"),
  password: z.string().min(8, "Password must be at least 8 characters"),
  consent: z.literal("on", { message: "Please accept the terms to continue" }),
});

export async function register(_: ActionState, formData: FormData): Promise<ActionState> {
  const parsed = registerSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) return { error: parsed.error.issues[0].message };
  const { email, password, full_name, phone, age } = parsed.data;

  const supabase = await createClient();
  const next = safeNext(formData.get("next")?.toString());
  const { data, error } = await supabase.auth.signUp({
    email, password,
    options: {
      data: { full_name, phone, age: String(age) },
      emailRedirectTo: `${await siteOrigin()}/auth/callback?next=${encodeURIComponent(next)}`,
    },
  });
  if (error) return { error: error.message };
  // If email confirmation is turned off in Supabase, the user is signed in straight away.
  if (data.session) redirect(next);
  return { ok: "Account created. Check your email and click the link to confirm, then sign in." };
}

export async function signIn(_: ActionState, formData: FormData): Promise<ActionState> {
  const email = String(formData.get("email") ?? "").trim();
  const password = String(formData.get("password") ?? "");
  if (!email || !password) return { error: "Enter your email and password" };
  const supabase = await createClient();
  const { error } = await supabase.auth.signInWithPassword({ email, password });
  if (error) {
    return { error: /confirm/i.test(error.message) ? "Please confirm your email first — check your inbox." : "Wrong email or password" };
  }
  redirect(safeNext(formData.get("next")?.toString()));
}

export async function signOut() {
  const supabase = await createClient();
  await supabase.auth.signOut();
  redirect("/");
}

export async function requestPasswordReset(_: ActionState, formData: FormData): Promise<ActionState> {
  const email = String(formData.get("email") ?? "").trim();
  if (!email) return { error: "Enter your email" };
  const supabase = await createClient();
  await supabase.auth.resetPasswordForEmail(email, {
    redirectTo: `${await siteOrigin()}/auth/callback?next=/reset-password`,
  });
  // Same answer whether or not the account exists.
  return { ok: "If that email has an account, we sent a link to reset your password." };
}

export async function updatePassword(_: ActionState, formData: FormData): Promise<ActionState> {
  const password = String(formData.get("password") ?? "");
  if (password.length < 8) return { error: "Password must be at least 8 characters" };
  const supabase = await createClient();
  const { error } = await supabase.auth.updateUser({ password });
  if (error) return { error: error.message };
  redirect("/dashboard");
}

const profileSchema = z.object({
  full_name: z.string().trim().min(2, "Enter your full name").max(120),
  phone: phoneSchema,
  age: ageSchema,
});

export async function saveProfile(_: ActionState, formData: FormData): Promise<ActionState> {
  const parsed = profileSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) return { error: parsed.error.issues[0].message };
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login");
  const { error } = await supabase.from("profiles").update(parsed.data).eq("id", user.id);
  if (error) return { error: error.message };
  const next = formData.get("next")?.toString();
  if (next) redirect(safeNext(next));
  return { ok: "Saved" };
}
