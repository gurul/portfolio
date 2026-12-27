import { getSiteUrl, isProductionIndexable } from "../../lib/site";

// AI crawlers, search indexes and user-triggered fetchers, named one by one.
// `*` already allows them; naming them states the opt-in explicitly, and a
// future `*` rule cannot shut them out by accident. Never disallow /_bless/:
// renderers such as Applebot need the JS and CSS.
const AI_AGENTS = [
  "GPTBot",
  "OAI-SearchBot",
  "ChatGPT-User",
  "ClaudeBot",
  "Claude-SearchBot",
  "Claude-User",
  "PerplexityBot",
  "Perplexity-User",
  "Google-Extended",
  "Applebot",
  "Applebot-Extended",
  "Bingbot",
  "meta-externalagent",
  "MistralAI-User",
];

const group = (agents: string[], rule: string) =>
  [...agents.map((agent) => `User-Agent: ${agent}`), rule, ""].join("\n");

export function GET() {
  const body = isProductionIndexable()
    ? [
        group(["*"], "Allow: /"),
        group(AI_AGENTS, "Allow: /"),
        `Sitemap: ${getSiteUrl()}/sitemap.xml`,
        "",
      ].join("\n")
    : group(["*"], "Disallow: /");

  return new Response(body, {
    headers: { "Content-Type": "text/plain; charset=utf-8" },
  });
}
