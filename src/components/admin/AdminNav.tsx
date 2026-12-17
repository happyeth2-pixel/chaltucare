"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { CalendarDays, CreditCard, LayoutGrid, Share2, Stethoscope, Wallet } from "lucide-react";

const NAV = [
  { href: "/admin", label: "Overview", icon: LayoutGrid },
  { href: "/admin/payments", label: "Payments", icon: Wallet },
  { href: "/admin/appointments", label: "Appointments", icon: CalendarDays },
  { href: "/admin/doctors", label: "Doctors", icon: Stethoscope },
  { href: "/admin/payment-methods", label: "Payment methods", icon: CreditCard },
  { href: "/admin/social", label: "Social media", icon: Share2 },
];

export function AdminNav() {
  const path = usePathname();
  return (
    <nav className="-mx-4 mb-7 flex gap-2 overflow-x-auto px-4 pb-1 sm:mx-0 sm:px-0" aria-label="Admin">
      {NAV.map((n) => {
        const on = n.href === "/admin" ? path === "/admin" : path.startsWith(n.href);
        return (
          <Link key={n.href} href={n.href} aria-current={on ? "page" : undefined}
            className={`flex shrink-0 items-center gap-2 rounded-2xl px-4 py-2.5 text-[15px] font-bold transition-all duration-300 ${on
              ? "bg-plum-700 text-white shadow-lg shadow-plum-700/25"
              : "bg-paper text-ink ring-1 ring-line hover:-translate-y-0.5 hover:ring-plum-200"}`}>
            <n.icon size={17} className={on ? "text-coral-200" : "text-plum-400"} /> {n.label}
          </Link>
        );
      })}
    </nav>
  );
}
