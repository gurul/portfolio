"use client";
import "@fontsource/poppins/400.css";
import "@fontsource/poppins/500.css";
import { useState } from "react";
import type { SceneProps } from "@/lib/types";
import { ask } from "./Guide";
import { QUESTIONS } from "./questions";
import s from "./handyman.module.css";

/** The page you are on is the demo: each question starts the real widget over it. */
export default function Thumb(_: SceneProps) {
  const [failed, setFailed] = useState(false);
  return (
    <div className={s.thumb}>
      <p className={s.lead}>ask this site something.</p>
      <ul className={s.questions}>
        {QUESTIONS.map((q) => (
          <li key={q.ask}>
            <button type="button" onClick={() => ask(q.ask).then(() => setFailed(false), () => setFailed(true))}>
              {q.ask}
            </button>
          </li>
        ))}
      </ul>
      <p className={s.honest} role="status">
        {failed ? "the widget did not load. try that again in a moment." : "this is the real widget. here its steps come from a short script instead of the vision model."}
      </p>
    </div>
  );
}
