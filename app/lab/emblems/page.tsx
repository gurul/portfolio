import Emblem from "@/components/Emblem";
import { BENCH, PROJECTS } from "@/lib/content";
export default function Page() {
  return (
    <main style={{ display: "grid", gridTemplateColumns: "repeat(7,1fr)", gap: 16, padding: 90 }}>
      {[...PROJECTS, ...BENCH].map((p) => (
        <div key={p.slug} style={{ aspectRatio: "4/5", borderRadius: 14, overflow: "hidden" }}>
          <Emblem slug={p.slug} />
        </div>
      ))}
    </main>
  );
}
