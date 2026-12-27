import { PERSON, PROFILES } from "./content";
import { getSiteUrl, SITE_DESCRIPTION, SITE_NAME } from "./site";
import { buildGraph } from "./structuredData";

// What every page's loader returns: its path (the layout reads it to mark the
// active tab), its <head> tags and its JSON-LD. `canonical` differs from
// `path` only on "/", which serves the about page.
//
// A page with a `title` is named in the tab as "projects · GURU"; one without
// (the about page, which is also home) is just "GURU".
export function pageData({ path, canonical = path, title, description = SITE_DESCRIPTION }) {
  const site = getSiteUrl();
  const fullTitle = title ? `${title} · ${SITE_NAME}` : SITE_NAME;
  const url = `${site}${canonical}`;
  // Bing Webmaster Tools ownership check; set the token in the server's env.
  const bing = process.env.BING_SITE_VERIFICATION;

  return {
    path,
    head: {
      title: fullTitle,
      meta: [
        { name: "description", content: description },
        { name: "author", content: PERSON.name },
        { name: "creator", content: PERSON.name },
        ...(bing ? [{ name: "msvalidate.01", content: bing }] : []),
        { property: "og:title", content: fullTitle },
        { property: "og:description", content: description },
        { property: "og:url", content: url },
        { property: "og:site_name", content: SITE_NAME },
        { property: "og:image", content: `${site}/opengraph-image.jpg` },
        { property: "og:image:width", content: "1024" },
        { property: "og:image:height", content: "576" },
        { property: "og:type", content: "website" },
        { name: "twitter:card", content: "summary_large_image" },
        { name: "twitter:title", content: fullTitle },
        { name: "twitter:description", content: description },
        { name: "twitter:image", content: `${site}/twitter-image.jpg` },
      ],
      links: [
        { rel: "author", href: `${site}/about` },
        { rel: "canonical", href: url },
        // Each profile is the same person as this site.
        ...PROFILES.map((profile) => ({ rel: "me", href: profile.href })),
      ],
    },
    jsonLd: JSON.stringify(buildGraph(canonical)),
  };
}
