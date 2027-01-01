import Story from "@/components/Story";

export default function World() {
  return (
    <Story
      slug="cameraboi"
      beats={[
        { title: "point and ask", text: "Claude can't see a camera, but it can see a picture. cameraboi takes the picture and hands over the file, so you can just ask what is in front of it." },
        { title: "any camera on the Mac", text: "The built-in one, a webcam, a document camera or a capture card. It takes stills, video and timelapses, and turns a clip into one sheet a model can read at a glance." },
        { title: "it can measure, too", text: "On a printed mat it measures in millimetres, counts objects and scans documents. The extra vision models run on the Mac, with no API keys." },
      ]}
    />
  );
}
