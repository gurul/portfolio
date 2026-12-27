import { getSiteUrl } from "../../lib/site";

// Only routes that exist under app/. "/" serves the about page, whose
// canonical URL is /about, so "/" is not listed separately.

const routes = [
  {
    path: "/about",
    changeFrequency: "weekly",
    priority: 1,
  },
  {
    path: "/projects",
    changeFrequency: "monthly",
    priority: 0.9,
  },
  {
    path: "/communities",
    changeFrequency: "monthly",
    priority: 0.9,
  },
  {
    path: "/research",
    changeFrequency: "monthly",
    priority: 0.9,
  },
];

export function GET() {
  const siteUrl = getSiteUrl();
  const urls = routes.map(
    ({ path, changeFrequency, priority }) => `<url>
<loc>${siteUrl}${path}</loc>
<changefreq>${changeFrequency}</changefreq>
<priority>${priority}</priority>
</url>`,
  );
  const body = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls.join("\n")}
</urlset>
`;

  return new Response(body, {
    headers: { "Content-Type": "application/xml" },
  });
}
