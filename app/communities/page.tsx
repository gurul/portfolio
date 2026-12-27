import type { PageProps } from "vessel-react";
import LinkList from "../../components/LinkList";
import PageScaffold from "../../components/PageScaffold";
import { COMMUNITIES } from "../../lib/content";
import { pageData } from "../../lib/pageData.server";

// The list itself lives in lib/content.js, shared with the JSON-LD and /llms.txt.
export function load() {
  return {
    ...pageData({
      path: "/communities",
      title: "communities",
      description:
        "Communities built and led by Gurucharan Lingamallu (Guru): Shapers AI, AI Collective Seattle, Global Shapers and CSEED.",
    }),
    items: COMMUNITIES,
  };
}

export default function CommunitiesPage({ data }: PageProps<typeof load>) {
  return (
    <PageScaffold page={data}>
      <LinkList items={data.items} label="Communities" />
    </PageScaffold>
  );
}
