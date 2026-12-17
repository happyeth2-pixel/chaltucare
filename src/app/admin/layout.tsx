import { requireSession } from "@/lib/auth";
import { AdminNav } from "@/components/admin/AdminNav";

export default async function AdminLayout({ children }: LayoutProps<"/admin">) {
  await requireSession(["admin"]);
  return (
    <div className="container-page py-6">
      <AdminNav />
      {children}
    </div>
  );
}
