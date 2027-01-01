import WorldPage, { worldMetadata } from "@/components/WorldPage";
import World from "@/worlds/debrief/World";

export const metadata = worldMetadata("debrief");

export default function Page() {
  return (
    <WorldPage slug="debrief">
      <World />
    </WorldPage>
  );
}
