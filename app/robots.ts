import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/content";

// Only the production deployment is indexed; previews stay out of search.
export default function robots(): MetadataRoute.Robots {
  const live = !process.env.VERCEL_ENV || process.env.VERCEL_ENV === "production";
  return { rules: { userAgent: "*", ...(live ? { allow: "/" } : { disallow: "/" }) }, sitemap: `${SITE_URL}/sitemap.xml` };
}
