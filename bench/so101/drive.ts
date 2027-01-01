// What the arm is trying to do: follow the pointer over the bench, or take a card by its far edge and tip it up to you.
import { Ray, Vector3, type PerspectiveCamera } from "three";
import { clamp, damp } from "@/lib/hooks";
import { Arm, MAT, type Angles, type Joint } from "./kinematics";
import { CARD, type Spot } from "./view";

const RAD = Math.PI / 180;
const PAN = 106 * RAD;
const OPEN = 0.62;
const SHUT = -0.12;
const TIPS = 0.021; // the jaws run on this far past the grasp point
export const TILT = 38 * RAD; // how far a held card leans up

/** Turn of the base, reach from its axis, height, tilt, jaw. */
type Goal = { pan: number; reach: number; z: number; tilt: number; jaw: number };

const ramp = (v: number, a: number, b: number) => clamp((v - a) / (b - a));
const reachAt = (z: number) => 0.34 - 0.1 * ramp(z, 0.24, 0.42);

export function createDrive(joints: Joint[], rest: { x: number; y: number }) {
  const arm = new Arm(joints);
  const q: Angles = [0, -0.6, 0.6, 1, 0, OPEN];
  const want = new Vector3();
  const ray = new Ray();
  const hit = new Vector3();
  const axis = arm.axis;
  const polar = (x: number, y: number) => ({ pan: clamp(Math.atan2(y - axis.y, x - axis.x), -PAN, PAN), reach: Math.hypot(x - axis.x, y - axis.y) });
  const free: Goal = { ...polar(rest.x, rest.y), z: 0.14, tilt: -62 * RAD, jaw: OPEN };
  const now: Goal = { ...free };
  let card: Spot | null = null;
  let held = false;
  let moving = true;
  /** 0 flat on the bench, 1 tipped up, for each card by name */
  const lift: Record<string, number> = {};

  const to: Angles = [...q];
  /** Works the joints out, then lets them follow: a tenth of a second behind, so nothing ever snaps. Returns how far they still have to go. */
  function place(dt: number) {
    want.set(axis.x + now.reach * Math.cos(now.pan), axis.y + now.reach * Math.sin(now.pan), now.z);
    arm.aim(to, want, now.tilt);
    to[4] = clamp(now.pan, arm.limits[4][0], arm.limits[4][1]); // the jaws stay square to the cards whichever way the base turns
    to[5] = Math.max(now.jaw, arm.limits[5][0]);
    let left = 0;
    for (let i = 0; i < 6; i++) {
      q[i] = damp(q[i], to[i], 26, dt);
      left = Math.max(left, Math.abs(to[i] - q[i]));
    }
    return left;
  }
  place(1);

  return {
    q,
    lift,
    get moving() { return moving; },
    get held() { return held ? card!.slug : null; },
    /** Sends the arm to a card, or lets go of the one it has. */
    take(next: Spot | null) {
      if (next?.slug === card?.slug) return;
      card = next;
      held = false;
      moving = true;
      if (!next) Object.assign(free, { pan: now.pan, reach: Math.min(now.reach, 0.24), z: 0.15 });
    },
    /** Points the gripper at a place on screen (-1..1 both ways). Every target lies on the line of sight. */
    point(x: number, y: number, camera: PerspectiveCamera) {
      ray.origin.setFromMatrixPosition(camera.matrixWorld);
      ray.direction.set(x, y, 0.5).unproject(camera).sub(ray.origin).normalize();
      const o = ray.origin;
      const d = ray.direction;
      ray.at((0.1 - o.z) / d.z, hit);
      if (hit.x < axis.x) ray.at((axis.x - o.x) / d.x, hit); // behind the arm: the upright sheet through its base
      const p = polar(hit.x, hit.y);
      free.z = clamp(hit.z, 0.1, 0.36);
      free.reach = clamp(p.reach, 0.13, reachAt(free.z));
      free.pan = p.pan;
      moving = true;
    },
    update(dt: number) {
      if (!moving) return;
      let goal = free;
      free.tilt = (-80 + 30 * ramp(free.reach, 0.2, 0.34) + 90 * ramp(free.z, 0.1, 0.36)) * RAD;
      if (card) {
        const up = (lift[card.slug] ?? 0) * TILT;
        // the middle of the card's far edge, wherever its tilt has carried it
        const ex = card.x + CARD.h / 2 - CARD.h * Math.cos(up);
        const ez = MAT + CARD.h * Math.sin(up);
        const p = polar(ex, card.y);
        const off = Math.hypot(now.reach * Math.cos(now.pan) - p.reach * Math.cos(p.pan), now.reach * Math.sin(now.pan) - p.reach * Math.sin(p.pan));
        held ||= off < 0.012;
        goal = { ...p, z: ez + TIPS + Math.min(0.07, off * 0.9), tilt: -78 * RAD, jaw: held ? SHUT : OPEN };
      }
      let far = 0;
      for (const k of ["pan", "reach", "z", "tilt", "jaw"] as const) {
        now[k] = damp(now[k], goal[k], held ? 16 : 8.5, dt);
        far = Math.max(far, Math.abs(now[k] - goal[k]) * (k === "z" || k === "reach" ? 5 : 1));
      }
      if (card) lift[card.slug] ??= 0;
      for (const k in lift) {
        const to = held && card?.slug === k ? 1 : 0;
        lift[k] = damp(lift[k], to, to ? 9 : 12, dt);
        if (Math.abs(lift[k] - to) < 0.001) lift[k] = to;
        else far = 1;
      }
      far = Math.max(far, place(dt));
      moving = far > 0.0006;
    },
  };
}
export type Drive = ReturnType<typeof createDrive>;
