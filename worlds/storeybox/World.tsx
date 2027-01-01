import Story from "@/components/Story";
import Thumb from "./Thumb";

export default function World() {
  return (
    <Story
      slug="storeybox"
      show={<Thumb />}
      beats={[
        { title: "step inside", text: "You come in alone or with someone who matters, and answer four questions written by people who care about good conversation. The booth handles the pacing. The warmth stays human." },
        { title: "leave with something to hold", text: "A printed photostrip in your hand, and a private film of what you said. Scan the code on the strip and the story plays back." },
        { title: "yours alone", text: "Nothing is shared by default. So far the booth has collected 800+ stories from 200+ people, who rate it 4.7 out of 5." },
      ]}
      links={[["the company, storeybox.co", "https://www.storeybox.co"], ["why storeybox exists", "https://www.storeybox.co/blog/why-storeybox-exists"]]}
    />
  );
}
