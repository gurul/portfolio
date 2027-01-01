// The SO-101's forward and inverse kinematics, ported from kinematics.py in github.com/gurul/so101.
// Same idea (damped least squares on reach, height and tilt); the base turn is solved along with them.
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
const TILT_WEIGHT = 0.05; // one radian of tilt counts as 5 cm, so position wins when both cannot be met
const LAMBDA = 2e-5;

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
  private out = new Vector3();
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

  /** How far the gripper points above level; past 90 degrees it points back over the base. */
  tilt() {
    this.out.copy(this.tip).sub(this.axis).setZ(0).normalize();
    return Math.atan2(this.dir.z, this.dir.dot(this.out));
  }

  /** Moves q[0..3] toward `want` and `tilt`, inside the joint limits. Returns the miss in metres. */
  solve(q: Angles, want: Vector3, tilt: number, steps = 24) {
    for (let n = 0; n < steps; n++) {
      this.place(q);
      const e = this.v.copy(want).sub(this.tip);
      const miss = e.length();
      const off = tilt - this.tilt();
      if (miss < 2e-4 && Math.abs(off) < 2e-3) return miss;
      const err = [e.x, e.y, e.z, off * TILT_WEIGHT];
      this.side.copy(this.out).cross(UP);
      const J = [0, 1, 2, 3].map((i) => {
        const d = new Vector3().copy(this.tip).sub(this.at[i]);
        d.crossVectors(this.about[i], d);
        return [d.x, d.y, d.z, this.about[i].dot(this.side) * TILT_WEIGHT];
      });
      const A = err.map((_, r) => err.map((_, c) => J.reduce((s, j) => s + j[r] * j[c], r === c ? LAMBDA : 0)));
      const y = gauss(A, err);
      const dq = J.map((j) => j.reduce((s, v, k) => s + v * y[k], 0));
      const scale = Math.min(1, 0.2 / Math.max(1e-9, ...dq.map(Math.abs)));
      for (let i = 0; i < 4; i++) q[i] = Math.min(this.limits[i][1], Math.max(this.limits[i][0], q[i] + dq[i] * scale));
    }
    this.place(q);
    return this.v.copy(want).sub(this.tip).length();
  }
}

/** Solves A x = b for a small symmetric positive definite A. */
function gauss(A: number[][], b: number[]) {
  const n = b.length;
  const m = A.map((row, i) => [...row, b[i]]);
  for (let c = 0; c < n; c++)
    for (let r = c + 1; r < n; r++) {
      const f = m[r][c] / m[c][c];
      for (let k = c; k <= n; k++) m[r][k] -= f * m[c][k];
    }
  const x = new Array<number>(n).fill(0);
  for (let r = n - 1; r >= 0; r--) x[r] = (m[r][n] - m[r].reduce((s, v, k) => (k > r && k < n ? s + v * x[k] : s), 0)) / m[r][r];
  return x;
}
