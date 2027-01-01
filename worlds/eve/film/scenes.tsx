import { AbsoluteFill, Easing, spring } from "remotion";
import { ease, go, mix } from "@/lib/film";
import { T } from "./act";

type Box = { f: number; w: number; h: number };
const pop = (f: number, at: number, damping = 13) => (f < at ? 0 : spring({ frame: f - at, fps: 30, config: { damping, stiffness: 180, mass: 0.7 } }));
const INK = "#0b0b0f";

const EACH = 15; // thirtieths in each app

/** eve using the Mac itself, as fast as you can say it: calendar, mail, slides, files, one cursor through all four. */
export function Mac({ f, w, h, narrow }: Box & { narrow: boolean }) {
  const end = T.tidy + 20;
  if (f < T.desk || f > end + 14) return null;
  const gone = go(f, end, end + 12, Easing.in(Easing.cubic));
  const W = w * (narrow ? 0.9 : 0.72), H = h * (narrow ? 0.56 : 0.66), gap = 26, cw = (W - gap) / 2, ch = (H - gap) / 2;
  const home = (i: number) => ({ x: (i % 2) * (cw + gap), y: Math.floor(i / 2) * (ch + gap) });
  const from = (i: number) => T.drag + i * EACH;
  // where the cursor goes in each app, in shares of its window, and when
  const way: [x: number, y: number, at: number][][] = [
    [[0.2, 0.84, 3], [0.66, 0.5, 10]], [[0.3, 0.45, 3], [0.82, 0.82, 11]], [[0.2, 0.8, 3], [0.8, 0.36, 11]], [[0.24, 0.6, 3], [0.74, 0.6, 11]],
  ];
  const stops = [{ at: T.drag - 10, x: W * 0.5, y: H * 1.1 }, ...way.flatMap((app, i) => app.map(([x, y, at]) => ({ at: from(i) + at, x: home(i).x + x * cw, y: home(i).y + y * ch }))), { at: T.tidy + 12, x: W * 0.5, y: H * 0.5 }];
  const where = (g: number) => {
    const n = Math.max(0, stops.findLastIndex((s) => g >= s.at)), a = stops[n], b = stops[Math.min(n + 1, stops.length - 1)];
    const t = a === b ? 1 : go(g, a.at, b.at, Easing.inOut(Easing.cubic));
    return { x: mix(a.x, b.x, t), y: mix(a.y, b.y, t) };
  };
  const bar = (x: number, y: number, long: number, tall: number, fill: string, key?: string | number) => <rect key={key} x={x} y={y} width={Math.max(0, long)} height={tall} rx={tall / 2} fill={fill} />;
  const app = (i: number) => {
    const g = f - from(i), act = go(g, 3, 11, ease), done = pop(f, from(i) + 11, 11);
    if (i === 0) return ( // a meeting dragged to its day
      <>
        {Array.from({ length: 15 }, (_, k) => <rect key={k} x={18 + (k % 5) * 74} y={52 + Math.floor(k / 5) * 62} width="66" height="54" rx="9" fill="#eef1f5" />)}
        <rect x="18" y="176" width="66" height="26" rx="8" fill="#ffab1a" /><rect x="314" y="52" width="66" height="54" rx="8" fill="#12a150" />
        <rect x={mix(36, 240, act)} y={mix(190, 114, act)} width="66" height={mix(32, 54, done)} rx="9" fill="#ff4a3d" />
      </>
    );
    if (i === 1) return ( // a mail written and sent
      <>
        {bar(24, 58, 90, 12, "#c9d6e2")}{[0, 1, 2].map((k) => bar(24, 92 + k * 28, [330, 290, 210][k] * go(g, 2 + k * 2.4, 5.4 + k * 2.4), 12, INK, k))}
        <rect x="270" y="180" width="110" height="48" rx="24" fill={done ? "#12a150" : "#2c5bff"} />
        <path d="M0 0 34-13 20 17 14 5Z" fill="#fff" transform={`translate(${308 + 90 * done} ${204 - 70 * done}) rotate(${-14 * done})`} opacity={1 - Math.max(0, done - 0.7) * 3.3} />
        {done > 0.6 && <path d="M312 204l9 9 18-19" stroke="#fff" strokeWidth="6" fill="none" strokeLinecap="round" strokeLinejoin="round" />}
      </>
    );
    if (i === 2) return ( // a slide drawing its own chart
      <>
        {bar(24, 56, 170 * go(g, 1, 6), 18, INK)}
        {[0.34, 0.52, 0.44, 0.72, 1].map((v, k) => { const up = 142 * v * pop(f, from(i) + 3 + k * 1.8, 12); return <rect key={k} x={24 + k * 73} y={236 - up} width="58" height={up} rx="9" fill={k === 4 ? "#6a35ff" : "#cbbcff"} />; })}
      </>
    );
    return ( // files put away
      <>
        <g transform={`translate(${mix(232, 125, pop(f, T.tidy + 2, 14))} 70) scale(1.25)`}><path d="M4 18a10 10 0 0 1 10-10h28l10 12h54a10 10 0 0 1 10 10v50a10 10 0 0 1-10 10H14A10 10 0 0 1 4 80Z" fill="#1d7fd6" /><path d="M4 36a8 8 0 0 1 8-8h96a8 8 0 0 1 8 8v44a10 10 0 0 1-10 10H14A10 10 0 0 1 4 80Z" fill="#37a7ff" />{done > 0.3 && <path d="M44 57 55 68 78 44" stroke="#fff" strokeWidth="8" fill="none" strokeLinecap="round" strokeLinejoin="round" pathLength="1" strokeDasharray="1" strokeDashoffset={1 - Math.min(1, done)} />}</g>
        {["#ff4a3d", "#12a150", "#ffab1a"].map((c, k) => { const t = go(g, 3 + k, 10 + k, ease); return t < 1 && (
          <g key={c} transform={`translate(${mix(34 + k * 42, 290, t)} ${mix(84 + k * 26, 120, t)}) scale(${mix(0.86, 0.3, t * t)})`}><path d="M8 0h46l26 26v66a8 8 0 0 1-8 8H8a8 8 0 0 1-8-8V8a8 8 0 0 1 8-8Z" fill="#fff" stroke="#c9d6e2" strokeWidth="3" /><rect x="14" y="40" width="50" height="9" rx="4" fill={c} /><rect x="14" y="58" width="40" height="9" rx="4" fill="#c9d6e2" /></g>
        ); })}
      </>
    );
  };
  const at = where(f), press = stops.some((s) => Math.abs(f - s.at) < 1.6);
  return (
    <>
      <div style={{ position: "absolute", left: 0, right: 0, top: h * 0.15, height: 0, display: "flex", alignItems: "center", paddingLeft: w * (narrow ? 0.47 : 0.48), fontSize: narrow ? 92 : 112, lineHeight: 1, whiteSpace: "nowrap", opacity: go(f, T.tidy + 4, T.tidy + 9) * (1 - go(f, T.tidy + 17, T.tidy + 24)) }}>all set.</div>
      <div style={{ position: "absolute", left: (w - W) / 2, top: h * 0.29, width: W, height: H, transform: `translateY(${gone * h}px)` }}>
        {[0, 1, 2, 3].map((i) => {
          const inn = pop(f, from(i) - 5, 15);
          if (!inn) return null;
          return (
            <svg key={i} viewBox="0 0 400 260" preserveAspectRatio="xMidYMid meet" style={{ position: "absolute", left: home(i).x, top: home(i).y, width: cw, height: ch, borderRadius: 30, background: "#fff", boxShadow: "0 24px 60px rgb(0 20 60 / .26)", transform: `translateY(${(1 - inn) * 90}px) scale(${mix(0.72, 1, inn)})`, opacity: Math.min(1, inn * 2) }}>
              {["#ff5f57", "#febc2e", "#28c840"].map((c, k) => <circle key={c} cx={22 + k * 18} cy="22" r="6" fill={c} />)}
              {app(i)}
            </svg>
          );
        })}
        {/* the cursor, and the streak it leaves at this speed */}
        {[3, 2.25, 1.5, 0.75, 0].map((lag, i) => {
          const p = lag ? where(f - lag) : at;
          return <svg key={lag} viewBox="0 0 24 24" width="92" height="92" style={{ position: "absolute", left: p.x, top: p.y, opacity: lag ? 0.09 + i * 0.06 : 1, transform: `scale(${!lag && press ? 0.84 : 1})`, transformOrigin: "20% 10%" }}><path d="M5 2v17l4.6-4.3 3 6.8 3.2-1.4-3-6.6H19Z" fill={INK} stroke="#fff" strokeWidth="1.5" strokeLinejoin="round" /></svg>;
        })}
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
