"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";
import Emblem from "./Emblem";
import { ALL } from "./links";
import s from "./nav.module.css";

const SECTIONS = [
  ["projects", "/#projects"],
  ["work", "/#work"],
  ["communities", "/#communities"],
  ["bench", "/#bench"],
  ["about", "/#about"],
] as const;

export default function Nav() {
  const dialog = useRef<HTMLDialogElement>(null);
  const path = usePathname();
  useEffect(() => dialog.current?.close(), [path]);
  const bar = useRef<HTMLElement>(null);
  // Out of the way while reading down, back the moment you scroll up.
  useEffect(() => {
    let last = scrollY;
    const on = () => {
      if (Math.abs(scrollY - last) < 6) return;
      bar.current?.toggleAttribute("data-away", scrollY > last && scrollY > 160);
      last = scrollY;
    };
    addEventListener("scroll", on, { passive: true });
    return () => removeEventListener("scroll", on);
  }, []);
  const close = () => dialog.current?.close();

  return (
    <>
      <header ref={bar} className={s.nav}>
        <Link href="/" className={s.home} aria-label="guru, home">
          guru
          <img src="/media/sun.png" alt="" width={26} height={26} />
        </Link>
        <nav aria-label="Main">
          <ul className={s.links}>
            {SECTIONS.map(([label, href]) => (
              <li key={label}>
                <Link href={href}>{label}</Link>
              </li>
            ))}
          </ul>
          <button type="button" className={s.open} onClick={() => dialog.current?.showModal()}>
            index
          </button>
        </nav>
      </header>
      <dialog ref={dialog} className={s.index} aria-label="Index" onClick={(e) => e.target === e.currentTarget && close()}>
        <div className={s.sheet}>
          <button type="button" className={s.close} onClick={close}>
            close
          </button>
          <ul className={s.sections}>
            {SECTIONS.map(([label, href]) => (
              <li key={label}>
                <Link href={href} onClick={close}>
                  {label}
                </Link>
              </li>
            ))}
          </ul>
          <ul className={s.all}>
            {ALL.map((p) => (
              <li key={p.slug}>
                <Link href={p.to} onClick={close}>
                  <span className={s.mark}>
                    <Emblem slug={p.slug} />
                  </span>
                  <span>{p.name}</span>
                  <span className={s.kind}>{p.kind}</span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </dialog>
    </>
  );
}
