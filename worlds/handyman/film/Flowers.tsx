/** A vase of tulips that can be tied with a ribbon and given a note. */
const STEMS = [
  { x: 92, y: 250, bend: -70, fill: "#f0654a", back: "#c94328", s: 0.92 },
  { x: 508, y: 262, bend: 70, fill: "#f0654a", back: "#c94328", s: 0.92 },
  { x: 178, y: 150, bend: -50, fill: "#d9412a", back: "#ad2d19", s: 1 },
  { x: 424, y: 140, bend: 50, fill: "#d9412a", back: "#ad2d19", s: 1 },
  { x: 300, y: 84, bend: 0, fill: "#f0654a", back: "#c94328", s: 1.08 },
  { x: 244, y: 268, bend: -20, fill: "#ff8f73", back: "#e0664a", s: 0.96 },
  { x: 362, y: 276, bend: 20, fill: "#ff8f73", back: "#e0664a", s: 0.96 },
];

export default function Flowers({ sway, ribbon, note, text }: { sway: number; ribbon: number; note: number; text: string }) {
  return (
    <svg viewBox="0 0 600 800" width="100%" height="100%" style={{ display: "block", overflow: "visible" }}>
      {STEMS.map((t, i) => {
        const dx = Math.sin(sway + i * 0.9) * 7;
        const x = t.x + dx;
        return (
          <g key={i}>
            <path d={`M300 560C${300 + t.bend * 0.3} 440 ${x - t.bend * 0.2} ${t.y + 190} ${x} ${t.y + 40}`} fill="none" stroke="#2c7a4b" strokeWidth="11" strokeLinecap="round" />
            <g transform={`translate(${x} ${t.y}) rotate(${t.bend * 0.28 + dx * 0.5}) scale(${t.s})`}>
              <path d="M0-60C30-34 32 20 0 50-32 20-30-34 0-60Z" fill={t.back} />
              <path d="M-46-34C-52 26-30 58 0 58S52 26 46-34C30-28 20-14 0 6-20-14-30-28-46-34Z" fill={t.fill} />
            </g>
          </g>
        );
      })}
      <path d="M262 560C150 500 110 420 84 356 190 384 262 450 290 548Z" fill="#3b9a61" />
      <path d="M338 560C450 500 496 430 520 372 414 394 338 450 310 548Z" fill="#2c7a4b" />
      <path d="M196 520H404C396 566 452 610 452 684 452 760 396 790 300 790S148 760 148 684C148 610 204 566 196 520Z" fill="#fff" />
      <path d="M404 520C396 566 452 610 452 684 452 760 396 790 300 790 384 760 392 690 372 628 360 592 352 556 356 520Z" fill="#e9ebf5" />
      {ribbon > 0 && (
        <g>
          <path d="M205 560H395" stroke="#4353ff" strokeWidth="24" strokeDasharray="190" strokeDashoffset={190 * (1 - Math.min(1, ribbon * 2))} />
          <g transform={`translate(300 560) scale(${Math.max(0, ribbon * 2 - 1)})`} fill="#4353ff">
            <path d="M0 0C-30-54-96-58-98-14S-34 26 0 0Z" />
            <path d="M0 0C30-54 96-58 98-14S34 26 0 0Z" />
            <path d="M-6 6L-52 96-28 88-14 108 8 10ZM6 6L52 96 28 88 14 108-8 10Z" fill="#2f3de0" />
            <circle r="17" fill="#2f3de0" />
          </g>
        </g>
      )}
      {note > 0 && (
        <g transform={`translate(428 560) rotate(${8 + Math.sin(sway) * 2}) scale(${note})`}>
          <path d="M-110-6L0 24" stroke="#2f3de0" strokeWidth="4" />
          <rect x="-14" y="0" width="230" height="124" rx="12" fill="#16161a" fillOpacity="0.1" transform="translate(5 9)" />
          <rect x="-14" y="0" width="230" height="124" rx="12" fill="#fff" />
          <circle cx="8" cy="22" r="7" fill="#ffd23f" />
          {text.split("\n").map((l, i) => (
            <text key={i} x="101" y={60 + i * 34} textAnchor="middle" fontSize="28" fontWeight="500" letterSpacing="-0.5" fill="#16161a">
              {l}
            </text>
          ))}
        </g>
      )}
    </svg>
  );
}
