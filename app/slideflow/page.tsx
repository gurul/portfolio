import WorldPage, { worldMetadata } from "@/components/WorldPage";
import World from "@/worlds/slideflow/World";

export const metadata = worldMetadata("slideflow");

export default function Page() {
  return (
    <WorldPage slug="slideflow">
      <World />
    </WorldPage>
  );
}
