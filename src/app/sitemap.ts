import type { MetadataRoute } from "next";
import { SITE_URL, publicClient } from "@/lib/site";

export const revalidate = 3600; // rebuild at most once an hour

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const now = new Date();
  const pages: MetadataRoute.Sitemap = [
    { url: `${SITE_URL}/`, lastModified: now, changeFrequency: "weekly", priority: 1 },
    { url: `${SITE_URL}/doctors`, lastModified: now, changeFrequency: "daily", priority: 0.9 },
    { url: `${SITE_URL}/apply`, changeFrequency: "monthly", priority: 0.4 },
    { url: `${SITE_URL}/register`, changeFrequency: "yearly", priority: 0.5 },
    { url: `${SITE_URL}/login`, changeFrequency: "yearly", priority: 0.3 },
    { url: `${SITE_URL}/privacy`, changeFrequency: "yearly", priority: 0.2 },
    { url: `${SITE_URL}/terms`, changeFrequency: "yearly", priority: 0.2 },
  ];
  try {
    const { data } = await publicClient().from("doctors").select("id, created_at").eq("status", "approved");
    for (const d of data ?? []) {
      pages.push({ url: `${SITE_URL}/doctors/${d.id}`, lastModified: now, changeFrequency: "daily", priority: 0.8 });
    }
  } catch {
    // If the database can't be reached, still serve the static pages.
  }
  return pages;
}
