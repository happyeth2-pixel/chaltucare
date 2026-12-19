import Link from "next/link";
import type { Metadata } from "next";
import { requireSession } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import { formatDateTime } from "@/lib/format";
import { markAllRead } from "@/app/actions/notifications";
import { PageHeader } from "@/components/ui/PageHeader";
import { EmptyState } from "@/components/ui/EmptyState";
import type { Notification } from "@/lib/types";
import { getI18n } from "@/lib/i18n/server";

export const metadata: Metadata = { title: "Notifications" };

export default async function NotificationsPage() {
  const [, { t, locale }] = await Promise.all([requireSession(), getI18n()]);
  const supabase = await createClient();
  const { data } = await supabase.from("notifications").select("*").order("created_at", { ascending: false }).limit(50);
  const items = (data ?? []) as Notification[];
  const unread = items.some((n) => !n.read_at);
  return (
    <div className="container-page max-w-2xl py-8">
      <PageHeader title={t.notif.title} action={unread && (
        <form action={markAllRead}><button className="btn-secondary">{t.notif.markRead}</button></form>
      )} />
      {!items.length ? <EmptyState title={t.notif.none} /> : (
        <ul className="divide-y divide-line overflow-hidden rounded-2xl border border-line bg-white">
          {items.map((n) => {
            const inner = (
              <div className="flex items-start gap-3 p-4">
                <span className={`mt-2 h-2 w-2 shrink-0 rounded-full ${n.read_at ? "bg-transparent" : "bg-brand-600"}`} aria-hidden />
                <div>
                  <p className={n.read_at ? "" : "font-semibold"}>{t.notifTitles[n.title] ?? n.title}</p>
                  <p className="text-sm text-muted">{formatDateTime(n.created_at, locale)}</p>
                </div>
              </div>
            );
            return <li key={n.id}>{n.link ? <Link href={n.link} className="block hover:bg-canvas">{inner}</Link> : inner}</li>;
          })}
        </ul>
      )}
    </div>
  );
}
