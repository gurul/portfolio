// Stands in for Handyman's server. The widget posts to /step exactly as it would
// to the vision model; the reply is the same protocol shape, but the target comes
// from questions.ts and its coordinates are measured from the live page.
import { QUESTIONS, UNKNOWN, type Question } from "./questions";

type Call = { tool_name: "point"; element: string; x: number; y: number; instruction: string } | { tool_name: "answer"; content: string };
type Request = { session_id: string; question: string };
type Progress = { id: string; stop: number; led: boolean; at: number };

export const PREFIX = "handyman-guide";
const KEY = `${PREFIX}:progress`;
const MARGIN = 76; // the fixed header

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));
const calm = () => matchMedia("(prefers-reduced-motion: reduce)").matches;
let followed = false;

function read(): Progress | null {
  try {
    return JSON.parse(sessionStorage.getItem(KEY) ?? "null");
  } catch {
    return null;
  }
}
function write(p: Progress) {
  try {
    sessionStorage.setItem(KEY, JSON.stringify(p));
  } catch {}
}

/** A tour left behind long ago should not start talking on the next visit. */
export function dropStaleTour() {
  const p = read();
  if (p && Date.now() - p.at < 30_000) return;
  try {
    sessionStorage.removeItem(`${PREFIX}:session`);
  } catch {}
}

/** The widget replays finished tours from storage. Here every step is measured fresh. */
export function dropReplays() {
  try {
    for (const k of Object.keys(localStorage)) if (k.startsWith(`${PREFIX}:cache:`)) localStorage.removeItem(k);
  } catch {}
}

async function until<T>(get: () => T | null | undefined | false, ms: number): Promise<T | null> {
  for (const end = Date.now() + ms; ; await sleep(60)) {
    const v = get();
    if (v) return v;
    if (Date.now() > end) return null;
  }
}

/** Middle of the element's first line, so a wrapped link is still hit. */
function spot(el: Element) {
  const r = el.getClientRects()[0];
  return r && r.width > 0 ? { x: r.left + r.width / 2, y: r.top + r.height / 2 } : null;
}
function onTop(el: Element) {
  const p = spot(el);
  const hit = p && document.elementFromPoint(p.x, p.y);
  return !!hit && el.contains(hit);
}
function inFrame(el: Element, top = 0) {
  const p = spot(el);
  return !!p && p.y > top && p.y < innerHeight - 24 && p.x > 0 && p.x < innerWidth;
}

/** Scrolls until the element is on screen, still, and not covered. */
async function bring(el: Element) {
  if (!spot(el)) return false;
  let last = "";
  let still = 0;
  let tries = 0;
  for (const end = Date.now() + 5000; Date.now() < end; await sleep(50)) {
    const p = spot(el);
    const now = p ? `${Math.round(p.x)},${Math.round(p.y)}` : "";
    still = now === last ? still + 1 : 0;
    last = now;
    if (still < 4) continue;
    if (inFrame(el, MARGIN) && onTop(el)) return true;
    if (tries === 4) return false;
    el.scrollIntoView({ block: "center", inline: "center", behavior: tries++ || calm() ? "instant" : "smooth" });
    still = 0;
  }
  return false;
}

function point(el: Element, instruction: string): Call {
  const p = spot(el)!;
  const label = (el.getAttribute("aria-label") ?? el.textContent ?? "").trim().replace(/\s+/g, " ");
  return {
    tool_name: "point",
    element: `the "${label}" ${el.tagName === "A" ? "link" : "button"}`,
    x: Math.round((p.x / innerWidth) * 1000),
    y: Math.round((p.y / innerHeight) * 1000),
    instruction,
  };
}

/** The visible way to a section from wherever we are: its header link, else home. */
function wayTo(q: Question) {
  const links = document.querySelectorAll<HTMLAnchorElement>(`header a[href="${q.lead.href}"], header a[href="/"]`);
  const seen = [...links].filter((a) => inFrame(a));
  return seen.find((a) => a.getAttribute("href") === q.lead.href) ?? (document.querySelector(q.section) ? null : seen[0]) ?? null;
}
function facing(q: Question) {
  const r = document.querySelector(q.section)?.getBoundingClientRect();
  return !!r && r.top < innerHeight * 0.6 && r.bottom > innerHeight * 0.3;
}

async function next({ session_id, question }: Request): Promise<Call> {
  const q = QUESTIONS.find((x) => x.ask === question) ?? QUESTIONS.find((x) => x.like.test(question));
  if (!q) return { tool_name: "answer", content: UNKNOWN };

  const saved = read();
  const p = saved?.id === session_id ? saved : { id: session_id, stop: 0, led: false, at: 0 };
  const save = () => write({ ...p, at: Date.now() });

  if (p.stop === 0) {
    const way = wayTo(q);
    if (!p.led && way && !facing(q)) {
      p.led = true;
      followed = false;
      way.addEventListener("click", () => (followed = true), { once: true });
      save();
      return point(way, way.getAttribute("href") === "/" ? "That is on the home page. Press guru to go there." : q.lead.say);
    }
    // "Next" without a click: open the link on their behalf, or there is nothing to point at
    if (!document.querySelector(q.section)) {
      if (!followed) way?.click();
      await until(() => document.querySelector(q.section), 10_000);
    }
  }

  while (p.stop < q.stops.length) {
    const stop = q.stops[p.stop++];
    save();
    for (const target of stop.targets) {
      const el = [...document.querySelectorAll(target)].at(-1);
      if (el && (await bring(el))) return point(el, stop.say);
    }
  }
  return { tool_name: "answer", content: q.done };
}

export async function transport(path: string, init: { body?: unknown }) {
  if (path !== "/step") throw new Error(`no ${path} on this site`);
  const tool_call = await next(init.body as Request);
  if (tool_call.tool_name === "answer") setTimeout(dropReplays, 50);
  return { step: { note: null, thought: "", tool_call } };
}
