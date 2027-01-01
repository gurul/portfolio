import { AbsoluteFill, Easing, spring } from "remotion";
import { ease, go, mix } from "@/lib/film";
import { T } from "./act";

type Box = { f: number; w: number; h: number };
const pop = (f: number, at: number, damping = 13) => (f < at ? 0 : spring({ frame: f - at, fps: 30, config: { damping, stiffness: 180, mass: 0.7 } }));
const INK = "#0b0b0f";

/** eve using the Mac: its cursor picks a day, then stops at the button until someone says yes. */
export function Skydive({ f, w, h, narrow }: Box & { narrow: boolean }) {
  const end = T.booked + 20;
  if (f < T.page || f > end + 14) return null;
  const inn = pop(f, T.page, 16), gone = go(f, end, end + 12, Easing.in(Easing.cubic));
  const W = narrow ? w * 0.88 : w * 0.66, H = h * (narrow ? 0.54 : 0.66), days = 7, cell = (W * 0.84) / days, left = W * 0.08, top = H * 0.38;
  const day = { x: left + cell * 5.5, y: top + cell * 0.42 }, button = { x: W / 2, y: H * (narrow ? 0.7 : 0.8) };
  const start = { x: W * 0.1, y: H * 1.05 }, a = go(f, T.page + 8, T.pick, ease), b = go(f, T.pick + 4, T.hover, ease);
  const at = { x: mix(mix(start.x, day.x, a), button.x + W * 0.1, b), y: mix(mix(start.y, day.y, a), button.y + 10, b) };
  const press = (t: number) => 1 - 0.18 * Math.max(0, 1 - Math.abs(f - t) / 4);
  const picked = pop(f, T.pick), booked = pop(f, T.booked, 11), fall = (f - T.page) / 90;
  return (
    <>
      <div style={{ position: "absolute", left: 0, right: 0, top: h * 0.15, height: 0, display: "flex", alignItems: "center", paddingLeft: w * (narrow ? 0.46 : 0.47), fontSize: narrow ? 92 : 112, lineHeight: 1, whiteSpace: "nowrap", opacity: go(f, T.hover + 12, T.hover + 18) * (1 - go(f, T.booked + 14, T.booked + 20)) }}>{f < T.booked ? "book it?" : "booked!"}</div>
      <div style={{ position: "absolute", left: (w - W) / 2, top: h * 0.29, width: W, height: H, borderRadius: 40, overflow: "hidden", background: "#fff", color: INK, boxShadow: "0 40px 90px rgb(0 20 60 / .3)", transform: `translateY(${(1 - inn) * h + gone * h}px)` }}>
        <svg viewBox="0 0 1000 250" preserveAspectRatio="xMidYMid slice" style={{ position: "absolute", left: 0, top: 0, width: "100%", height: H * 0.34, background: "#bfe4ff" }}>
          <g fill="#fff"><ellipse cx={180 - fall * 60} cy="190" rx="120" ry="34" /><ellipse cx={860 - fall * 40} cy="70" rx="100" ry="28" /></g>
          <g transform={`translate(${470 + Math.sin(f / 9) * 14} ${30 + fall * 34}) rotate(${Math.sin(f / 9) * 7}) scale(0.82)`} strokeLinecap="round">
            <path d="M-78 62C-78 6-40-20 0-20S78 6 78 62C58 46 38 46 26 62 12 46-12 46-26 62-38 46-58 46-78 62Z" fill="#ff4a3d" /><path d="M-26 62C-12 46 12 46 26 62 26 10 14-20 0-20S-26 10-26 62Z" fill="#ffd23c" />
            <path d="M-76 62 0 128 76 62M-26 62 0 128 26 62" stroke={INK} strokeWidth="2.5" fill="none" /><circle cy="124" r="10" fill={INK} /><path d="M0 138v24M0 140l-20-16M0 140l20-16M0 162l-12 24M0 162l12 24" stroke={INK} strokeWidth="9" fill="none" />
          </g>
        </svg>
        {Array.from({ length: days }, (_, i) => (
          <div key={i} style={{ position: "absolute", left: left + cell * i + cell * 0.08, top, width: cell * 0.84, height: cell * 0.84, display: "grid", placeItems: "center", borderRadius: cell * 0.26, fontSize: cell * 0.4, letterSpacing: "-0.04em", background: i === 5 && picked ? "#ff4a3d" : "#eef1f5", color: i === 5 && picked ? "#fff" : INK, transform: `scale(${i === 5 ? 1 + 0.14 * picked : 1})` }}>{i + 9}</div>
        ))}
        <div style={{ position: "absolute", left: button.x - W * 0.24, top: button.y - 52, width: W * 0.48, height: 104, display: "grid", placeItems: "center", borderRadius: 60, background: booked ? "#12a150" : INK, color: "#fff", fontSize: 54, transform: `scale(${press(T.booked) * (1 + 0.08 * booked)})` }}>{booked ? "✓" : "book"}</div>
        <svg viewBox="0 0 24 24" width="92" height="92" style={{ position: "absolute", left: at.x, top: at.y, transform: `scale(${press(T.pick) * press(T.booked)})`, transformOrigin: "20% 10%" }}><path d="M5 2v17l4.6-4.3 3 6.8 3.2-1.4-3-6.6H19Z" fill={INK} stroke="#fff" strokeWidth="1.5" strokeLinejoin="round" /></svg>
      </div>
    </>
  );
}

/** Somewhere you have been, found again. */
export function Map({ f, w, h }: Box) {
  const end = T.build + 16;
  if (f < T.map || f > end) return null;
  const show = go(f, T.map, T.map + 16), walk = go(f, T.map + 6, T.pin, ease), pin = pop(f, T.pin, 10);
  const x = w * 0.84, y = h * 0.3;
  return (
    <AbsoluteFill style={{ opacity: show * (1 - go(f, end - 10, end)) }}>
      <svg viewBox={`0 0 ${w} ${h}`} width={w} height={h} fill="none">
        <g stroke="#14b6a0" strokeWidth="30" strokeLinecap="round">
          {[0.08, 0.3, 0.56, 0.84].map((v) => <path key={v} d={`M${w * v} -40V${h + 40}`} />)}
          {[0.1, 0.3, 0.62, 0.92].map((v) => <path key={v} d={`M-40 ${h * v}H${w + 40}`} />)}
          <path d={`M-40 ${h * 0.84}L${w * 0.72} -40`} strokeWidth="46" />
        </g>
        <path d={`M${w * 0.08} ${h + 20}V${h * 0.62}H${w * 0.84}V${y}`} stroke="#fff" strokeWidth="16" strokeLinecap="round" strokeLinejoin="round" pathLength="1" strokeDasharray="1" strokeDashoffset={1 - walk} />
        <g transform={`translate(${x} ${y - (1 - pin) * 260}) scale(${pin})`}><path d="M0 0C-16-34-58-62-58-108a58 58 0 0 1 116 0C58-62 16-34 0 0Z" fill="#ffd23c" /><circle cy="-108" r="22" fill={INK} /></g>
      </svg>
    </AbsoluteFill>
  );
}

/** The coding sessions on the Mac, finishing one after another. */
export function Build({ f, w, h, narrow }: Box & { narrow: boolean }) {
  const end = T.film + 12;
  if (f < T.rows || f > end) return null;
  const W = narrow ? w * 0.8 : w * 0.42, row = h * (narrow ? 0.095 : 0.12), left = narrow ? w * 0.1 : w * 0.52, top = h * (narrow ? 0.32 : 0.14);
  return (
    <AbsoluteFill style={{ opacity: 1 - go(f, end - 10, end) }}>
      {[0.82, 0.58, 0.94, 0.7].map((long, i) => {
        const inn = pop(f, T.rows + i * 3), done = pop(f, T.rows + 14 + i * 8, 10), load = go(f, T.rows + i * 3, T.rows + 14 + i * 8, ease);
        return (
          <div key={i} style={{ position: "absolute", left, top: top + i * row * 1.06, width: W, height: row, display: "flex", alignItems: "center", gap: 34, transform: `translateX(${(1 - inn) * 200}px)`, opacity: Math.min(1, inn) }}>
            <svg viewBox="-50 -50 100 100" width={row * 0.64} height={row * 0.64} style={{ flex: "none", transform: `rotate(${done ? 0 : f * 14}deg) scale(${1 + 0.14 * Math.sin(Math.min(1, done) * Math.PI)})` }}>
              {done ? <><circle r="46" fill="#2fd16b" /><path d="M-20 2-6 17 21-15" stroke="#fff" strokeWidth="11" fill="none" strokeLinecap="round" strokeLinejoin="round" /></> : <circle r="40" stroke="#fff" strokeWidth="11" strokeDasharray="160 92" strokeLinecap="round" fill="none" />}
            </svg>
            <div style={{ flex: 1, height: row * 0.28, borderRadius: row, background: "#2b2f38" }}><div style={{ width: `${long * load * 100}%`, height: "100%", borderRadius: row, background: done ? "#2fd16b" : "#fff" }} /></div>
          </div>
        );
      })}
    </AbsoluteFill>
  );
}

/** The things on the home network, each waking as eve reaches it: TV, lamp, speaker, camera. */
export function Home({ f, w, h, narrow }: Box & { narrow: boolean }) {
  const end = T.pika + 12;
  if (f < T.home || f > end) return null;
  const c = { x: w / 2, y: h * 0.48 }, size = narrow ? 1.05 : 1.25, dx = narrow ? 0.25 : 0.34, line = { stroke: "#fff", strokeWidth: 9, strokeLinecap: "round" as const, strokeLinejoin: "round" as const };
  const things = [[-1, -1], [1, -1], [-1, 1], [1, 1]].map(([x, y], i) => ({ x: c.x + x * w * dx, y: c.y + y * h * 0.29, at: T.on + i * 10 }));
  return (
    <AbsoluteFill style={{ opacity: 1 - go(f, end - 10, end) }}>
      <svg viewBox={`0 0 ${w} ${h}`} width={w} height={h} fill="none">
        {things.map(({ x, y, at }, i) => {
          const reach = go(f, at - 10, at, ease), on = pop(f, at, 10), lit = f >= at, glow = lit ? "#ffd23c" : "none";
          const from = { x: mix(c.x, x, 0.44), y: mix(c.y, y, 0.5) }, to = { x: mix(c.x, x, 0.72), y: mix(c.y, y, 0.72) };
          return (
            <g key={i}>
              {[0, 1, 2, 3, 4].map((d) => { const t = d / 4; return <circle key={d} cx={mix(from.x, to.x, t)} cy={mix(from.y, to.y, t)} r={reach > t * 0.9 ? 10 + 5 * Math.max(0, Math.sin(f * 0.5 - d)) : 0} fill="#fff" />; })}
              <g transform={`translate(${x} ${y}) scale(${size * pop(f, T.home + i * 3) * (1 + 0.16 * Math.sin(Math.min(1, on) * Math.PI))})`} {...line}>
                {i === 0 && <><rect x="-104" y="-66" width="208" height="122" rx="16" fill={lit ? "#ff3d6e" : "none"} /><path d="M-44 84H44M0 56V84" />{lit && <path d="M-16-32V22L30-5Z" fill="#fff" />}</>}
                {i === 1 && <><path d="M-34-80H34L66 4H-66Z" fill={glow} /><path d="M0 4V82M-38 82H38" /></>}
                {i === 2 && <><rect x="-56" y="-84" width="112" height="168" rx="26" fill={lit ? "#12a150" : "none"} /><circle cy="30" r={30 + (lit ? 5 * Math.abs(Math.sin(f * 0.42)) : 0)} /><circle cy="-42" r="11" /></>}
                {i === 3 && <><circle cy="-18" r="62" fill={lit ? "#37a7ff" : "none"} /><circle cy="-18" r="25" fill={lit ? INK : "none"} /><path d="M0 44V82M-44 82H44" /></>}
              </g>
            </g>
          );
        })}
      </svg>
    </AbsoluteFill>
  );
}

/** Pika, the robot car, driven from a phone. */
export function Pika({ f, w, h }: Box) {
  if (f < T.drive - 6 || f > T.drive + 74) return null;
  const t = go(f, T.drive - 2, T.drive + 68, Easing.bezier(0.3, 0.1, 0.7, 0.9)), x = mix(-340, w + 340, t), hop = Math.abs(Math.sin(f * 0.55)) * 9, roll = (x / 92) * 57.3;
  return (
    <svg viewBox={`0 0 ${w} ${h}`} width={w} height={h} style={{ position: "absolute", inset: 0 }}>
      <path d={`M0 ${h * 0.93}H${w}`} stroke="#d94f06" strokeWidth="14" />
      <g transform={`translate(${x} ${h * 0.93 - 99})`}>
        <g transform={`translate(0 ${-hop}) rotate(${Math.sin(f * 0.55) * 1.6})`}>
          <path d="M-150-190-196-330-104-236ZM-30-236 62-330 16-190Z" fill="#ffd23c" stroke={INK} strokeWidth="10" strokeLinejoin="round" /><path d="M-196-330l34 46-20 2ZM62-330l-34 46 20 2Z" fill={INK} />
          <rect x="-172" y="-248" width="210" height="172" rx="52" fill="#ffd23c" stroke={INK} strokeWidth="10" /><g fill={INK}><circle cx="-108" cy="-174" r="15" /><circle cx="-18" cy="-174" r="15" /></g>
          <g fill="#f0392b"><circle cx="-140" cy="-130" r="19" /><circle cx="10" cy="-130" r="19" /></g><path d="M-86-136q12 15 23 0 12 15 23 0" stroke={INK} strokeWidth="8" fill="none" strokeLinecap="round" />
          <rect x="-220" y="-78" width="450" height="66" rx="24" fill={INK} /><rect x="170" y="-150" width="66" height="84" rx="16" fill={INK} /><circle cx="214" cy="-112" r="19" fill="#9fd8ff" />
        </g>
        {[-136, 146].map((c) => <g key={c} transform={`translate(${c} 0) rotate(${roll})`}><circle r="92" fill={INK} /><circle r="54" fill="#ffd23c" /><path d="M0-50V50M-43-25 43 25M-43 25 43-25" stroke={INK} strokeWidth="12" /><circle r="14" fill={INK} /></g>)}
      </g>
    </svg>
  );
}
