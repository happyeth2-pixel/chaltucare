import Link from "next/link";
import { Bell } from "lucide-react";
import { getSession, homeFor } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import { SignOutButton } from "@/components/auth/SignOutButton";
import { Logo } from "@/components/brand/Logo";
import { LiveRefresh } from "./LiveRefresh";
import { IncomingCall } from "./IncomingCall";
import { MobileTabBar, type Tab } from "./MobileTabBar";

export async function SiteHeader() {
  const session = await getSession();
  let unread = 0;
  if (session) {
    const supabase = await createClient();
    const { count } = await supabase
      .from("notifications").select("id", { count: "exact", head: true }).is("read_at", null);
    unread = count ?? 0;
  }

  const role = session?.profile.role;
  const tabs: Tab[] = !session ? [] : role === "admin" ? [
    { href: "/admin", label: "Overview", icon: "overview" },
    { href: "/admin/payments", label: "Payments", icon: "pay" },
    { href: "/admin/doctors", label: "Doctors", icon: "users" },
    { href: "/notifications", label: "Alerts", icon: "bell", badge: unread },
    { href: "/profile", label: "Me", icon: "me" },
  ] : role === "doctor" ? [
    { href: "/doctor", label: "Today", icon: "today" },
    ...(session.doctor?.can_verify_payments ? [{ href: "/doctor/payments", label: "Payments", icon: "pay" as const }] : []),
    { href: "/doctor/settings", label: "My hours", icon: "hours" },
    { href: "/notifications", label: "Alerts", icon: "bell", badge: unread },
    { href: "/profile", label: "Me", icon: "me" },
  ] : [
    { href: "/patient", label: "Home", icon: "home" },
    { href: "/doctors", label: "Doctors", icon: "doctors" },
    { href: "/notifications", label: "Alerts", icon: "bell", badge: unread },
    { href: "/profile", label: "Me", icon: "me" },
  ];

  return (
    <>
      <header className="sticky top-0 z-30 border-b border-line/70 bg-canvas">
        {session && <LiveRefresh userId={session.userId} />}
        {session && <IncomingCall userId={session.userId} />}
        <div className="container-page flex h-16 items-center justify-between gap-3">
          <Link href="/" aria-label="ChaltuCare website home"><Logo size={34} /></Link>
          <nav className="flex items-center gap-1 text-[15px] font-bold">
            {session ? (
              <>
                <Link href="/doctors" className="hidden rounded-xl px-3 py-2 hover:bg-plum-50 md:block">Doctors</Link>
                <Link href={homeFor(session.profile.role)} className="hidden rounded-xl px-3 py-2 hover:bg-plum-50 md:block">Dashboard</Link>
                <Link href="/notifications" aria-label={`Notifications, ${unread} unread`} className="relative hidden rounded-xl p-2.5 hover:bg-plum-50 md:block">
                  <Bell size={20} />
                  {unread > 0 && <span className="absolute top-1 right-1 grid h-4 min-w-4 place-items-center rounded-full bg-coral-600 px-1 text-[10px] text-white">{unread > 9 ? "9+" : unread}</span>}
                </Link>
                <SignOutButton className="hidden md:block" />
                <SignOutButton variant="icon" className="md:hidden" />
              </>
            ) : (
              <>
                <Link href="/doctors" className="hidden rounded-xl px-3 py-2 hover:bg-plum-50 sm:block">Doctors</Link>
                <Link href="/login" className="rounded-xl px-3 py-2 hover:bg-plum-50">Sign in</Link>
                <Link href="/register" className="btn-primary hidden min-h-10! py-2! sm:inline-flex">Create account</Link>
              </>
            )}
          </nav>
        </div>
      </header>
      {session && <MobileTabBar tabs={tabs} />}
    </>
  );
}
