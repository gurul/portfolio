// Used by build.mjs: how much open sky each point of a printed part can see, so joints and
// cavities can be shaded properly without any screen-space work in the browser.
const RAYS = 96;
const RANGE = 0.045; // metres: shade fades out with the distance to what blocks the light
const LIFT = 0.0002;

/** Bounding volume tree over a flat [ax,ay,az,bx,...] triangle list. */
function tree(tri) {
  const count = tri.length / 9;
  const ids = Array.from({ length: count }, (_, i) => i);
  const mid = (i, k) => tri[i * 9 + k] + tri[i * 9 + 3 + k] + tri[i * 9 + 6 + k];
  const build = (list) => {
    const lo = [1e9, 1e9, 1e9];
    const hi = [-1e9, -1e9, -1e9];
    for (const i of list) for (let j = 0; j < 9; j++) {
      const v = tri[i * 9 + j];
      if (v < lo[j % 3]) lo[j % 3] = v;
      if (v > hi[j % 3]) hi[j % 3] = v;
    }
    if (list.length <= 6) return { lo, hi, list };
    const size = hi.map((h, k) => h - lo[k]);
    const k = size.indexOf(Math.max(...size));
    list.sort((a, b) => mid(a, k) - mid(b, k));
    const half = list.length >> 1;
    return { lo, hi, a: build(list.slice(0, half)), b: build(list.slice(half)) };
  };
  return build(ids);
}

/** Distance to the nearest triangle along o + t d, or `far`. */
function nearest(node, tri, o, d, far) {
  const stack = [node];
  while (stack.length) {
    const n = stack.pop();
    let t0 = 0;
    let t1 = far;
    for (let k = 0; k < 3 && t0 <= t1; k++) {
      const a = (n.lo[k] - o[k]) / d[k];
      const b = (n.hi[k] - o[k]) / d[k];
      t0 = Math.max(t0, Math.min(a, b));
      t1 = Math.min(t1, Math.max(a, b));
    }
    if (t0 > t1) continue;
    if (!n.list) { stack.push(n.a, n.b); continue; }
    for (const i of n.list) {
      const p = i * 9;
      const e1x = tri[p + 3] - tri[p], e1y = tri[p + 4] - tri[p + 1], e1z = tri[p + 5] - tri[p + 2];
      const e2x = tri[p + 6] - tri[p], e2y = tri[p + 7] - tri[p + 1], e2z = tri[p + 8] - tri[p + 2];
      const hx = d[1] * e2z - d[2] * e2y, hy = d[2] * e2x - d[0] * e2z, hz = d[0] * e2y - d[1] * e2x;
      const det = e1x * hx + e1y * hy + e1z * hz;
      if (Math.abs(det) < 1e-14) continue;
      const sx = o[0] - tri[p], sy = o[1] - tri[p + 1], sz = o[2] - tri[p + 2];
      const u = (sx * hx + sy * hy + sz * hz) / det;
      if (u < 0 || u > 1) continue;
      const qx = sy * e1z - sz * e1y, qy = sz * e1x - sx * e1z, qz = sx * e1y - sy * e1x;
      const v = (d[0] * qx + d[1] * qy + d[2] * qz) / det;
      if (v < 0 || u + v > 1) continue;
      const t = (e2x * qx + e2y * qy + e2z * qz) / det;
      if (t > 1e-6 && t < far) far = t;
    }
  }
  return far;
}

/** Returns (p, n) => openness 0..1, given the triangles that can block the light (same frame). */
export function sky(tri) {
  const root = tree(tri);
  return (p, n) => {
    const a = Math.abs(n[0]) < 0.9 ? [1, 0, 0] : [0, 1, 0];
    let t = [n[1] * a[2] - n[2] * a[1], n[2] * a[0] - n[0] * a[2], n[0] * a[1] - n[1] * a[0]];
    const l = Math.hypot(...t);
    t = t.map((v) => v / l);
    const b = [n[1] * t[2] - n[2] * t[1], n[2] * t[0] - n[0] * t[2], n[0] * t[1] - n[1] * t[0]];
    const o = p.map((v, k) => v + n[k] * LIFT);
    let open = 0;
    for (let i = 0; i < RAYS; i++) {
      const r = Math.sqrt((i + 0.5) / RAYS); // cosine-weighted spiral
      const w = i * 2.399963;
      const [x, y, z] = [r * Math.cos(w), r * Math.sin(w), Math.sqrt(1 - r * r)];
      const d = [0, 1, 2].map((k) => t[k] * x + b[k] * y + n[k] * z || 1e-12);
      open += nearest(root, tri, o, d, RANGE) / RANGE;
    }
    return open / RAYS;
  };
}

const LONG = 0.016; // always split edges longer than this (metres)
const SHORT = 0.0016; // never split edges shorter than this
const STEP = 0.045; // split when the real shade at the midpoint is this far from the blend

/** Adds the shade `s` to every {p, n} corner, splitting edges where a straight blend would be wrong. */
export function shade(tris, look) {
  const seen = new Map();
  const at = (p, n) => {
    const key = [...p, ...n].map((v) => Math.round(v * 1e6)).join();
    if (!seen.has(key)) seen.set(key, { p, n, s: look(p, n) });
    return seen.get(key);
  };
  const middle = (a, b) => {
    const n = a.n.map((v, k) => v + b.n[k]);
    const l = Math.hypot(...n) || 1;
    return at(a.p.map((v, k) => (v + b.p[k]) / 2), n.map((v) => v / l));
  };
  const spot = (c) => c.p.map((v) => Math.round(v * 1e7)).join();
  const edge = (a, b) => [spot(a), spot(b)].sort().join("|");
  let now = tris.map((t) => t.map((c) => at(c.p, c.n)));
  for (let round = 0; round < 6; round++) {
    // Decide edge by edge, for both faces at once, so neighbours always split alike.
    const cut = new Set();
    for (const t of now) for (let i = 0; i < 3; i++) {
      const [a, b] = [t[i], t[(i + 1) % 3]];
      const d = Math.hypot(...a.p.map((v, k) => v - b.p[k]));
      if (d > LONG || (d > SHORT && Math.abs(middle(a, b).s - (a.s + b.s) / 2) > STEP)) cut.add(edge(a, b));
    }
    if (!cut.size) break;
    const next = [];
    for (let [a, b, c] of now) {
      let hit = [edge(a, b), edge(b, c), edge(c, a)].map((k) => cut.has(k));
      const n = hit.filter(Boolean).length;
      if (n === 0) { next.push([a, b, c]); continue; }
      // turn the triangle so that ab is cut, and (when two are cut) ca is the whole edge
      while (n < 3 && !(hit[0] && !hit[2])) { [a, b, c] = [b, c, a]; hit = [hit[1], hit[2], hit[0]]; }
      const ab = middle(a, b);
      if (n === 1) { next.push([a, ab, c], [ab, b, c]); continue; }
      const bc = middle(b, c);
      if (n === 2) { next.push([ab, b, bc], [a, ab, bc], [a, bc, c]); continue; }
      const ca = middle(c, a);
      next.push([a, ab, ca], [ab, b, bc], [ca, bc, c], [ab, bc, ca]);
    }
    now = next;
  }
  return now;
}
