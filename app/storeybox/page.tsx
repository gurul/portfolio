import WorldPage, { worldMetadata } from "@/components/WorldPage";
import World from "@/worlds/storeybox/World";

export const metadata = worldMetadata("storeybox");

export default function Page() {
  return (
    <WorldPage slug="storeybox">
      <World />
    </WorldPage>
  );
}
