// The real handyman hand: the same five strokes, tints and two poses the widget draws
// (packages/core/src/hand.ts), with the change between poses filled in.
type Line = [number, number, number, number];
const OPEN: Line[] = [[-62.6, 302.7, -238.9, 152.5], [-58.3, 53.6, -169.8, -149.3], [19.1, 15.3, -49.2, -206], [101, 39, 76.1, -191.2], [173, 106.1, 209.5, -122.6]];
const POINT: Line[] = [[-102.5, 214.2, -152.1, -3.4], [-132.2, -3.3, -242, -197.7]];
const TIPS = [[-57.6, 23], [4.5, 40.4], [62.5, 69.6]];
const TINT = ["#6572ff", "#4353ff", "#838dff", "#a1a9ff", "#bbc1ff"];
const mix = (a: number, b: number, t: number) => a + (b - a) * t;

/** Where the index fingertip sits inside the drawing, as a share of its width. */
export const TIP = { x: 0.906, y: 0.111 };

/** point: 0 is an open hand, 1 is pointing up and to the right. */
export default function Hand({ width, point }: { width: number; point: number }) {
  return (
    <svg viewBox="-297 -264 595 625" width={width} height={(width * 625) / 595} style={{ display: "block", overflow: "visible" }}>
      <g transform="scale(-1 1)" strokeWidth="114">
        {OPEN.map((o, i) => {
          const tip = TIPS[i - 2];
          const to: Line = POINT[i] ?? [tip[0], tip[1], tip[0], tip[1]];
          const [x1, y1, x2, y2] = o.map((v, k) => mix(v, to[k], point));
          return (
            <g key={TINT[i]}>
              <line x1={x1} y1={y1} x2={x2} y2={y2} stroke={TINT[i]} />
              {tip && <circle cx={(x1 + x2) / 2} cy={(y1 + y2) / 2} r={72 * Math.max(0, point * 1.6 - 0.6)} fill={TINT[i]} />}
            </g>
          );
        })}
      </g>
    </svg>
  );
}
