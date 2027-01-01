import { WORK } from "@/lib/content";
import type { Build, Shape } from "./shapes/kit";
import { collision, corpora, field, gate, graph, world } from "./shapes/research";
import { bench, device, portfolios, thirty, voice } from "./shapes/product";

// One drawing per entry in WORK, same order. `short` is the timeline label.
const EXTRA: { short: string; draw: Build }[] = [
  { short: "ATLAS", draw: collision },
  { short: "Encode AI", draw: gate },
  { short: "MIT IMES", draw: world },
  { short: "Quadrant", draw: graph },
  { short: "MIT Critical Data", draw: corpora },
  { short: "PwC", draw: portfolios },
  { short: "Comma Capital", draw: thirty },
  { short: "AfterQuery", draw: bench },
  { short: "Era", draw: device },
  { short: "Era", draw: voice },
];

/** Newest first. */
export const ROLES = WORK.map((job, i) => ({ ...job, ...EXTRA[i], since: job.when.split(" – ")[0] })).reverse();
export const LAST = ROLES.length - 1;

/** Index -1 is the plain field before the first job. */
export const draw = (i: number, box: { w: number; h: number; n: number }): Shape => (i < 0 ? field(box) : ROLES[i].draw(box));
