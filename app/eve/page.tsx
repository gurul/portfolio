import WorldPage, { worldMetadata } from "@/components/WorldPage";
import World from "@/worlds/eve/World";

export const metadata = worldMetadata("eve");

export default function Page() {
  return (
    <WorldPage slug="eve">
      <World />
    </WorldPage>
  );
}
