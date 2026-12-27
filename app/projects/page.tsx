import type { PageProps } from "vessel-react";
import LinkList from "../../components/LinkList";
import PageScaffold from "../../components/PageScaffold";
import { PROJECTS } from "../../lib/content";
import { pageData } from "../../lib/pageData.server";

// The list itself lives in lib/content.js, shared with the JSON-LD and /llms.txt.
export function load() {
  return {
    ...pageData({
      path: "/projects",
      title: "projects",
      description:
        "Projects built by Gurucharan Lingamallu (Guru): personal agents, memory infrastructure for AI, robotics, hardware tooling and developer tools.",
    }),
    items: PROJECTS,
  };
}

export default function ProjectsPage({ data }: PageProps<typeof load>) {
  return (
    <PageScaffold page={data}>
      <LinkList items={data.items} label="Projects" />
    </PageScaffold>
  );
}
