// What the arm is trying to do: follow the pointer, or work through the steps of a pick or a place.
import { Euler, Matrix4, Quaternion, Ray, Vector3, type PerspectiveCamera } from "three";
import { damp } from "@/lib/hooks";
import { Arm, CUBE, GRASP, JAW_ON_CUBE, MAT, type Angles, type Joint } from "./kinematics";

const RAD = Math.PI / 180;
const HOVER = 0.078; // grasp height while following, clear of the cube
const LOW = MAT + CUBE / 2; // grasp height with the cube on the mat
const OPEN = 0.72;
const DOWN = -90 * RAD;
const ROLL = -90 * RAD; // jaws open toward the camera
const PAN = 104 * RAD;

const between = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v));
const ramp = (v: number, a: number, b: number) => between((v - a) / (b - a), 0, 1);

/** Where the gripper should be: turn of the base, reach from its axis, height, tilt, wrist roll, jaw. */
type Goal = { pan: number; reach: number; z: number; tilt: number; roll: number; jaw: number };
type Step = { goal: Partial<Goal>; hold?: number; done?: () => void };

/** The furthest the arm reaches at each height, from sampling the solver inside the joint limits. */
const reachAt = (z: number) => 0.345 - 0.1 * ramp(z, 0.24, 0.42);
/** Points down near the mat, levels off far out, looks up when raised. */
const tiltAt = (reach: number, z: number) => (-82 + 36 * ramp(reach, 0.2, 0.34) + 92 * ramp(z, HOVER, 0.36)) * RAD;

export function createDrive(joints: Joint[], cube: { position: Vector3; quaternion: Quaternion }, start: { x: number; y: number }) {
  const arm = new Arm(joints);
  const q: Angles = [0, -0.6, 0.6, 1, ROLL, OPEN];
  const want = new Vector3();
  const ray = new Ray();
  const hit = new Vector3();
  const grip = new Matrix4();
  const turn = new Quaternion();
  const e = new Euler();
  let yaw = 0.2;
  let held: Quaternion | null = null; // the cube's turn relative to the gripper
  let steps: Step[] = [];
  let waited = 0;
  let moving = true;

  const axis = arm.axis;
  const polar = (x: number, y: number) => ({ pan: Math.atan2(y - axis.y, x - axis.x), reach: Math.hypot(x - axis.x, y - axis.y) });
  const aim: Goal = { ...polar(start.x, start.y), z: 0.13, tilt: -62 * RAD, roll: ROLL, jaw: OPEN };
  const now: Goal = { ...aim };
  cube.position.set(start.x, start.y, LOW);
  cube.quaternion.setFromEuler(e.set(0, 0, yaw));

  /** The wrist roll nearest home that squares the jaws to the cube, with the gripper pointing straight down. */
  function square(pan: number) {
    const heading = (roll: number) => {
      const t: Angles = [...q];
      arm.solve(t, hit.set(axis.x + 0.2 * Math.cos(pan), axis.y + 0.2 * Math.sin(pan), 0.06), DOWN, 200);
      t[4] = roll;
      arm.place(t);
      return Math.atan2(arm.gripper.elements[1], arm.gripper.elements[0]);
    };
    const sign = Math.sin(heading(ROLL + 0.1) - heading(ROLL)) > 0 ? 1 : -1;
    const off = (yaw - heading(ROLL)) % (Math.PI / 2);
    const short = off > Math.PI / 4 ? off - Math.PI / 2 : off < -Math.PI / 4 ? off + Math.PI / 2 : off;
    return ROLL + sign * short;
  }

  function place() {
    want.set(axis.x + now.reach * Math.cos(now.pan), axis.y + now.reach * Math.sin(now.pan), now.z);
    arm.solve(q, want, now.tilt);
    q[4] = now.roll;
    q[5] = now.jaw;
    arm.place(q);
    if (held) {
      cube.position.copy(arm.tip);
      cube.quaternion.setFromRotationMatrix(grip.copy(arm.gripper)).multiply(held);
    }
  }

  /** Where a held cube would land: near enough for the gripper to point straight down, and in view. */
  const spot = () => {
    const front = 0.135 / Math.max(0.001, -Math.sin(aim.pan));
    const reach = between(aim.reach, 0.14, Math.min(0.27, front));
    return { x: axis.x + reach * Math.cos(aim.pan), y: axis.y + reach * Math.sin(aim.pan) };
  };

  function pick() {
    const at = polar(cube.position.x, cube.position.y);
    const roll = square(at.pan);
    steps = [
      { goal: { ...at, z: HOVER + 0.01, tilt: DOWN, roll, jaw: OPEN } },
      { goal: { z: LOW } },
      { goal: { jaw: JAW_ON_CUBE }, hold: 0.12, done: () => {
        held = turn.setFromRotationMatrix(grip.copy(arm.gripper)).invert().multiply(cube.quaternion).clone();
      } },
      { goal: { z: HOVER + 0.03 } },
    ];
  }
  function drop() {
    const at = polar(spot().x, spot().y);
    steps = [
      { goal: { ...at, z: HOVER, tilt: DOWN } },
      { goal: { z: LOW }, hold: 0.05, done: () => {
        held = null;
        // Flat on the mat again, keeping the turn it was put down with.
        const m = grip.makeRotationFromQuaternion(cube.quaternion).elements;
        const flat = [0, 4, 8].reduce((a, b) => (Math.abs(m[b + 2]) < Math.abs(m[a + 2]) ? b : a));
        yaw = Math.atan2(m[flat + 1], m[flat]);
        cube.position.z = LOW;
        cube.quaternion.setFromEuler(e.set(0, 0, yaw));
      } },
      { goal: { jaw: OPEN }, hold: 0.1 },
      { goal: { z: HOVER + 0.02 } },
    ];
  }

  place();
  return {
    get q() { return q; },
    get holding() { return held !== null; },
    get busy() { return steps.length > 0; },
    get moving() { return moving; },
    spot,
    /** Points the gripper at a place on screen (-1..1 both ways). Every target lies on the line of sight. */
    point(x: number, y: number, camera: PerspectiveCamera) {
      ray.origin.setFromMatrixPosition(camera.matrixWorld);
      ray.direction.set(x, y, 0.5).unproject(camera).sub(ray.origin).normalize();
      const o = ray.origin;
      const d = ray.direction;
      // First the upright sheet through the base that faces the camera; below hover height, the mat in front of it.
      const face = -((o.x - axis.x) * o.x + (o.y - axis.y) * o.y) / (d.x * o.x + d.y * o.y);
      ray.at(face, hit);
      if (hit.z < HOVER) ray.at((HOVER - o.z) / d.z, hit);
      const p = polar(hit.x, hit.y);
      aim.z = between(hit.z, HOVER, 0.4);
      aim.reach = between(p.reach, aim.z > 0.3 ? 0.1 : 0.145, reachAt(aim.z));
      aim.pan = between(p.pan, -PAN, PAN);
      moving = true;
    },
    /** Moves the target by hand, for arrow keys. */
    nudge(pan: number, reach: number) {
      aim.pan = between(aim.pan + pan, -PAN, PAN);
      aim.reach = between(aim.reach + reach, 0.145, reachAt(aim.z));
      aim.z = Math.min(aim.z, 0.13);
      moving = true;
    },
    act() {
      if (steps.length) return;
      if (held) drop();
      else pick();
      moving = true;
    },
    update(dt: number, instant: boolean) {
      if (!moving) return;
      for (let guard = 0; guard < (instant ? 12 : 1); guard++) {
        const step = steps[0];
        const goal: Goal = step ? Object.assign({ ...now }, step.goal) : { ...aim, tilt: tiltAt(aim.reach, aim.z), roll: ROLL, jaw: held ? JAW_ON_CUBE : OPEN };
        if (step) step.goal = goal; // what a step leaves out stays where it was when it began
        const speed = step ? 9 : 7;
        let far = 0;
        for (const k of ["pan", "reach", "z", "tilt", "roll", "jaw"] as const) {
          now[k] = instant ? goal[k] : damp(now[k], goal[k], speed, dt);
          far = Math.max(far, Math.abs(now[k] - goal[k]) * (k === "z" || k === "reach" ? 5 : 1));
        }
        place();
        if (!step) {
          moving = far > 0.0004;
          return;
        }
        if (far < 0.012) waited += instant ? 1 : dt;
        if (waited > (step.hold ?? 0)) {
          waited = 0;
          step.done?.();
          steps.shift();
        }
      }
    },
  };
}
export type Drive = ReturnType<typeof createDrive>;
