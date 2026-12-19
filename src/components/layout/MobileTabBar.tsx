"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Bell, CalendarCheck, Clock, CreditCard, Home, LayoutGrid, Stethoscope, User, Users } from "lucide-react";

const ICONS = { home: Home, doctors: Stethoscope, bell: Bell, me: User, today: CalendarCheck, pay: CreditCard, hours: Clock, overview: LayoutGrid, users: Users };
export type TabIcon = keyof typeof ICONS;
export interface Tab { href: string; label: string; icon: TabIcon; badge?: number }

// Hidden where the screen needs all its height (the consultation room) or there's no account yet.
const HIDE_ON = [/^\/appointments\//, /^\/login/, /^\/register/, /^\/onboarding/, /^\/forgot-password/, /^\/reset-password/];

export function MobileTabBar({ tabs, label }: { tabs: Tab[]; label: string }) {
  const path = usePathname();
  if (HIDE_ON.some((r) => r.test(path))) return null;
  return (
    <nav aria-label={label} className="fixed inset-x-0 bottom-0 z-40 border-t border-line bg-paper md:hidden"
      style={{ paddingBottom: "env(safe-area-inset-bottom)" }}>
      <ul className="mx-auto flex max-w-md">
        {tabs.map((t) => {
          const Icon = ICONS[t.icon];
          const active = path === t.href || (t.href !== "/" && path.startsWith(t.href + "/"));
          return (
            <li key={t.href} className="flex-1">
              <Link href={t.href} aria-current={active ? "page" : undefined}
                className={`relative flex h-[64px] flex-col items-center justify-center gap-1 px-0.5 text-center text-[11.5px] leading-tight font-bold ${active ? "text-coral-600" : "text-muted"}`}>
                <span className={`grid h-8 w-12 place-items-center rounded-full transition-colors ${active ? "bg-coral-50" : ""}`}>
                  <Icon size={22} strokeWidth={active ? 2.4 : 2} />
                </span>
                {t.label}
                {!!t.badge && (
                  <span className="absolute top-1.5 left-1/2 ml-2 grid h-5 min-w-5 place-items-center rounded-full bg-coral-600 px-1 text-[11px] text-white">
                    {t.badge > 9 ? "9+" : t.badge}
                  </span>
                )}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
