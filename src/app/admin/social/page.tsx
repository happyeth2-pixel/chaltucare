import type { Metadata } from "next";
import { PageHeader } from "@/components/ui/PageHeader";
import { SocialLinksForm } from "@/components/admin/SocialLinksForm";
import { PLATFORMS, getSocialLinks } from "@/lib/social";

export const metadata: Metadata = { title: "Social media" };

export default async function SocialPage() {
  const links = await getSocialLinks();
  const rows = PLATFORMS.map((p) => ({
    id: p.id, label: p.label, path: p.icon.path, color: p.icon.hex, example: p.example, url: links[p.id] ?? "",
  }));
  return (
    <div className="max-w-2xl space-y-4">
      <PageHeader title="Social media" subtitle="Paste your page links. The icons show at the bottom of every page." />
      <div className="card"><SocialLinksForm rows={rows} /></div>
    </div>
  );
}
