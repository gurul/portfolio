import { WORK } from "@/lib/content";
import type { Build, Shape } from "./shapes/kit";
import { collision, corpora, field, gate, graph, world } from "./shapes/research";
import { bench, device, portfolios, thirty, voice, type Voice } from "./shapes/product";

// One drawing per entry in WORK, same order. `short` is the timeline label;
// `caption` says what the drawing is, and never states a result.
const EXTRA: { short: string; caption: string; draw: Build }[] = [
  { short: "ATLAS", caption: "a collision inside a detector, seen end on", draw: collision },
  { short: "Encode AI", caption: "two equal crowds, two unequal doors", draw: gate },
  { short: "MIT IMES", caption: "a world of researchers, mapped from MIT", draw: world },
  { short: "Quadrant", caption: "one question hopping through a graph", draw: graph },
  { short: "MIT Critical Data", caption: "four languages across, three model families down", draw: corpora },
  { short: "PwC", caption: "loose records becoming a portfolio", draw: portfolios },
  { short: "Comma Capital", caption: "thirty step forward", draw: thirty },
  { short: "AfterQuery", caption: "15 models down, 80 tasks across", draw: bench },
  { short: "Era", caption: "a small device, lifted apart", draw: device },
  { short: "Era", caption: "a voice note. move across it", draw: voice },
];

export const ROLES = WORK.map((job, i) => ({ ...job, ...EXTRA[i], since: job.when.split(" – ")[0] }));
export const LAST = ROLES.length - 1;

/** Index -1 is the plain field before the first job. */
export const draw = (i: number, box: { w: number; h: number; n: number }): Shape & Partial<Voice> => (i < 0 ? field(box) : ROLES[i].draw(box));
