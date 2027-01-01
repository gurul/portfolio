import type { Slug } from "./content";

/** One line under each name on the home page. */
export const LINES: Record<Slug, string> = {
  storeybox: "a booth that turns an honest conversation into a film and a photostrip.",
  eve: "a companion on your Mac. go on, say hi.",
  handyman: "ask a website a question and a hand shows you where to click.",
  heylily: "answers unknown callers first, so scams stop at the door.",
  harborline: "alerts, shelters and safer routes, checked before you read them.",
  slideflow: "rehearse a talk and see where the time went.",
  debrief: "memory that coding agents keep, prune and correct themselves.",
};

/** Recorded clips, in order: public/media/reels/<slug>-<clip>.mp4 */
export const BOOTH = ["booth", "questions", "keepsake", "words"];
/** Handyman's own demo recording, cut in four. The shopper's name and location are covered. */
export const HANDYMAN = ["ask", "point", "cart", "done"];
