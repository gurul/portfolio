// Turns the SO-101 URDF and its STL files (about 16 MB) into public/media/so101/arm.bin.
//   node bench/so101/build.mjs <folder with so101.urdf and assets/>
// File layout: gzip( u32 header length | JSON header | byte streams ). The header keeps the joint
// tree exactly as the URDF has it; each mesh is welded, simplified to MAX_ERROR and quantized.
import { readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { gzipSync } from "node:zlib";
import { MeshoptSimplifier } from "meshoptimizer";
import { MeshoptEncoder } from "meshoptimizer/encoder";
import { shade, sky } from "./occlusion.mjs";

const MODEL = process.argv[2];
if (!MODEL) throw new Error("usage: node build.mjs <model folder>");
const OUT = join(dirname(fileURLToPath(import.meta.url)), "../../public/media/so101/arm.bin");
const MAX_ERROR = 0.00003; // metres: well under a tenth of a screen pixel at the largest size shown
const CREASE = Math.cos((32 * Math.PI) / 180);

await Promise.all([MeshoptSimplifier.ready, MeshoptEncoder.ready]);

// ---- URDF -----------------------------------------------------------------
const urdf = readFileSync(join(MODEL, "so101.urdf"), "utf8").replace(/<!--[\s\S]*?-->/g, "");
const attr = (s, name) => s.match(new RegExp(`\\b${name}="([^"]*)"`))?.[1];
const nums = (s) => s.trim().split(/\s+/).map((v) => +(+v).toFixed(8));
const pose = (s) => {
  const o = s.match(/<origin[^>]*>/)[0];
  return { xyz: nums(attr(o, "xyz")), rpy: nums(attr(o, "rpy")) };
};
const links = [...urdf.matchAll(/<link name="([^"]+)">([\s\S]*?)<\/link>/g)].map(([, name, body]) => ({
  name,
  parts: [...body.matchAll(/<visual>([\s\S]*?)<\/visual>/g)].map(([, v]) => ({
    mesh: attr(v.match(/<mesh[^>]*>/)[0], "filename").replace(/^assets\/|\.stl$/g, ""),
    servo: attr(v.match(/<material[^>]*>/)[0], "name") === "sts3215",
    ...pose(v),
  })),
}));
const joints = [...urdf.matchAll(/<joint name="([^"]+)" type="([^"]+)">([\s\S]*?)<\/joint>/g)].map(([, name, type, body]) => {
  const limit = body.match(/<limit[^>]*>/)?.[0];
  return {
    name,
    parent: attr(body.match(/<parent[^>]*>/)[0], "link"),
    child: attr(body.match(/<child[^>]*>/)[0], "link"),
    ...pose(body),
    ...(type === "revolute" && { min: +attr(limit, "lower"), max: +attr(limit, "upper") }),
  };
});

// ---- meshes ---------------------------------------------------------------
function weld(file) {
  const b = readFileSync(file);
  const tris = b.readUInt32LE(80);
  const seen = new Map();
  const pos = [];
  const index = [];
  for (let t = 0; t < tris; t++) {
    const tri = [0, 1, 2].map((c) => {
      const at = 84 + t * 50 + 12 + c * 12;
      const p = [0, 4, 8].map((o) => b.readFloatLE(at + o));
      const key = p.map((v) => Math.round(v * 2e6)).join();
      if (!seen.has(key)) seen.set(key, pos.push(...p) / 3 - 1);
      return seen.get(key);
    });
    if (tri[0] !== tri[1] && tri[1] !== tri[2] && tri[0] !== tri[2]) index.push(...tri);
  }
  return { pos: new Float32Array(pos), index: new Uint32Array(index) };
}

const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const norm = (a) => { const l = Math.hypot(...a) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };

/** Smooth normals that break at creases. Area weighting keeps big flat faces flat. */
function corners({ pos, index }) {
  const P = (i) => [pos[i * 3], pos[i * 3 + 1], pos[i * 3 + 2]];
  const faces = [];
  const around = new Map();
  for (let f = 0; f < index.length / 3; f++) {
    const v = [0, 1, 2].map((c) => index[f * 3 + c]);
    const [a, b, c] = v.map(P);
    const n = cross(sub(b, a), sub(c, a));
    faces.push({ v, n: norm(n), area: Math.hypot(...n) });
    v.forEach((i) => (around.get(i) ?? around.set(i, []).get(i)).push(f));
  }
  return faces.map(({ v, n }) => v.map((i) => {
    const sum = [0, 0, 0];
    for (const g of around.get(i)) if (dot(faces[g].n, n) > CREASE) for (let k = 0; k < 3; k++) sum[k] += faces[g].n[k] * faces[g].area;
    return { p: P(i), n: norm(sum) };
  }));
}

const oct = ([x, y, z]) => {
  const s = Math.abs(x) + Math.abs(y) + Math.abs(z);
  let [u, v] = [x / s, y / s];
  if (z < 0) [u, v] = [(1 - Math.abs(v)) * (u < 0 ? -1 : 1), (1 - Math.abs(u)) * (v < 0 ? -1 : 1)];
  return [Math.round(u * 127), Math.round(v * 127)];
};

const streams = [];
let offset = 0;
const push = (bytes) => { streams.push(bytes); offset += bytes.length; };
/** Zigzag deltas, low bytes then high bytes: turns smooth data into long runs gzip can use. */
function pushDelta(values) {
  const lo = new Uint8Array(values.length);
  const hi = new Uint8Array(values.length);
  let last = 0;
  values.forEach((v, i) => {
    const d = ((v - last) << 16) >> 16;
    const z = ((d << 1) ^ (d >> 15)) & 0xffff;
    lo[i] = z & 255;
    hi[i] = z >> 8;
    last = v;
  });
  push(lo);
  push(hi);
}

const turn = ([r, p, y]) => {
  const [cr, sr, cp, sp, cy, sy] = [Math.cos(r), Math.sin(r), Math.cos(p), Math.sin(p), Math.cos(y), Math.sin(y)];
  return [[cy * cp, cy * sp * sr - sy * cr, cy * sp * cr + sy * sr], [sy * cp, sy * sp * sr + cy * cr, sy * sp * cr - cy * sr], [-sp, cp * sr, cp * cr]];
};
const names = [...new Set(links.flatMap((l) => l.parts.map((p) => p.mesh)))];
const lean = Object.fromEntries(names.map((name) => {
  const raw = weld(join(MODEL, "assets", `${name}.stl`));
  const [index] = MeshoptSimplifier.simplify(raw.index, raw.pos, 3, 0, MAX_ERROR, ["ErrorAbsolute", "Prune"]);
  return [name, { pos: raw.pos, index, before: raw.index.length / 3 }];
}));
const place = ({ rpy, xyz }) => {
  const R = turn(rpy);
  return ([x, y, z], move = 1) => R.map((r, k) => r[0] * x + r[1] * y + r[2] * z + move * xyz[k]);
};
const blockers = (link) => link.parts.flatMap((part) => {
  const { pos, index } = lean[part.mesh];
  const to = place(part);
  return [...index].flatMap((i) => to([pos[i * 3], pos[i * 3 + 1], pos[i * 3 + 2]]));
});

const meshes = {};
let before = 0;
let after = 0;
for (const name of names) {
  const link = links.find((l) => l.parts.some((p) => p.mesh === name));
  const part = link.parts.find((p) => p.mesh === name);
  // Servos are near black and shared between links, so they carry no shade of their own.
  const look = part.servo ? () => 1 : sky(blockers(link));
  const to = place(part);
  const faces = corners(lean[name]);
  const all = (part.servo ? faces.map((t) => t.map((c) => ({ ...c, s: 1 }))) : shade(faces, (p, n) => look(to(p), to(n, 0)))).flat();
  const min = [0, 1, 2].map((k) => Math.min(...all.map((c) => c.p[k])));
  const size = Math.max(...[0, 1, 2].map((k) => Math.max(...all.map((c) => c.p[k])) - min[k]));
  const seen = new Map();
  const verts = [];
  const index = new Uint32Array(all.map(({ p, n, s }) => {
    const v = [...p.map((x, k) => Math.round(((x - min[k]) / size) * 65535)), ...oct(n), Math.round(s * 255)];
    const key = v.join();
    if (!seen.has(key)) seen.set(key, verts.push(v) - 1);
    return seen.get(key);
  }));
  const [remap] = MeshoptEncoder.reorderMesh(index, true, true);
  const sorted = [];
  verts.forEach((v, i) => { sorted[remap[i]] = v; });
  if (sorted.length > 65535) throw new Error(`${name} needs 32-bit indices`);
  meshes[name] = { offset, vertices: sorted.length, indices: index.length, min, size };
  for (let k = 0; k < 6; k++) pushDelta(sorted.map((v) => v[k])); // x, y, z, normal u, normal v, shade
  pushDelta([...index]);
  before += lean[name].before;
  after += index.length / 3;
  console.log(name.padEnd(36), lean[name].before, "->", index.length / 3, "triangles,", sorted.length, "vertices");
}

const header = Buffer.from(JSON.stringify({ links, joints, meshes }));
const length = Buffer.alloc(4);
length.writeUInt32LE(header.length);
const file = gzipSync(Buffer.concat([length, header, ...streams]), { level: 9 });
writeFileSync(OUT, file);
console.log(`${before} -> ${after} triangles, ${(file.length / 1024).toFixed(0)} KB`);
