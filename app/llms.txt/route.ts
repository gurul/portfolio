import { AWARDS, BENCH, COMMUNITIES, DESCRIPTION, EDUCATION, LINKS, PERSON, PROJECTS, RESEARCH, SITE_URL, WORK } from "@/lib/content";

export const dynamic = "force-static";

// A plain-text index for AI agents (llmstxt.org), built from the same facts as the pages.
export function GET() {
  const body = [
    `# ${PERSON.name}`,
    "",
    `> ${DESCRIPTION} Full name ${PERSON.fullName}; ${PERSON.native} in Telugu script. ${PERSON.now}. Based in ${PERSON.location}.`,
    "",
    "## Projects",
    ...PROJECTS.map((p) => `- [${p.name}](${SITE_URL}/${p.slug}): ${p.kind}. ${p.blurb}${p.note ? ` Recognition: ${p.note}.` : ""} Link: ${p.href}`),
    "",
    "## Work, oldest first",
    ...WORK.map((w) => `- ${w.role}, ${w.org} (${w.when}): ${w.what}`),
    `- ${EDUCATION.degree}, ${EDUCATION.school} (${EDUCATION.when})`,
    "",
    "## Communities",
    ...COMMUNITIES.map((c) => `- [${c.name}](${c.href}): ${c.role} (${c.when}). ${c.what}`),
    "",
    "## Hardware and tools",
    ...BENCH.map((b) => `- [${b.name}](${b.href}): ${b.kind}. ${b.blurb}`),
    "",
    "## Research",
    ...RESEARCH.map((r) => `- [${r.title}](${r.href}): ${r.journal}, ${r.published}`),
    "",
    "## Recognition",
    ...AWARDS.map((a) => `- ${[a.what, a.by].filter(Boolean).join(", ")}${a.for ? ` (${a.for})` : ""}`),
    "",
    "## Profiles",
    ...Object.entries(LINKS).map(([k, v]) => `- [${k}](${v})`),
    "",
  ].join("\n");
  return new Response(body, { headers: { "Content-Type": "text/plain; charset=utf-8" } });
}
