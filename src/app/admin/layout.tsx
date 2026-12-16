import Link from "next/link";
import { requireSession } from "@/lib/auth";

const NAV = [
  { href: "/admin", label: "Overview" },
  { href: "/admin/payments", label: "Payments" },
  { href: "/admin/appointments", label: "Appointments" },
  { href: "/admin/doctors", label: "Doctors" },
  { href: "/admin/payment-methods", label: "Payment methods" },
];

export default async function AdminLayout({ children }: LayoutProps<"/admin">) {
  await requireSession(["admin"]);
  return (
    <div className="container-page py-6">
      <nav className="-mx-1 mb-6 flex gap-1 overflow-x-auto px-1" aria-label="Admin">
        {NAV.map((n) => (
          <Link key={n.href} href={n.href} className="shrink-0 rounded-xl bg-white px-4 py-2 text-sm font-semibold ring-1 ring-line hover:bg-brand-50">
            {n.label}
          </Link>
        ))}
      </nav>
      {children}
    </div>
  );
}
