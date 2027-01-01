import { WORK } from "@/lib/content";

// The timeline's label and picture (public/media/work) for each entry in WORK, same order.
const EXTRA = [
  { short: "ATLAS", pic: "atlas" },
  { short: "Encode AI", pic: "encode" },
  { short: "MIT IMES", pic: "imes" },
  { short: "Quadrant", pic: "quadrant" },
  { short: "MIT Critical Data", pic: "critical" },
  { short: "PwC", pic: "pwc" },
  { short: "Comma Capital", pic: "comma" },
  { short: "AfterQuery", pic: "afterquery" },
  { short: "Era", pic: "era" },
  { short: "Era", pic: "era2" },
];

/** Newest first. */
export const ROLES = WORK.map((job, i) => ({ ...job, ...EXTRA[i], since: job.when.split(" – ")[0] })).reverse();
export const LAST = ROLES.length - 1;
