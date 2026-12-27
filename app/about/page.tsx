import type { PageProps } from "vessel-react";
import AboutPage from "../../components/AboutPage";
import { loadAbout } from "../../lib/about.server";

export function load() {
  return loadAbout("/about");
}

export default function Page({ data }: PageProps<typeof load>) {
  return <AboutPage data={data} />;
}
