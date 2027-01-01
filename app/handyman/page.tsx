import WorldPage, { worldMetadata } from "@/components/WorldPage";
import World from "@/worlds/handyman/World";

export const metadata = worldMetadata("handyman");

export default function Page() {
  return (
    <WorldPage slug="handyman">
      <World />
    </WorldPage>
  );
}
