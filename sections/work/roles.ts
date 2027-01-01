import { WORK } from "@/lib/content";

// The timeline's label and the organisation's website, for each entry in WORK, same order. `pic` is a capture of
// the site in public/media/work; without one the panel shows its name or logo on `colour`.
const EXTRA: { short: string; site: string; pic?: string; logo?: string; colour?: string }[] = [
  { short: "ATLAS", site: "atlas.cern", pic: "atlas" },
  { short: "Encode AI", site: "encodeai.org", colour: "#1b1b1f" },
  { short: "MIT IMES", site: "imes.mit.edu", pic: "imes" },
  { short: "Quadrant", site: "quadranttechnologies.com", pic: "quadrant" },
  { short: "MIT Critical Data", site: "criticaldata.mit.edu", pic: "critical" },
  { short: "PwC", site: "pwc.com", logo: "pwc", colour: "#ffffff" },
  { short: "Comma Capital", site: "comma.vc", colour: "#2743ff" },
  { short: "AfterQuery", site: "afterquery.com", pic: "afterquery" },
  { short: "Era", site: "era.world", pic: "era2" },
  { short: "Era", site: "era.world", pic: "era" },
];

/** Newest first. */
export const ROLES = WORK.map((job, i) => ({ ...job, ...EXTRA[i], since: job.when.split(" – ")[0] })).reverse();
export const LAST = ROLES.length - 1;
