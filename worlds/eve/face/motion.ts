// The face between frames: critically damped springs, blinks and glances. Ported from Eve Link's FaceMotion
// (ios/EveLink/App/StackChanFace.swift). One addition: `look`, so eve can watch the visitor's pointer.
import { clamp } from "@/lib/hooks";
import { pose, shape, type Label, type Mark, type Mood } from "./expressions";

/** One eye at rest and the gap between the pair, in points, with the corner radius. */
export type Geometry = { w: number; h: number; gap: number; corner: number };
export const PHONE_EYES: Geometry = { w: 74, h: 92, gap: 46, corner: 24 };
export const ROBOT_EYES: Geometry = { w: 96, h: 96, gap: 36, corner: 22 };

export type Frame = {
  x: number; y: number; wide: number; left: number; right: number; corner: number;
  smile: number; droop: number; brow: number; flat: number; wink: number; closed: number; marks: Mark[];
};

export type Input = {
  mood: Mood;
  level: number;
  expression: { id: number; label: Label } | null;
  /** where to look, in points from the centre, or null to glance about */
  look: { x: number; y: number } | null;
  still: boolean;
};

class Spring {
  velocity = 0;
  constructor(public value = 0) {}
  to(target: number, dt: number, omega: number, snap: boolean) {
    if (snap) {
      this.value = target;
      this.velocity = 0;
      return;
    }
    const x = this.value - target;
    const decay = Math.exp(-omega * dt);
    const k = this.velocity + omega * x;
    this.value = target + (x + k * dt) * decay;
    this.velocity = (this.velocity - omega * k * dt) * decay;
  }
}

export class FaceMotion {
  private s = {
    x: new Spring(), y: new Spring(), open: new Spring(1), wide: new Spring(1),
    left: new Spring(1), right: new Spring(1), shapeWide: new Spring(1), corner: new Spring(1),
    smile: new Spring(), droop: new Spring(), brow: new Spring(), flat: new Spring(),
    liftLeft: new Spring(), liftRight: new Spring(), wink: new Spring(),
    poseLeft: new Spring(), poseRight: new Spring(), gazeX: new Spring(), gazeY: new Spring(),
    jx: new Spring(), jy: new Spring(), shut: new Spring(), closed: new Spring(), marks: new Spring(),
  };
  private target = { x: 0, y: 0 };
  private nextGlance = -1;
  private nextBlink = -1;
  private blinkUntil = -1;
  private shownId = -1;
  private shownAt = 0;
  private winked = -1;
  private winkAt = -10;
  private marks: Mark[] = [];

  /** `random` can be seeded, so a film draws the same face every time. */
  constructor(private geometry: Geometry, private random: () => number = Math.random) {}

  step(now: number, dt: number, { mood, level, expression, look, still }: Input): Frame {
    const s = this.s;
    const pick = (a: number, b: number) => a + (b - a) * this.random();
    const px = this.geometry.h / 96;
    const form = shape(expression?.label ?? null);
    if (this.nextBlink < 0) {
      this.nextBlink = now + pick(1.2, 3);
      this.nextGlance = now + pick(1.4, 3.8);
    }
    if (expression && expression.id !== this.shownId) {
      this.shownId = expression.id;
      this.shownAt = now;
    }
    if (expression?.label === "wink" && expression.id !== this.winked) {
      this.winked = expression.id;
      this.winkAt = now;
    }
    const since = now - this.winkAt;
    const winking = expression?.label === "wink" && (still || (since > 0.1 && since < 0.72));
    const act = expression ? pose(expression.label, now - this.shownAt, still) : null;

    if (still) this.target = { x: 0, y: 0 };
    else if (look && mood === "idle") this.target = look;
    else if (now >= this.nextGlance) {
      if (mood === "thinking") {
        this.target = { x: 18 + 14 * this.random(), y: -14 - 8 * this.random() };
        this.nextGlance = now + pick(0.3, 0.7);
      } else {
        if (mood === "idle") this.target = this.random() < 0.35 ? { x: 0, y: 0 } : { x: pick(-20, 20), y: pick(-10, 6) };
        this.nextGlance = now + pick(1.4, 3.8);
      }
    }
    if (mood === "listening" || mood === "speaking") this.target = { x: this.target.x * 0.2, y: 0 };
    const gaze = act?.gaze ?? null;
    const aim = gaze && !look ? { x: 0, y: 0 } : this.target;

    let open = 1;
    let wide = 1;
    let bounce = 0;
    if (mood === "listening") {
      open = 1.12 + 0.06 * level;
      wide = 1.04;
    } else if (mood === "thinking") open = 0.78;
    else if (mood === "speaking") {
      open = 0.9 + 0.22 * level;
      bounce = still ? 0 : -6 * level;
    }
    if (expression) open = mood === "speaking" ? 1 + 0.1 * level : 1;

    if (expression && this.nextBlink > now + form.blink + 1) this.nextBlink = now + pick(form.blink, form.blink + 1);
    const shutFor = expression ? form.blinkShut : 0.11;
    if (!still && !(expression?.label === "wink" && since < 0.72)) {
      if (now >= this.nextBlink) {
        if (act?.blinks ?? true) this.blinkUntil = now + shutFor;
        this.nextBlink = now + (expression ? pick(form.blink, form.blink + 1) : pick(2.6, 6));
      }
      if (now < this.blinkUntil) open = 0.04;
    }

    s.x.to(aim.x, dt, mood === "thinking" ? 26 : 14, still);
    s.y.to(aim.y + bounce, dt, 18, still);
    s.open.to(open, dt, now < this.blinkUntil ? 6.6 / shutFor : 16, still);
    s.wide.to(wide, dt, 12, still);
    const ease = (spring: Spring, to: number, omega: number) => spring.to(to, dt, omega, still);
    ease(s.left, form.left, form.easeIn);
    ease(s.right, form.right, form.easeIn);
    ease(s.shapeWide, form.wide, form.easeIn);
    ease(s.corner, form.corner, form.easeIn);
    ease(s.smile, form.smile, form.easeIn);
    ease(s.droop, form.droop, form.easeIn);
    ease(s.brow, form.brow, form.easeIn);
    ease(s.flat, form.flat, form.easeIn);
    ease(s.poseLeft, act ? act.left / 96 - form.left : 0, 40);
    ease(s.poseRight, act ? act.right / 96 - form.right : 0, 40);
    ease(s.gazeX, (gaze?.x ?? 0) * px, 22);
    ease(s.gazeY, (gaze?.y ?? 0) * px, 22);
    ease(s.jx, (act?.jx ?? 0) * px, 70);
    ease(s.jy, (act?.jy ?? 0) * px, 70);
    if (act?.marks.length) this.marks = act.marks;
    ease(s.marks, act?.marks.length ? 1 : 0, 16);
    if (s.marks.value < 0.01 && !act?.marks.length) this.marks = [];
    // The eye on the side it looks toward grows a little, so the pair seems to turn. The robot does this when curious.
    const turns = (form.curious || !!look) && !winking;
    ease(s.liftLeft, turns ? 0.085 * clamp(-s.x.value / 24) : 0, 14);
    ease(s.liftRight, turns ? 0.085 * clamp(s.x.value / 24) : 0, 14);
    ease(s.wink, winking ? 1 : 0, winking ? 36 : 20);
    ease(s.shut, clamp(Math.max(act?.shut ?? 0, act?.closed ?? 0)), 40);
    ease(s.closed, clamp(act?.closed ?? 0), 40);

    const opened = Math.max(s.open.value, 0.04);
    const shut = 1 - clamp(s.shut.value);
    return {
      x: s.x.value + s.gazeX.value + s.jx.value,
      y: s.y.value + s.gazeY.value + s.jy.value,
      wide: s.wide.value * s.shapeWide.value,
      left: Math.max(opened * (s.left.value + s.poseLeft.value + s.liftLeft.value) * shut, 0.04),
      right: Math.max(opened * (s.right.value + s.poseRight.value + s.liftRight.value) * shut * (1 - clamp(s.wink.value)), 0.04),
      corner: s.corner.value,
      smile: clamp(s.smile.value, 0, 1.5),
      droop: clamp(s.droop.value), brow: clamp(s.brow.value), flat: clamp(s.flat.value),
      wink: clamp(s.wink.value), closed: clamp(s.closed.value),
      marks: this.marks.map((m) => ({ ...m, scale: m.scale * clamp(s.marks.value) })),
    };
  }
}
