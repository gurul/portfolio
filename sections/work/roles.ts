import { WORK } from "@/lib/content";

// The timeline's label and the organisation's website, for each entry in WORK, same order. `pic` is a capture of
// the site in public/media/work.
const EXTRA: { short: string; site: string; pic: string }[] = [
  { short: "ATLAS", site: "atlas.cern", pic: "atlas" },
  { short: "Encode AI", site: "encodeai.org", pic: "encode" },
  { short: "MIT IMES", site: "imes.mit.edu", pic: "imes" },
  { short: "Quadrant", site: "quadranttechnologies.com", pic: "quadrant" },
  { short: "MIT Critical Data", site: "criticaldata.mit.edu", pic: "critical" },
  { short: "PwC", site: "pwc.com", pic: "pwc-home" },
  { short: "Comma Capital", site: "comma.vc", pic: "comma" },
  { short: "AfterQuery", site: "afterquery.com", pic: "afterquery" },
  { short: "Era", site: "era.world", pic: "era" },
];

/** Newest first. */
export const ROLES = WORK.map((job, i) => ({ ...job, ...EXTRA[i], since: job.when.split(" – ")[0] })).reverse();
export const LAST = ROLES.length - 1;
