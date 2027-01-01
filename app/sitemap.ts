import type { MetadataRoute } from "next";
import { PROJECTS, SITE_URL } from "@/lib/content";

export default function sitemap(): MetadataRoute.Sitemap {
  return [{ url: SITE_URL }, ...PROJECTS.map((p) => ({ url: `${SITE_URL}/${p.slug}` }))];
}
