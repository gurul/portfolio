// Loads arm.bin (written by build.mjs) and builds the arm as nested groups, one per URDF joint.
import { BufferAttribute, BufferGeometry, Group, Mesh, MeshStandardMaterial } from "three";
import { originOf, type Angles, type Joint } from "./kinematics";

type Part = { mesh: string; servo: boolean; xyz: number[]; rpy: number[] };
type MeshInfo = { offset: number; vertices: number; indices: number; min: number[]; size: number };
type Header = { links: { name: string; parts: Part[] }[]; joints: Joint[]; meshes: Record<string, MeshInfo> };

const MOVING = ["shoulder_pan", "shoulder_lift", "elbow_flex", "wrist_flex", "wrist_roll", "gripper"];

/** Undoes the zigzag delta coding in build.mjs. */
function readDelta(bytes: Uint8Array, at: number, count: number) {
  const out = new Uint16Array(count);
  for (let i = 0, last = 0; i < count; i++) {
    const z = bytes[at + i] | (bytes[at + count + i] << 8);
    last += (z >>> 1) ^ -(z & 1);
    out[i] = last;
  }
  return out;
}

function readMesh(bytes: Uint8Array, base: number, m: MeshInfo) {
  const n = m.vertices;
  const stream = (k: number) => readDelta(bytes, base + m.offset + k * n * 2, n);
  const position = new Float32Array(n * 3);
  const normal = new Int8Array(n * 4);
  for (let k = 0; k < 3; k++) stream(k).forEach((v, i) => (position[i * 3 + k] = m.min[k] + (v / 65535) * m.size));
  const u = new Int16Array(stream(3).buffer);
  const v = new Int16Array(stream(4).buffer);
  for (let i = 0; i < n; i++) {
    let x = u[i] / 127;
    let y = v[i] / 127;
    const z = 1 - Math.abs(x) - Math.abs(y);
    if (z < 0) [x, y] = [(1 - Math.abs(y)) * (x < 0 ? -1 : 1), (1 - Math.abs(x)) * (y < 0 ? -1 : 1)];
    const s = 127 / Math.hypot(x, y, z);
    normal.set([Math.round(x * s), Math.round(y * s), Math.round(z * s)], i * 4);
  }
  const g = new BufferGeometry();
  g.setAttribute("position", new BufferAttribute(position, 3));
  g.setAttribute("normal", new BufferAttribute(normal, 4, true));
  // Baked shade: closed-in places go darker and a little warmer, as thin plastic does.
  const shade = stream(5);
  const color = new Uint8Array(n * 4);
  shade.forEach((s, i) => {
    const o = Math.min(1, s / 235);
    color.set([255 * o ** 0.85, 255 * o, 255 * o ** 1.12, 255], i * 4);
  });
  g.setAttribute("color", new BufferAttribute(color, 4, true));
  g.setIndex(new BufferAttribute(readDelta(bytes, base + m.offset + 6 * n * 2, m.indices), 1));
  return g;
}

export async function loadArm(url: string) {
  const res = await fetch(url);
  if (!res.ok || !res.body) throw new Error(`arm model: ${res.status}`);
  const bytes = new Uint8Array(await new Response(res.body.pipeThrough(new DecompressionStream("gzip"))).arrayBuffer());
  const length = new DataView(bytes.buffer).getUint32(0, true);
  const { links, joints, meshes } = JSON.parse(new TextDecoder().decode(bytes.subarray(4, 4 + length))) as Header;

  const printed = new MeshStandardMaterial({ color: "#f3e9d8", roughness: 0.58, vertexColors: true });
  const servo = new MeshStandardMaterial({ color: "#24272b", roughness: 0.36, envMapIntensity: 1.8 });
  const geometry = Object.fromEntries(Object.entries(meshes).map(([name, m]) => [name, readMesh(bytes, 4 + length, m)]));

  const groups: Record<string, Group> = {};
  for (const link of links) {
    const g = (groups[link.name] = new Group());
    for (const p of link.parts) {
      const mesh = new Mesh(geometry[p.mesh], p.servo ? servo : printed);
      mesh.applyMatrix4(originOf(p));
      mesh.castShadow = mesh.receiveShadow = true;
      g.add(mesh);
    }
  }
  const hinges: Group[] = [];
  for (const j of joints) {
    const frame = new Group();
    frame.applyMatrix4(originOf(j));
    groups[j.parent].add(frame);
    const hinge = new Group(); // every joint turns about its own z axis
    frame.add(hinge);
    hinge.add(groups[j.child]);
    if (MOVING.includes(j.name)) hinges[MOVING.indexOf(j.name)] = hinge;
  }
  return {
    root: groups.base_link,
    joints,
    pose: (q: Angles) => hinges.forEach((h, i) => (h.rotation.z = q[i])),
    dispose: () => {
      Object.values(geometry).forEach((g) => g.dispose());
      printed.dispose();
      servo.dispose();
    },
  };
}
