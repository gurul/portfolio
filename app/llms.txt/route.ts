import {
  BACKGROUND,
  COMMUNITIES,
  FEATURED_PROJECT,
  INSPIRATION_LINKS,
  NAME_LINK,
  NARRATIVE,
  PAGES,
  PERSON,
  PERSON_DESCRIPTION,
  PROFILES,
  PROJECTS,
  RESEARCH,
} from "../../lib/content";
import { getSiteUrl } from "../../lib/site";

// /llms.txt (llmstxt.org): a plain-text index for agents. Built from
// lib/content.js, so every link on the site is listed here too.
type Item = { name: string; href: string; description: string };
const item = ({ name, href, description }: Item) => `- [${name}](${href}): ${description}`;

export function GET() {
  const site = getSiteUrl();
  const body = [
    `# ${PERSON.name}`,
    "",
    `> ${PERSON_DESCRIPTION} Full name ${PERSON.fullName}; ${PERSON.nativeNickname} in Telugu script.`,
    "",
    "Every link on the site is below. Each page is also plain server-rendered HTML with schema.org JSON-LD.",
    "",
    `${BACKGROUND.headline}. Based in ${BACKGROUND.location}.`,
    "",
    "## Journey",
    NARRATIVE.throughline,
    "",
    ...NARRATIVE.arc.map((s) => `- ${s.stage} (${s.when}): ${s.what}`),
    "",
    "## Strengths",
    ...NARRATIVE.strengths.map((s) => `- ${s.name}: ${s.what}`),
    "",
    `## Featured project: ${FEATURED_PROJECT.name}`,
    `[${FEATURED_PROJECT.name}](${FEATURED_PROJECT.href}) (${FEATURED_PROJECT.tagline}) is Guru's favorite personal project. Guru's role: ${FEATURED_PROJECT.role}.`,
    "",
    FEATURED_PROJECT.summary,
    "",
    ...FEATURED_PROJECT.facts.map((f) => `- ${f}`),
    `- [booth](${FEATURED_PROJECT.productHref}): the product's own site`,
    "",
    FEATURED_PROJECT.why,
    "",
    "## Common questions",
    ...NARRATIVE.questions.flatMap(({ q, a }) => [`### ${q}`, a, ""]),
    "## Pages",
    ...PAGES.map((p) => `- [${p.label}](${site}${p.path}): ${p.summary}`),
    "",
    "## Profiles",
    ...PROFILES.map((p) => `- [${p.label}](${p.href}): ${p.lead.replace("my", "Guru's")} ${p.label}`),
    `- [instagram](${NAME_LINK}): linked from Guru's name on the about page`,
    "",
    "## Projects",
    ...PROJECTS.map(item),
    "",
    "## Communities",
    ...COMMUNITIES.map(
      (c) =>
        `- [${c.name}](${c.href}): ${c.description}; Guru's role: ${c.role}` +
        (c.start ? ` (${c.start} – ${c.end || "present"})` : ""),
    ),
    "",
    "## Research",
    ...RESEARCH.map(
      (r) => `- [${r.title}](${r.href}): ${r.description}; ${r.journal}, ${r.published}`,
    ),
    "",
    "## Judging",
    ...BACKGROUND.judging.map(item),
    "",
    "## Background",
    ...BACKGROUND.experience.map((e) => `- ${e.title}, ${e.org} (${e.when}): ${e.what}`),
    `- ${BACKGROUND.education.degree}, ${BACKGROUND.education.school} (${BACKGROUND.education.when})`,
    "",
    "## Leadership",
    ...COMMUNITIES.map((c) => `- ${c.role}, ${c.name}`),
    ...BACKGROUND.leadership.map((l) => `- ${l.role}, ${l.org} (${l.context})`),
    "",
    "## Awards",
    ...BACKGROUND.awards.map((a) => `- ${a}`),
    "",
    "## Optional",
    `- [Leonardo da Vinci](${INSPIRATION_LINKS.daVinci}): Guru's main inspiration`,
    `- [Renaissance man](${INSPIRATION_LINKS.renaissanceMan}): the way of living Guru aims for`,
    `- [sitemap](${site}/sitemap.xml): every page URL`,
    "",
  ].join("\n");

  return new Response(body, {
    headers: { "Content-Type": "text/plain; charset=utf-8" },
  });
}
