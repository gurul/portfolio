// Draws one frame of eve's face on a 2D canvas, the way Eve Link does: rounded eyes, then the lids cut out of them,
// then the wink, the closed line and the small marks. Units are CSS pixels; `k` is pixels per point.
import { clamp } from "@/lib/hooks";
import type { Mark } from "./expressions";
import type { Frame, Geometry } from "./motion";

type Box = { x: number; y: number; w: number; h: number };
type Ctx = CanvasRenderingContext2D;

export function drawFace(ctx: Ctx, f: Frame, g: Geometry, k: number, width: number, height: number) {
  ctx.clearRect(0, 0, width, height);
  ctx.fillStyle = ctx.strokeStyle = "#fff";
  ctx.lineCap = ctx.lineJoin = "round";
  const px = (g.h * k) / 96;
  const w = g.w * k * f.wide;
  const gap = g.gap * k;
  const hs = [f.left, f.right].map((v) => Math.max(g.h * k * v, 4 * px));
  const roomX = Math.max(width / 2 - gap / 2 - w, 0);
  const roomY = Math.max((height - Math.max(...hs)) / 2, 0);
  const cx = width / 2 + clamp(f.x * k, -roomX, roomX);
  const cy = height / 2 + clamp(f.y * k, -roomY, roomY);
  const boxes = hs.map((h, i): Box => {
    const side = i ? 1 : -1;
    const sink = (f.flat * Math.max(g.h * k - h, 0)) / 2;
    return { x: cx + side * (gap / 2 + w / 2) - w / 2, y: cy - h / 2 + sink, w, h };
  });
  boxes.forEach((box, i) => {
    const collapsed = box.h <= 12 * px;
    if ((i && f.wink > 0.5 && collapsed) || (f.closed > 0.5 && collapsed)) {
      ctx.lineWidth = 4 * px;
      lid(ctx, box, px);
      if (i && f.wink > 0.5) brow(ctx, boxes[0], px);
      return;
    }
    eye(ctx, box, i === 0, f, g, k, px);
  });
  for (const m of f.marks) if (m.scale > 0.01) drawMark(ctx, m, boxes, px, width, height);
}

function eye(ctx: Ctx, b: Box, isLeft: boolean, f: Frame, g: Geometry, k: number, px: number) {
  // Past a full smile (laughing) the top and the lid arch together, which leaves an even crescent.
  const arch = clamp((f.smile - 1) / 0.4);
  const corner = Math.min(g.corner * k * f.corner, b.h / 2, b.w / 2);
  const arched = Math.min(corner + (b.w / 2 - corner) * arch, b.h / 2);
  const top = arched + (Math.min(7 * px, arched) - arched) * f.flat;
  ctx.beginPath();
  ctx.roundRect(b.x, b.y, b.w, b.h, [top, top, corner, corner]);
  ctx.fill();
  ctx.globalCompositeOperation = "destination-out";
  const outer = isLeft ? b.x : b.x + b.w;
  const inner = isLeft ? b.x + b.w : b.x;
  if (f.droop > 0.01) triangle(ctx, b, outer, (f.droop * b.h) / 2);
  if (f.brow > 0.01) triangle(ctx, b, inner, (f.brow * b.h) / 2);
  if (f.smile > 0.01) {
    const lidH = Math.max(b.h, g.h * k);
    const lidW = b.w + 2;
    ctx.beginPath();
    ctx.roundRect(b.x - 1, b.y + b.h - (f.smile * b.h) / 2 + 1, lidW, lidH, Math.min(corner + (lidW / 2 - corner) * arch, lidH / 2));
    ctx.fill();
  }
  ctx.globalCompositeOperation = "source-over";
}

/** A lid over the eye's top, with the corner at `x` pulled down by `depth`. */
function triangle(ctx: Ctx, b: Box, x: number, depth: number) {
  ctx.beginPath();
  ctx.moveTo(b.x - 1, b.y - 1);
  ctx.lineTo(b.x + b.w + 1, b.y - 1);
  ctx.lineTo(x <= b.x + b.w / 2 ? x - 1 : x + 1, b.y + depth);
  ctx.fill();
}

/** The closed lid's rise: a flat middle with rounded ends, so it reads as an arch. */
function rise(x: number, width: number) {
  const r = Math.min(width / 2, 22);
  const edge = Math.min(x, width - x);
  if (edge >= r) return -8;
  const t = (r - Math.max(edge, 0)) / r;
  return -8 * Math.sqrt(1 - t * t);
}

function lid(ctx: Ctx, b: Box, px: number) {
  const span = b.w - 5 * px;
  ctx.beginPath();
  for (let i = 0; i <= 32; i++) {
    const x = (span * i) / 32;
    ctx.lineTo(b.x + (b.w - span) / 2 + x, b.y + b.h / 2 + rise(x / px, span / px) * px);
  }
  ctx.stroke();
}

function brow(ctx: Ctx, b: Box, px: number) {
  const span = b.w * 0.75;
  ctx.beginPath();
  for (let i = 0; i <= 32; i++) {
    const t = i / 32;
    ctx.lineTo(b.x + (b.w - span) / 2 + span * t, b.y - 8 * px - 10 * px * t + (rise((span * t) / px, span / px) * px) / 3);
  }
  ctx.stroke();
}

function drawMark(ctx: Ctx, m: Mark, [l, r]: Box[], px: number, width: number, height: number) {
  let x = 0;
  let y = 0;
  if (m.at === "aboveRight") [x, y] = [r.x + r.w * 0.75, r.y - 12 * px];
  else if (m.at === "aboveCentre") [x, y] = [(l.x + r.x + r.w) / 2, Math.min(l.y, r.y) - 16 * px];
  else if (m.at === "outerLeft" || m.at === "outerRight") {
    const right = m.at === "outerRight";
    const up = m.kind === "sparkle" ? 10 : 0;
    x = right ? r.x + r.w + (7 + up * 0.4) * px : l.x - (7 + up * 0.4) * px;
    y = (right ? r.y : l.y) + (6 - up) * px;
  } else {
    const b = m.at === "underRight" ? r : l;
    [x, y] = [b.x + b.w / 2, b.y + b.h + 4 * px];
  }
  const size = m.size * px * m.scale * (m.kind === "sparkle" ? 2 : 1);
  const h = size / 2;
  ctx.save();
  ctx.translate(clamp(x + m.dx * px, size, width - size), clamp(y + m.dy * px, size, height - size));
  ctx.rotate((m.angle * Math.PI) / 180);
  ctx.beginPath();
  if (m.kind === "z") {
    ctx.lineWidth = Math.max(size * 0.2, 1);
    ctx.moveTo(-h * 0.8, -h);
    ctx.lineTo(h * 0.8, -h);
    ctx.lineTo(-h * 0.8, h);
    ctx.lineTo(h * 0.8, h);
    ctx.stroke();
  } else if (m.kind === "question") {
    ctx.font = `800 ${size * 1.45}px ui-rounded, -apple-system, system-ui, sans-serif`;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText("?", 0, 0);
  } else if (m.kind === "sweat") {
    const rad = h * 0.62;
    ctx.moveTo(0, -h);
    ctx.bezierCurveTo(rad * 0.3, -h * 0.4, rad, 0, rad, h - rad);
    ctx.arc(0, h - rad, rad, 0, Math.PI);
    ctx.bezierCurveTo(-rad, 0, -rad * 0.3, -h * 0.4, 0, -h);
    ctx.fill();
  } else if (m.kind === "sparkle") {
    const c = h * 0.22;
    ctx.moveTo(0, -h);
    ctx.quadraticCurveTo(c, -c, h, 0);
    ctx.quadraticCurveTo(c, c, 0, h);
    ctx.quadraticCurveTo(-c, c, -h, 0);
    ctx.quadraticCurveTo(-c, -c, 0, -h);
    ctx.fill();
  } else {
    ctx.lineWidth = Math.max(3 * px * Math.min(m.scale, 1), 0.5);
    for (const i of [-1, 0, 1]) {
      const at = i * size * 0.55;
      ctx.moveTo(at - h * 0.35, h * 0.45);
      ctx.lineTo(at + h * 0.35, -h * 0.45);
    }
    ctx.stroke();
  }
  ctx.restore();
}
