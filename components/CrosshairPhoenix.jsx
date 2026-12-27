/**
 * The phoenix that leads each crosshair line in from its edge of the screen:
 * wings raised and open, a long plume behind. Drawn facing up around 0,0;
 * style.css turns it to face its direction of travel and flies it.
 *
 * It is only about 25px across on screen, so it is cut like an icon: solid
 * wings with a few broad feather tips, and a head and neck heavier than life.
 * Finer feathers blur into a comb at that size.
 */

/** A curved, tapered feather. The centreline runs root -> bend -> tip; `near`
 *  and `far` are its half-widths towards the root and towards the tip. */
function feather(root, bend, tip, near, far) {
  const normal = (a, b) => {
    const length = Math.hypot(b[0] - a[0], b[1] - a[1]);
    return [-(b[1] - a[1]) / length, (b[0] - a[0]) / length];
  };
  const towardsBend = (p) => [
    p[0] + (2 / 3) * (bend[0] - p[0]),
    p[1] + (2 / 3) * (bend[1] - p[1]),
  ];
  const at = (p, n, w) =>
    `${(p[0] + n[0] * w).toFixed(1)} ${(p[1] + n[1] * w).toFixed(1)}`;
  const [c1, c2] = [towardsBend(root), towardsBend(tip)];
  const [n1, n2] = [normal(root, bend), normal(bend, tip)];
  return (
    `M${root}C${at(c1, n1, near)} ${at(c2, n2, far)} ${tip}` +
    `C${at(c2, n2, -far)} ${at(c1, n1, -near)} ${root}Z`
  );
}

// Each shape is its own path: overlapping outlines in one path that run in
// opposite directions would cancel out and leave holes.

// The right wing; the left one is its mirror image.
const WING = [
  "M2 -22C14 -20 26 -26 37 -36C47 -28 46 -8 36 4C24 12 12 8 3 13Z",
  feather([16, -18], [47, -28], [62, -66], 9.5, 8),
  feather([16, -13], [60, -19], [87, -42], 10, 8.5),
  feather([14, -6], [58, -1], [89, -9], 10, 8.5),
  feather([8, 0], [42, 15], [70, 24], 9.5, 8),
  feather([4, 4], [20, 18], [38, 42], 7, 6),
];

const TAIL = [
  feather([-3, 8], [-6, 50], [-30, 80], 6.5, 6.5),
  feather([3, 8], [6, 50], [30, 80], 6.5, 6.5),
  feather([0, 8], [-3, 64], [-10, 108], 5, 5),
  feather([0, 8], [3, 64], [10, 108], 5, 5),
  feather([0, 8], [0, 70], [0, 130], 6, 6),
];

const BODY =
  "M0 -68C2 -61 7 -58 7 -51C7 -45 5.4 -42 6 -35C7 -27 10 -22 10 -12C10 2 6 12 0 26C-6 12 -10 2 -10 -12C-10 -22 -7 -27 -6 -35C-5.4 -42 -7 -45 -7 -51C-7 -58 -2 -61 0 -68Z";

const shapes = (paths) => paths.map((d) => <path key={d} d={d} />);

export default function CrosshairPhoenix({ orientation }) {
  return (
    <div className={`crosshair__phoenix crosshair__phoenix--${orientation}`}>
      <svg className="crosshair__phoenix-bird" viewBox="-90 -90 180 180" fill="#fff">
        <g className="crosshair__phoenix-tail">{shapes(TAIL)}</g>
        {[1, -1].map((side) => (
          <g key={side} transform={`scale(${side} 1)`}>
            <g className="crosshair__phoenix-wing">{shapes(WING)}</g>
          </g>
        ))}
        <path d={BODY} />
      </svg>
    </div>
  );
}
