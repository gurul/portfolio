// Records the real products in use, one short clip per chapter.
//   PW=/path/to/folder-with-playwright node scripts/reels/record.mjs <slug> [chapter]
// Needs Google Chrome, ffmpeg and playwright. Output: public/media/reels/<slug>-<chapter>.{mp4,jpg}
import { mkdirSync, rmSync, writeFileSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { createRequire } from "node:module";
import { join } from "node:path";
import { tmpdir } from "node:os";

const { chromium } = createRequire(join(process.env.PW ?? process.cwd(), "x.js"))("playwright");
const [slug, only] = process.argv.slice(2);
const { default: reel } = await import(`./${slug}.mjs`);
const size = reel.size ?? { width: 1280, height: 800 };
const out = new URL("../../public/media/reels/", import.meta.url).pathname;
mkdirSync(out, { recursive: true });

const CURSOR = () => {
  if (window !== top) return;
  const add = () => {
    if (document.getElementById("reel-cursor")) return;
    const c = document.createElement("div");
    c.id = "reel-cursor";
    c.innerHTML = '<svg width="26" height="30" viewBox="0 0 26 30"><path d="M3 2v22l6-5.500 4 9 4-1.800-4-8.700h8z" fill="#0b0b0c" stroke="#fff" stroke-width="2" stroke-linejoin="round"/></svg>';
    c.style.cssText = "position:fixed;left:0;top:0;z-index:2147483647;pointer-events:none;transform:translate(-90px,-90px)";
    document.documentElement.append(c);
  };
  addEventListener("DOMContentLoaded", add);
  addEventListener("mousemove", (e) => {
    add();
    document.getElementById("reel-cursor").style.transform = `translate(${e.clientX}px,${e.clientY}px)`;
  }, true);
};

const browser = await chromium.launch({ channel: "chrome" });
for (const [name, chapter] of Object.entries(reel.chapters)) {
  if (only && only !== name) continue;
  const page = await browser.newPage({ viewport: size, deviceScaleFactor: 2, isMobile: !!reel.mobile });
  await page.addInitScript(CURSOR);
  if (reel.setup) await reel.setup(page);
  await page.goto(chapter.url ?? reel.url, { waitUntil: "load" });
  await page.waitForTimeout(reel.settle ?? 2500);
  let at = { x: size.width * 0.62, y: size.height * 0.7 };
  const ease = (t) => (t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2);
  const go = {
    page,
    wait: (ms) => page.waitForTimeout(ms),
    async move(x, y, ms = 700) {
      const from = at;
      const start = Date.now();
      for (let t = 0; t < 1; ) {
        t = Math.min((Date.now() - start) / ms, 1);
        const e = ease(t);
        await page.mouse.move(from.x + (x - from.x) * e, from.y + (y - from.y) * e);
        await page.waitForTimeout(12);
      }
      at = { x, y };
    },
    async to(target, ms) {
      const b = await (typeof target === "string" ? page.locator(target).first() : target).boundingBox();
      await go.move(b.x + b.width / 2, b.y + b.height / 2, ms);
    },
    async click(target, ms) {
      await go.to(target, ms);
      await page.waitForTimeout(140);
      await page.mouse.down();
      await page.waitForTimeout(70);
      await page.mouse.up();
    },
    /** Scrolls the page to `y`, or so that an element sits `offset` pixels from the top. */
    async scroll(target, ms = 1400, offset = 60) {
      const y = typeof target === "number" ? target : await page.locator(target).first().evaluate((e, o) => e.getBoundingClientRect().top + scrollY - o, offset);
      await page.evaluate(([to, span]) => new Promise((done) => {
        const from = scrollY;
        const start = performance.now();
        document.documentElement.style.scrollBehavior = "auto";
        const f = (now) => {
          const t = Math.min((now - start) / span, 1);
          scrollTo(0, from + (to - from) * (t < 0.5 ? 4 * t ** 3 : 1 - (-2 * t + 2) ** 3 / 2));
          t < 1 ? requestAnimationFrame(f) : done();
        };
        requestAnimationFrame(f);
      }), [y, ms]);
    },
  };
  await page.mouse.move(at.x, at.y);
  if (chapter.before) await chapter.before(go);

  const dir = join(tmpdir(), `reel-${slug}-${name}`);
  rmSync(dir, { recursive: true, force: true });
  mkdirSync(dir, { recursive: true });
  const cdp = await page.context().newCDPSession(page);
  const frames = [];
  cdp.on("Page.screencastFrame", ({ data, metadata, sessionId }) => {
    const file = join(dir, `${String(frames.length).padStart(5, "0")}.jpg`);
    writeFileSync(file, Buffer.from(data, "base64"));
    frames.push({ file, t: metadata.timestamp });
    cdp.send("Page.screencastFrameAck", { sessionId }).catch(() => {});
  });
  await cdp.send("Page.startScreencast", { format: "jpeg", quality: 92, maxWidth: size.width * 2, maxHeight: size.height * 2 });
  await chapter.run(go);
  const end = Date.now() / 1000;
  await cdp.send("Page.stopScreencast");
  await page.close();

  const list = frames.map((f, i) => `file '${f.file}'\nduration ${Math.max((frames[i + 1]?.t ?? Math.max(end, f.t + 0.04)) - f.t, 0.001).toFixed(4)}`).join("\n");
  writeFileSync(join(dir, "list.txt"), `${list}\nfile '${frames.at(-1).file}'\n`);
  const w = reel.mobile ? 780 : 1600;
  const base = join(out, `${slug}-${name}`);
  execFileSync("ffmpeg", ["-v", "error", "-y", "-f", "concat", "-safe", "0", "-i", join(dir, "list.txt"), "-vf", `fps=30,scale=${w}:-2:flags=lanczos,format=yuv420p`, "-c:v", "libx264", "-preset", "slow", "-crf", "25", "-movflags", "+faststart", "-an", `${base}.mp4`]);
  execFileSync("ffmpeg", ["-v", "error", "-y", "-i", `${base}.mp4`, "-frames:v", "1", "-q:v", "4", `${base}.jpg`]);
  rmSync(dir, { recursive: true, force: true });
  console.log(slug, name, frames.length, "frames");
}
await browser.close();
