import type { Metadata } from "next";
import { PageHeader } from "@/components/ui/PageHeader";
import { SocialLinksForm } from "@/components/admin/SocialLinksForm";
import { PLATFORMS, getSocialLinks } from "@/lib/social";
import { getI18n } from "@/lib/i18n/server";

export const metadata: Metadata = { title: "Social media" };

export default async function SocialPage() {
  const [links, { t }] = await Promise.all([getSocialLinks(), getI18n()]);
  const rows = PLATFORMS.map((p) => ({
    id: p.id, label: p.label, path: p.icon.path, color: p.icon.hex, example: p.example, url: links[p.id] ?? "",
  }));
  return (
    <div className="max-w-2xl space-y-4">
      <PageHeader title={t.admin.socialTitle} subtitle={t.admin.socialSub} />
      <div className="card"><SocialLinksForm rows={rows} /></div>
    </div>
  );
}
