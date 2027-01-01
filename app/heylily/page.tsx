import WorldPage, { worldMetadata } from "@/components/WorldPage";
import World from "@/worlds/heylily/World";

export const metadata = worldMetadata("heylily");

export default function Page() {
  return (
    <WorldPage slug="heylily">
      <World />
    </WorldPage>
  );
}
