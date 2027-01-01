import WorldPage, { worldMetadata } from "@/components/WorldPage";
import World from "@/worlds/harborline/World";

export const metadata = worldMetadata("harborline");

export default function Page() {
  return (
    <WorldPage slug="harborline">
      <World />
    </WorldPage>
  );
}
