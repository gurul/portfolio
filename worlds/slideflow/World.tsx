import Story from "@/components/Story";

export default function World() {
  return (
    <Story
      slug="slideflow"
      beats={[
        { title: "bring your slides", text: "Upload a PDF, press play, and give the talk out loud, the way you would in the room." },
        { title: "see where the time went", text: "It keeps a clock on every slide, so the one you linger on is easy to spot." },
        { title: "read what you said", text: "Your words are transcribed slide by slide, ready to download. The audio is deleted after transcription." },
      ]}
    />
  );
}
