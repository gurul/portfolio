"use client";
import { ask } from "@/worlds/handyman/Guide";

const ASKS = [
  ["my work history", "where has Guru worked?"],
  ["the robots", "show me the robots"],
  ["my research", "where is the research?"],
] as const;

/** Handyman, my own project, shows visitors around. */
export default function Ask() {
  return (
    <p>
      AI Engineer at Era. want a hand? let handyman show you{" "}
      {ASKS.map(([label, question], i) => (
        <span key={label}>
          {i > 0 && (i === ASKS.length - 1 ? " or " : ", ")}
          <button type="button" onClick={() => ask(question).catch(() => {})}>
            {label}
          </button>
        </span>
      ))}
      .
    </p>
  );
}
