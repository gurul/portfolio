import type { PageProps } from "vessel-react";
import LinkList from "../../components/LinkList";
import PageScaffold from "../../components/PageScaffold";
import { RESEARCH } from "../../lib/content";
import { pageData } from "../../lib/pageData.server";

// The list itself lives in lib/content.js, shared with the JSON-LD and /llms.txt.
export function load() {
  return {
    ...pageData({
      path: "/research",
      title: "research",
      description:
        "Research and academic publications by Gurucharan Lingamallu (Guru), including work on open data and diversity in clinical AI (PLOS Digital Health).",
    }),
    items: RESEARCH,
  };
}

export default function ResearchPage({ data }: PageProps<typeof load>) {
  return (
    <PageScaffold page={data}>
      <LinkList items={data.items} label="Research" />
    </PageScaffold>
  );
}
