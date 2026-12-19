import Link from "next/link";
import { Bell } from "lucide-react";
import { getSession, homeFor, isAdmin } from "@/lib/auth";
import { getI18n } from "@/lib/i18n/server";
import { fmt } from "@/lib/i18n/config";
import { createClient } from "@/lib/supabase/server";
import { SignOutButton } from "@/components/auth/SignOutButton";
import { Logo } from "@/components/brand/Logo";
import { LiveRefresh } from "./LiveRefresh";
import { IncomingCall } from "./IncomingCall";
import { LanguageSwitcher } from "./LanguageSwitcher";
import { MobileTabBar, type Tab } from "./MobileTabBar";

export async function SiteHeader() {
  const [session, { t }] = await Promise.all([getSession(), getI18n()]);
  let unread = 0;
  if (session) {
    const supabase = await createClient();
    const { count } = await supabase
      .from("notifications").select("id", { count: "exact", head: true }).is("read_at", null);
    unread = count ?? 0;
  }

  const role = session?.profile.role;
  const admin = isAdmin(session);
  const tabs: Tab[] = !session ? [] : role === "admin" ? [
    { href: "/admin", label: t.tabs.overview, icon: "overview" },
    { href: "/admin/payments", label: t.tabs.payments, icon: "pay" },
    { href: "/admin/doctors", label: t.tabs.doctors, icon: "users" },
    { href: "/notifications", label: t.tabs.alerts, icon: "bell", badge: unread },
    { href: "/profile", label: t.tabs.me, icon: "me" },
  ] : role === "doctor" ? [
    { href: "/doctor", label: t.tabs.today, icon: "today" },
    // A doctor with admin rights gets the whole admin area; otherwise just their own payments (if allowed).
    ...(admin ? [{ href: "/admin", label: t.tabs.admin, icon: "overview" as const }]
      : session.doctor?.can_verify_payments ? [{ href: "/doctor/payments", label: t.tabs.payments, icon: "pay" as const }] : []),
    { href: "/doctor/settings", label: t.tabs.myHours, icon: "hours" },
    { href: "/notifications", label: t.tabs.alerts, icon: "bell", badge: unread },
    { href: "/profile", label: t.tabs.me, icon: "me" },
  ] : [
    { href: "/patient", label: t.tabs.home, icon: "home" },
    { href: "/doctors", label: t.tabs.doctors, icon: "doctors" },
    { href: "/notifications", label: t.tabs.alerts, icon: "bell", badge: unread },
    { href: "/profile", label: t.tabs.me, icon: "me" },
  ];

  return (
    <>
      <header className="sticky top-0 z-30 border-b border-line/70 bg-canvas">
        {session && <LiveRefresh userId={session.userId} />}
        {session && <IncomingCall userId={session.userId} />}
        <div className="container-page flex h-16 items-center justify-between gap-2">
          <Link href="/" aria-label={t.nav.home} className="shrink-0"><Logo size={34} /></Link>
          <nav className="flex items-center gap-0.5 text-[15px] font-bold sm:gap-1">
            {session ? (
              <>
                <Link href="/doctors" className="hidden rounded-xl px-3 py-2 hover:bg-plum-50 md:block">{t.nav.doctors}</Link>
                <Link href={homeFor(session.profile.role)} className="hidden rounded-xl px-3 py-2 hover:bg-plum-50 md:block">{t.nav.dashboard}</Link>
                {admin && role !== "admin" && <Link href="/admin" className="hidden rounded-xl px-3 py-2 hover:bg-plum-50 md:block">{t.nav.admin}</Link>}
                <Link href="/notifications" aria-label={fmt(t.nav.notifications, { n: unread })} className="relative hidden rounded-xl p-2.5 hover:bg-plum-50 md:block">
                  <Bell size={20} />
                  {unread > 0 && <span className="absolute top-1 right-1 grid h-4 min-w-4 place-items-center rounded-full bg-coral-600 px-1 text-[10px] text-white">{unread > 9 ? "9+" : unread}</span>}
                </Link>
                <LanguageSwitcher />
                <SignOutButton className="hidden md:block" />
                <SignOutButton variant="icon" className="md:hidden" />
              </>
            ) : (
              <>
                <Link href="/doctors" className="hidden rounded-xl px-3 py-2 hover:bg-plum-50 sm:block">{t.nav.doctors}</Link>
                <LanguageSwitcher />
                <Link href="/login" className="rounded-xl px-2.5 py-2 hover:bg-plum-50 sm:px-3">{t.nav.signIn}</Link>
                <Link href="/register" className="btn-primary hidden min-h-10! py-2! sm:inline-flex">{t.nav.createAccount}</Link>
              </>
            )}
          </nav>
        </div>
      </header>
      {session && <MobileTabBar tabs={tabs} label={t.nav.main} />}
    </>
  );
}
