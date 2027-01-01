import Tile from "@/components/Tile";
import Wake from "@/components/Wake";
import { PROJECTS } from "@/lib/content";
import { LINES } from "@/lib/reels";
import Stage from "./Stage";
import s from "./projects.module.css";

export default function Projects() {
  return (
    <section id="projects" className={s.projects} aria-labelledby="projects-title">
      <h2 id="projects-title" className="sr">
        projects
      </h2>
      {PROJECTS.slice(0, 3).map((p) => (
        <Stage key={p.slug} project={p} />
      ))}
      <Wake />
      <ul className={s.more}>
        {PROJECTS.slice(3).map((p) => (
          <li key={p.slug} id={p.slug}>
            <Tile slug={p.slug} name={p.name} line={LINES[p.slug]} href={`/${p.slug}`} />
          </li>
        ))}
      </ul>
    </section>
  );
}
