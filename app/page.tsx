import type { PageProps } from "vessel-react";
import AboutPage from "../components/AboutPage";
import { loadAbout } from "../lib/about.server";

// The root serves the about page in place, so a first visit skips a redirect
// round trip. Its canonical URL stays /about.
export function load() {
  return loadAbout("/");
}

export default function Page({ data }: PageProps<typeof load>) {
  return <AboutPage data={data} />;
}
