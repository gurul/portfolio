import Story from "@/components/Story";

export default function World() {
  return (
    <Story
      slug="harborline"
      beats={[
        { title: "records first, words second", text: "Harborline turns official feeds, from weather alerts and wildfire perimeters to shelters and river gauges, into one set of records. The assistant can only restate those records." },
        { title: "every report shows its age", text: "In the demo, one shelter still says open, but nobody has confirmed it for 26 hours. It stays on the map with its age showing, and Harborline will not send you there." },
        { title: "tested against a real fire", text: "We replayed the documented timeline of the 2018 Camp Fire and drew 12 criteria from what went wrong. Harborline meets 9, partly meets 2, and 1 is out of scope. Built with three teammates." },
      ]}
      links={[["the Camp Fire benchmark", "https://github.com/gurul/harborline/blob/main/docs/BENCHMARK.md"]]}
    />
  );
}
