import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/site";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [{
      userAgent: "*",
      allow: "/",
      // Private, per-user pages and technical routes stay out of search results.
      disallow: ["/api/", "/auth/", "/admin", "/dashboard", "/patient", "/doctor/", "/doctor$", "/appointments", "/notifications", "/onboarding", "/profile", "/reset-password"],
    }],
    sitemap: `${SITE_URL}/sitemap.xml`,
    host: SITE_URL,
  };
}
