"use client";

import { useFormStatus } from "react-dom";
import { Loader2, LogOut } from "lucide-react";
import { signOut } from "@/app/actions/auth";

function Inner({ variant }: { variant: "header" | "icon" | "big" }) {
  const { pending } = useFormStatus();
  const Icon = pending ? Loader2 : LogOut;
  const icon = <Icon size={variant === "big" ? 20 : 19} className={pending ? "animate-spin" : ""} aria-hidden />;
  if (variant === "icon") {
    return (
      <button disabled={pending} aria-label="Sign out"
        className="flex min-h-11 items-center gap-1.5 rounded-xl px-2.5 text-[13px] font-bold text-muted hover:bg-plum-50 disabled:opacity-60">
        {icon}<span>{pending ? "…" : "Sign out"}</span>
      </button>
    );
  }
  if (variant === "big") {
    return (
      <button disabled={pending} className="btn btn-lg w-full justify-center border-2 border-red-200 bg-red-50 text-red-800 hover:bg-red-100 disabled:opacity-60">
        {icon} {pending ? "Signing out…" : "Sign out"}
      </button>
    );
  }
  return (
    <button disabled={pending} className="flex items-center gap-1.5 rounded-xl px-3 py-2 text-muted hover:bg-plum-50 disabled:opacity-60">
      {icon} {pending ? "Signing out…" : "Sign out"}
    </button>
  );
}

/** Sign-out that shows it is working, so nobody taps twice or thinks it is stuck. */
export function SignOutButton({ variant = "header", className }: { variant?: "header" | "icon" | "big"; className?: string }) {
  return (
    <form action={signOut} className={className}>
      <Inner variant={variant} />
    </form>
  );
}
