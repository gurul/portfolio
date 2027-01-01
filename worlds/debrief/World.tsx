import Story from "@/components/Story";

export default function World() {
  return (
    <Story
      slug="debrief"
      beats={[
        { title: "it writes things down", text: "When a Claude Code session ends, a second Claude drafts a note in the background: what was tried, what was ruled out, and why. Git keeps the outcome. Debrief keeps the argument." },
        { title: "it doubts itself", text: "A draft is never the record. A pattern has to show up in at least two days of notes before it becomes a principle, and it carries the quotes that earned it." },
        { title: "it corrects without erasing", text: "The index is pruned as understanding changes, but daily notes are never rewritten. Starred lessons are never pruned." },
      ]}
      links={[["how to install it", "https://github.com/gurul/claude-debrief#install"]]}
    />
  );
}
