// The SO-101's forward and inverse kinematics. Forward is ported from kinematics.py in github.com/gurul/so101;
// inverse is worked out exactly, since the arm is two links and a wrist in one upright plane.
// Base frame: x forward, z up, metres. Angles are radians with the URDF's zero.
import { Euler, Matrix4, Vector3 } from "three";

export type Joint = { name: string; parent: string; child: string; xyz: number[]; rpy: number[]; min?: number; max?: number };

const CHAIN = ["shoulder_pan", "shoulder_lift", "elbow_flex", "wrist_flex", "wrist_roll"];
/** pan, lift, elbow, wrist flex, wrist roll, jaw */
export type Angles = [number, number, number, number, number, number];

/** Height of the mat: the underside of the base plate. */
export const MAT = -0.0024;
/** Side of the cube on the mat. */
export const CUBE = 0.028;
/** Middle of a gripped cube in the gripper link's frame: its face rests on the fixed jaw's pad. */
export const GRASP = new Vector3(-0.0079 + CUBE / 2, -0.0002, -0.096);
/** Jaw angle that just touches a cube that size, measured from the jaw mesh. */
export const JAW_ON_CUBE = (CUBE - 0.0158) / 0.079;

const UP = new Vector3(0, 0, 1);

export const originOf = (j: { xyz: number[]; rpy: number[] }) =>
  new Matrix4().makeRotationFromEuler(new Euler(j.rpy[0], j.rpy[1], j.rpy[2], "ZYX")).setPosition(j.xyz[0], j.xyz[1], j.xyz[2]);

export class Arm {
  readonly limits: [number, number][];
  /** grasp point and pointing direction for the last angles given to `place` */
  readonly tip = new Vector3();
  readonly dir = new Vector3();
  readonly gripper = new Matrix4();
  /** the base's turning axis is vertical through this point */
  readonly axis: Vector3;
  private origins: Matrix4[];
  private at = CHAIN.map(() => new Vector3());
  private about = CHAIN.map(() => new Vector3());
  private turn = new Matrix4();
  private v = new Vector3();
  private side = new Vector3();

  constructor(joints: Joint[]) {
    const byName = (n: string) => joints.find((j) => j.name === n)!;
    const moving = [...CHAIN, "gripper"].map(byName);
    this.origins = moving.slice(0, 5).map(originOf);
    this.limits = moving.map((j) => [j.min!, j.max!]);
    this.axis = new Vector3(...(moving[0].xyz as [number, number, number])).setZ(0);
  }

  place(q: Angles) {
    const t = this.gripper.identity();
    this.origins.forEach((o, i) => {
      t.multiply(o);
      this.at[i].setFromMatrixPosition(t);
      this.about[i].setFromMatrixColumn(t, 2);
      t.multiply(this.turn.makeRotationZ(q[i]));
    });
    this.tip.copy(GRASP).applyMatrix4(t);
    this.dir.setFromMatrixColumn(t, 2).negate();
  }

  /** The arm folded out at zero, as a flat drawing: radius from the base's axis, and height. */
  private flat?: { lift: number[]; a: number[]; b: number[]; c: number[]; tilt: number; turn: number[]; head: number; side: number };
  private measure() {
    this.place([0, 0, 0, 0, 0, 0]);
    const tip = new Vector3(0, 0, GRASP.z).applyMatrix4(this.gripper); // on the gripper's own axis, so rolling it changes nothing
    const out = new Vector3().crossVectors(UP, this.about[1]).setZ(0).normalize();
    if (out.dot(this.v.copy(tip).sub(this.axis)) < 0) out.negate();
    this.side.copy(out).cross(UP);
    const on = (p: Vector3) => [this.v.copy(p).sub(this.axis).dot(out), p.z];
    const [lift, elbow, wrist, end] = [this.at[1], this.at[2], this.at[3], tip].map(on);
    const link = (p: number[], n: number[]) => [Math.hypot(n[0] - p[0], n[1] - p[1]), Math.atan2(n[1] - p[1], n[0] - p[0])];
    return (this.flat = {
      lift, a: link(lift, elbow), b: link(elbow, wrist), c: link(wrist, end),
      tilt: Math.atan2(this.dir.z, this.dir.dot(out)),
      turn: [Math.sign(this.about[0].z), ...[1, 2, 3].map((i) => Math.sign(this.about[i].dot(this.side)))],
      head: Math.atan2(out.y, out.x),
      side: this.v.copy(tip).sub(this.axis).dot(this.side),
    });
  }

  /** Sets q[0..3] to put the grip at `want`, pointing as near to `tilt` as the joints allow. Plain triangles: the same answer every time. */
  aim(q: Angles, want: Vector3, tilt: number) {
    const g = this.flat ?? this.measure();
    const x = want.x - this.axis.x;
    const y = want.y - this.axis.y;
    const far = Math.max(Math.hypot(x, y), Math.abs(g.side) + 1e-6);
    const r = Math.sqrt(far * far - g.side * g.side);
    const into = (v: number, i: number) => Math.min(this.limits[i][1], Math.max(this.limits[i][0], v));
    q[0] = into(wrap(Math.atan2(y, x) + Math.asin(g.side / far) - g.head) * g.turn[0], 0);
    const [la, a0] = g.a;
    const [lb, b0] = g.b;
    const [lc, c0] = g.c;
    const fold = (up: number) => {
      const bend = up - g.tilt; // the three joints' turns, added up
      const wx = r - lc * Math.cos(c0 + bend) - g.lift[0];
      const wz = want.z - lc * Math.sin(c0 + bend) - g.lift[1];
      const d = Math.min(la + lb - 1e-5, Math.max(Math.abs(la - lb) + 1e-5, Math.hypot(wx, wz)));
      const a = Math.atan2(wz, wx) + Math.acos((la * la + d * d - lb * lb) / (2 * la * d)); // elbow up
      const k = d / Math.max(1e-9, Math.hypot(wx, wz));
      const b = Math.atan2(wz * k - la * Math.sin(a), wx * k - la * Math.cos(a));
      const t1 = wrap(a - a0);
      const t2 = wrap(b - b0 - t1);
      const to = [t1 * g.turn[1], t2 * g.turn[2], wrap(bend - t1 - t2) * g.turn[3]];
      const got = to.map((v, i) => into(v, i + 1));
      const miss = Math.abs(Math.hypot(wx, wz) - d) + got.reduce((s, v, i) => s + Math.abs(v - to[i]), 0);
      return { got, miss };
    };
    // If a joint would pass its stop, tilt the gripper as little as possible until none does.
    let best = fold(tilt);
    for (let off = 0.02; best.miss > 1e-6 && off < 1.6; off += 0.02)
      for (const t of [tilt + off, tilt - off]) {
        const f = fold(t);
        if (f.miss < best.miss) best = f;
        if (best.miss <= 1e-6) break;
      }
    [q[1], q[2], q[3]] = best.got;
  }
}

const wrap = (a: number) => Math.atan2(Math.sin(a), Math.cos(a));
