import type { BenchSlug, Slug } from "@/lib/content";
import { BENCH, PROJECTS } from "@/lib/content";

/** Every piece of work in site order, with where it lives on this site. */
export const ALL = [
  ...PROJECTS.map((p) => ({ slug: p.slug as Slug | BenchSlug, name: p.name, kind: p.kind, to: `/${p.slug}` })),
  ...BENCH.map((b) => ({ slug: b.slug as Slug | BenchSlug, name: b.name, kind: b.kind, to: `/#${b.slug}` })),
];
