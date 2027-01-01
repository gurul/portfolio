import { AWARDS, COMMUNITIES, DESCRIPTION, LINKS, PERSON, RESEARCH, SITE_URL } from "./content";

const id = `${SITE_URL}/#person`;

/** schema.org graph for the home page; project pages point back at this Person. */
export const personGraph = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "Person",
      "@id": id,
      name: PERSON.name,
      alternateName: [PERSON.fullName, "Guru", PERSON.native],
      description: DESCRIPTION,
      url: SITE_URL,
      jobTitle: "AI Engineer",
      worksFor: { "@type": "Organization", name: "Era", legalName: "Era Laboratories" },
      alumniOf: { "@type": "CollegeOrUniversity", name: "University of Washington", url: "https://www.washington.edu/" },
      homeLocation: { "@type": "Place", name: PERSON.location },
      memberOf: COMMUNITIES.map((c) => ({ "@type": "Organization", name: c.name, url: c.href })),
      award: AWARDS.map((a) => [a.what, a.by].filter(Boolean).join(", ")),
      sameAs: Object.values(LINKS),
    },
    { "@type": "WebSite", "@id": `${SITE_URL}/#website`, url: SITE_URL, name: PERSON.name, publisher: { "@id": id }, inLanguage: "en" },
    ...RESEARCH.map((r) => ({ "@type": "ScholarlyArticle", headline: r.title, url: r.href, datePublished: r.published, isPartOf: { "@type": "Periodical", name: r.journal }, author: { "@id": id } })),
  ],
};
