import { ViewTransition } from "react";
import Link from "next/link";
import type { BenchSlug, Slug } from "@/lib/content";
import Emblem from "./Emblem";
import s from "./tile.module.css";

/** A drawn thumbnail with a name and one line. Used for every project that isn't shown large. */
export default function Tile({ slug, name, line, href }: { slug: Slug | BenchSlug; name: string; line?: string; href: string }) {
  const body = (
    <>
      <ViewTransition name={`world-${slug}`} share="morph" default="none">
        <span className={`tile ${s.art}`}>
          <Emblem slug={slug} />
        </span>
      </ViewTransition>
      <h3>{name}</h3>
      {line && <p>{line}</p>}
    </>
  );
  return href.startsWith("/") ? (
    <Link href={href} className={s.link}>
      {body}
    </Link>
  ) : (
    <a href={href} target="_blank" rel="noreferrer" className={s.link}>
      {body}
    </a>
  );
}
