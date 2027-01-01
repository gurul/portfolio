// Bundles the real Handyman widget (packages/core of github.com/gurul/handyman), source untouched,
// into public/apps/handyman/handyman.js.
//   node scripts/apps/handyman.mjs <path to a handyman clone> <scratch build dir>
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { createRequire } from "node:module";

const [repo, work] = process.argv.slice(2).map((p) => path.resolve(p));
if (!repo || !work) throw new Error("usage: handyman.mjs <handyman clone> <build dir>");
const out = path.resolve(import.meta.dirname, "../../public/apps/handyman");

fs.mkdirSync(work, { recursive: true });
fs.cpSync(path.join(repo, "packages/core/src"), path.join(work, "src"), { recursive: true });
fs.writeFileSync(path.join(work, "package.json"), '{ "private": true, "type": "module" }');
execFileSync("npm", ["i", "--no-audit", "--no-fund", "esbuild@0.28", "@zumer/snapdom@2.15.0"], { cwd: work, stdio: "inherit" });

const { buildSync } = createRequire(path.join(work, "x.js"))("esbuild");
// same shape as the project's own build: one IIFE exposing `Handyman`
buildSync({
  entryPoints: [path.join(work, "src/index.ts")],
  outfile: path.join(out, "handyman.js"),
  bundle: true,
  minify: true,
  format: "iife",
  globalName: "Handyman",
  target: "es2022",
  legalComments: "none",
});
fs.copyFileSync(path.join(repo, "LICENSE"), path.join(out, "LICENSE"));
