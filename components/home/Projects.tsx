import { PROJECTS } from "@/lib/content";
import Stage from "./Stage";
import s from "./projects.module.css";

export default function Projects() {
  return (
    <section id="projects" className={s.projects} aria-labelledby="projects-title">
      <h2 id="projects-title" className="sr">
        projects
      </h2>
      {PROJECTS.slice(0, 3).map((p) => (
        <Stage key={p.slug} project={p} lead />
      ))}
      <div className={s.pairs}>
        {PROJECTS.slice(3).map((p) => (
          <Stage key={p.slug} project={p} />
        ))}
      </div>
    </section>
  );
}
