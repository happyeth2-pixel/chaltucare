import Link from "next/link";
import { getSession, homeFor } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import { signOut } from "@/app/actions/auth";
import { LiveRefresh } from "./LiveRefresh";
import { IncomingCall } from "./IncomingCall";

export async function SiteHeader() {
  const session = await getSession();
  let unread = 0;
  if (session) {
    const supabase = await createClient();
    const { count } = await supabase
      .from("notifications").select("id", { count: "exact", head: true }).is("read_at", null);
    unread = count ?? 0;
  }

  return (
    <header className="sticky top-0 z-30 border-b border-line bg-white/90 backdrop-blur">
      {session && <LiveRefresh userId={session.userId} />}
      {session && <IncomingCall userId={session.userId} />}
      <div className="container-page flex h-16 items-center justify-between gap-3">
        <Link href="/" className="flex items-center gap-2 text-lg font-bold text-brand-700">
          <span aria-hidden className="grid h-8 w-8 place-items-center rounded-lg bg-brand-600 text-white">+</span>
          ChaltuCare
        </Link>
        <nav className="flex items-center gap-1 text-[15px] sm:gap-2">
          <Link href="/doctors" className="rounded-lg px-3 py-2 font-medium hover:bg-canvas">Doctors</Link>
          {session ? (
            <>
              <Link href={homeFor(session.profile.role)} className="rounded-lg px-3 py-2 font-medium hover:bg-canvas">
                Dashboard
              </Link>
              <Link href="/notifications" className="relative rounded-lg px-3 py-2 font-medium hover:bg-canvas" aria-label={`Notifications, ${unread} unread`}>
                <span aria-hidden>🔔</span>
                {unread > 0 && (
                  <span className="absolute -top-0.5 -right-0.5 grid h-5 min-w-5 place-items-center rounded-full bg-red-600 px-1 text-[11px] font-bold text-white">
                    {unread > 9 ? "9+" : unread}
                  </span>
                )}
              </Link>
              <form action={signOut}>
                <button className="rounded-lg px-3 py-2 font-medium text-muted hover:bg-canvas">Sign out</button>
              </form>
            </>
          ) : (
            <>
              <Link href="/login" className="rounded-lg px-3 py-2 font-medium hover:bg-canvas">Sign in</Link>
              <Link href="/register" className="btn-primary hidden sm:inline-flex">Create account</Link>
            </>
          )}
        </nav>
      </div>
    </header>
  );
}
