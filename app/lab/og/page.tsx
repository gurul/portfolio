import Emblem from "@/components/Emblem";
export default function Page() {
  return (
    <div style={{ position: "fixed", zIndex: 99, inset: 0, width: 1200, height: 630, background: "#fff", overflow: "hidden" }}>
      <h1 style={{ position: "absolute", left: 60, top: 60, width: 1020, fontSize: 60, lineHeight: 1.08, letterSpacing: "-0.038em" }}>
        I&rsquo;m Guru. I build at the intersection of AI, memory, human experience, and the physical world.
      </h1>
      {(["debrief", "storeybox", "eve", "handyman", "so101"] as const).map((slug, i) => (
        <div key={slug} style={{ position: "absolute", left: -40 + i * 262, top: 318, width: 232, height: 290, borderRadius: 18, overflow: "hidden" }}>
          <Emblem slug={slug} />
        </div>
      ))}
    </div>
  );
}
