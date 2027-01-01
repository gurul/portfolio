import WorldPage, { worldMetadata } from "@/components/WorldPage";
import World from "@/worlds/cameraboi/World";

export const metadata = worldMetadata("cameraboi");

export default function Page() {
  return (
    <WorldPage slug="cameraboi">
      <World />
    </WorldPage>
  );
}
