import Story from "@/components/Story";

export default function World() {
  return (
    <Story
      slug="heylily"
      beats={[
        { title: "she picks up first", text: "People you trust ring straight through. Restricted and first-time callers meet Lily, who asks who is calling, then connects them or politely says no." },
        { title: "she listens as it happens", text: "A scam only works while the call is going on. Every sentence is scored in under a millisecond, and the first ten seconds are checked for a synthetic voice." },
        { title: "she keeps family close, not watching", text: "Family hears about what matters, while it matters. Transcripts are not kept by default, and a scam call never becomes a reminder." },
      ]}
      links={[["the GeekWire story", "https://www.geekwire.com/2026/heres-the-pitch-uw-students-get-in-the-room-with-key-investors-to-share-their-ai-startup-ideas/"]]}
    />
  );
}
