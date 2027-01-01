"use client";
import Link from "next/link";
import { useState } from "react";
import Emblem from "@/components/Emblem";
import { ALL } from "@/components/links";
import s from "./hero.module.css";

/** Every project in one flat row. The one you point at opens; on a phone the row simply scrolls. */
export default function Row() {
  const [open, setOpen] = useState(0);
  return (
    <ul className={s.row} aria-label="all projects">
      {ALL.map((p, i) => (
        <li key={p.slug} data-open={i === open}>
          <Link href={p.to} data-front={i === open} aria-label={`${p.name}, ${p.kind}`} onPointerEnter={() => setOpen(i)} onFocus={() => setOpen(i)}>
            <span className={s.card}>
              <Emblem slug={p.slug} />
            </span>
            <span className={s.name}>
              <strong>{p.name}</strong> {p.kind}
            </span>
          </Link>
        </li>
      ))}
    </ul>
  );
}
