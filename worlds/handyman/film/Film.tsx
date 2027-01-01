import type { CSSProperties } from "react";
import { AbsoluteFill, Easing, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import Flowers from "./Flowers";
import Hand, { TIP } from "./Hand";

// Someone asks a flower shop's website how to send a gift, and handyman shows them.
// The page is 1000 tall and as wide as its frame (never under 1600). A camera moves over it.
export const LENGTH = 450;
const H = 1000;
const INK = "#16161a";
const BLUE = "#4353ff";
const QUESTION = "how do I send this as a gift?";
const NOTE = "happy birthday mom";

const ease = Easing.bezier(0.65, 0, 0.2, 1);
const out = Easing.bezier(0.16, 1, 0.3, 1);
const go = (f: number, a: number, b: number, e = out) => interpolate(f, [a, b], [0, 1], { easing: e, extrapolateLeft: "clamp", extrapolateRight: "clamp" });
/** Follows a list of [frame, ...values], easing from each one to the next over `take` frames. */
function track(f: number, keys: number[][], take: number) {
  let at = keys[0].slice(1);
  for (const [start, ...to] of keys.slice(1)) {
    const t = go(f, start, start + take, ease);
    at = at.map((v, i) => v + (to[i] - v) * t);
  }
  return at;
}

const T = { ask: 22, sent: 88, gift: 118, on: 186, write: 218, type: 250, send: 306, press: 364, off: 398 };

type Box = { x: number; y: number; w: number; h: number };

export default function Film() {
  const f = useCurrentFrame();
  const { fps, width, height } = useVideoConfig();
  const pop = (at: number, damping = 13) => (f < at ? 0 : spring({ frame: f - at, fps, config: { damping, stiffness: 170, mass: 0.8 } }));

  const narrow = width < height * 1.2;
  const W = narrow ? 1600 : Math.max(1600, (width / height) * H);
  const left = W * 0.4875; // right edge of the picture
  const col = { x: left + 76, w: W - left - 76 - 56 };
  const GIFT = { ...col, y: 330, h: 104 };
  const WRITE = { ...col, y: 458, h: 150 };
  const SEND = { ...col, y: 632, h: 104 };
  const mid = col.x + col.w / 2;
  const WIDE = [[0, W / 2, 500, 1], [T.ask - 10, mid, 740, 1.4], [T.gift, mid, 440, 1.32], [T.on + 2, W / 2, 500, 1], [T.write + 6, mid - 50, 520, 1.28], [T.press + 2, W / 2, 500, 1]];
  const NARROW = [[0, 434, 500, 1], [T.ask - 10, 1200, 760, 1.15], [T.gift, 1200, 430, 1.15], [T.on + 2, 430, 560, 1.15], [T.write + 10, 1200, 540, 1.15], [T.press + 4, 434, 500, 1]];
  const [cx, cy, zoom] = track(f, narrow ? NARROW : WIDE, 30);
  const k = (height / H) * zoom;
  const keep = (c: number, page: number, view: number) => (page * k <= view ? page / 2 : Math.min(page - view / k / 2, Math.max(view / k / 2, c)));
  const x = keep(cx, W, width);
  const y = keep(cy, H, height);

  const on = pop(T.on);
  const open = go(f, T.on + 4, T.on + 24);
  const note = NOTE.slice(0, Math.round(go(f, T.type, T.type + 40, Easing.linear) * NOTE.length));
  const done = f >= T.press;
  const leave = go(f, T.off, T.off + 26, Easing.in(Easing.cubic));
  const fade = Math.min(go(f, 0, 12), 1 - go(f, T.off + 30, LENGTH - 4));

  // the hand: out of its button, a wave, then to each thing in turn
  const spot = (b: Box, dx = 0.16) => [b.x + b.w * dx, b.y + b.h * 0.78];
  const [hx, hy] = track(f, [[0, W - 118, 872], [T.sent, W - 200, 690], [T.gift, ...spot(GIFT)], [T.write, ...spot(WRITE, 0.12)], [T.send, ...spot(SEND)], [T.press + 8, mid, 800]], 24);
  const point = go(f, T.gift + 4, T.gift + 22, ease) - go(f, T.press + 6, T.press + 20, ease);
  const shown = pop(T.sent, 14) * (1 - go(f, T.off + 8, T.off + 22));
  const wave = (go(f, T.sent + 6, T.sent + 12) - go(f, T.gift, T.gift + 10) + go(f, T.press + 18, T.press + 24)) * Math.sin(f * 0.55) * 14;
  const nudge = point * Math.sin(f * 0.22) * 7;
  const size = 150;

  const ring = (b: Box, from: number, to: number) => {
    const p = pop(from, 15) * (1 - go(f, to, to + 8));
    return p > 0 && <div style={{ position: "absolute", left: b.x - 8, top: b.y - 8, width: b.w + 16, height: b.h + 16, borderRadius: 28, opacity: Math.min(1, p), scale: String(1.06 - 0.06 * p), boxShadow: `0 0 0 5px ${BLUE}, 0 0 0 ${14 + Math.sin(f * 0.2) * 3}px rgb(67 83 255 / 0.22)` }} />;
  };
  const say = (b: Box, from: number, to: number, n: number, words: string) => {
    const p = pop(from, 15) * (1 - go(f, to, to + 7));
    return (
      p > 0 && (
        <div style={{ position: "absolute", left: b.x + b.w * 0.26, top: b.y + b.h + 28, display: "flex", alignItems: "center", gap: 18, padding: "20px 30px 20px 22px", borderRadius: 22, background: "#fff", color: INK, fontSize: 32, fontWeight: 500, letterSpacing: "-0.02em", whiteSpace: "nowrap", transformOrigin: "0 0", scale: String(0.7 + 0.3 * p), opacity: Math.min(1, p * 1.4), boxShadow: "0 0 0 1px rgb(22 22 26 / 0.08), 0 18px 44px rgb(22 22 26 / 0.28)" }}>
          <span style={{ display: "grid", placeItems: "center", width: 42, height: 42, borderRadius: 21, background: BLUE, color: "#fff", fontSize: 24 }}>{n}</span>
          {words}
        </div>
      )
    );
  };

  // the visitor's own cursor does the clicking
  const [mx, my] = track(f, [[0, W - 220, 560], [T.on - 30, W - 128, 392], [T.type - 24, mid + 110, 560], [T.press - 30, mid + 110, 694], [T.press + 12, W - 180, 860]], 24);
  const cursor = go(f, T.on - 34, T.on - 24) - go(f, T.off - 6, T.off + 4);
  const click = (at: number) => go(f, at - 5, at) - go(f, at, at + 7);
  const down = Math.max(0, click(T.on), click(T.type - 2), click(T.press));

  const ask = go(f, T.ask - 8, T.ask + 6) - go(f, T.sent - 8, T.sent + 2);
  const typed = QUESTION.slice(0, Math.round(go(f, T.ask + 4, T.sent - 14, Easing.linear) * QUESTION.length));
  const caret = <i style={{ display: "inline-block", width: 3, height: "1em", marginLeft: 3, verticalAlign: "-0.14em", background: BLUE, opacity: Math.floor(f / 8) % 2 ? 0 : 1 }} />;
  const row: CSSProperties = { position: "absolute", boxSizing: "border-box", borderRadius: 22, display: "flex", alignItems: "center", padding: "0 30px", fontSize: 34, fontWeight: 500, letterSpacing: "-0.025em" };
  const sendY = GIFT.y + 128 + (SEND.y - GIFT.y - 128) * open;
  const arrive = pop(2, 15);

  return (
    <AbsoluteFill style={{ background: "#fff", color: INK, overflow: "hidden", fontFamily: "inherit" }}>
      <div style={{ position: "absolute", width: W, height: H, transformOrigin: "0 0", transform: `translate(${width / 2 - x * k}px, ${height / 2 - y * k}px) scale(${k})` }}>
        {/* the shop */}
        <div style={{ position: "absolute", inset: "0 44px auto", height: 96, display: "flex", alignItems: "center", gap: 44, fontSize: 27, letterSpacing: "-0.02em" }}>
          <b style={{ fontSize: 42, fontWeight: 600, letterSpacing: "-0.06em", marginRight: "auto" }}>posy</b>
          <span>flowers</span>
          <span>plants</span>
          <span>bag</span>
        </div>
        <div style={{ position: "absolute", left: 44, top: 104, width: left - 44, height: 852, borderRadius: 32, background: "#ffd23f", overflow: "hidden" }}>
          <div style={{ position: "absolute", left: "50%", bottom: 34, width: 540, height: 720, translate: `-50% ${(1 - arrive) * 900 - leave * 1000}px`, rotate: `${leave * 9}deg`, scale: `${1 + click(T.on + 14) * 0.03}` }}>
            <Flowers sway={(f / LENGTH) * Math.PI * 8} ribbon={go(f, T.on + 8, T.on + 32, Easing.linear)} note={pop(T.type + 2)} text={note.replace("day ", "day\n")} />
          </div>
        </div>
        <div style={{ position: "absolute", inset: 0, opacity: fade }}>
          <div style={{ position: "absolute", left: col.x, top: 128, fontSize: 92, fontWeight: 500, letterSpacing: "-0.055em", lineHeight: 1, whiteSpace: "nowrap" }}>a dozen tulips</div>
          <div style={{ position: "absolute", left: col.x + 3, top: 240, fontSize: 34, color: "#6c6c74", letterSpacing: "-0.02em" }}>$38, cut this morning</div>
          <div style={{ ...row, left: GIFT.x, top: GIFT.y, width: GIFT.w, height: GIFT.h, background: "#f2f2f4", justifyContent: "space-between" }}>
            make it a gift
            <span style={{ position: "relative", width: 92, height: 54, borderRadius: 27, background: on > 0.5 ? BLUE : "#c9c9d0" }}>
              <i style={{ position: "absolute", top: 6, left: 6 + 38 * on, width: 42, height: 42, borderRadius: 21, background: "#fff" }} />
            </span>
          </div>
          <div style={{ ...row, left: WRITE.x, top: WRITE.y, width: WRITE.w, height: WRITE.h, background: "#f2f2f4", alignItems: "flex-start", paddingTop: 28, opacity: open, translate: `0 ${(1 - open) * -24}px` }}>
            <span>
              {note || <span style={{ color: "#85858e" }}>write a note</span>}
              {f > T.type - 4 && f < T.send && caret}
            </span>
          </div>
          <div style={{ ...row, left: SEND.x, top: sendY, width: SEND.w, height: SEND.h, background: done ? "#1f8a52" : INK, color: "#fff", justifyContent: "center", scale: String(1 - click(T.press) * 0.035) }}>{done ? "on its way" : open > 0.5 ? "send the gift" : "add to bag"}</div>
        </div>

        {/* handyman */}
        {ring(GIFT, T.gift + 20, T.on + 4)}
        {ring(WRITE, T.write + 20, T.send - 4)}
        {ring(SEND, T.send + 20, T.press + 2)}
        <div style={{ position: "absolute", right: 48, bottom: 64, height: 104, width: 104 + 560 * ask, borderRadius: 52, background: "#fff", boxShadow: `0 14px 50px rgb(22 22 26 / ${0.2 * ask}), 0 0 0 ${ask > 0.02 ? 3 : 0}px ${BLUE}`, overflow: "hidden", whiteSpace: "nowrap", fontSize: 33, fontWeight: 500, letterSpacing: "-0.02em", lineHeight: "104px" }}>
          <span style={{ position: "absolute", left: 38, opacity: ask }}>
            {typed}
            {caret}
          </span>
          <span style={{ position: "absolute", right: 0, top: 0, width: 104, height: 104, borderRadius: 52, background: INK, display: "grid", placeItems: "center" }}>
            <span style={{ filter: "brightness(0) invert(1)", opacity: 1 - shown * 0.75 }}>
              <Hand width={52} point={0} />
            </span>
          </span>
        </div>
        {shown > 0.01 && (
          <div style={{ position: "absolute", left: hx - size * TIP.x - nudge, top: hy - size * TIP.y + nudge, rotate: `${wave}deg`, scale: String(shown), transformOrigin: "50% 60%", filter: "drop-shadow(0 10px 18px rgb(67 83 255 / 0.28))" }}>
            <Hand width={size} point={point} />
          </div>
        )}
        {say(GIFT, T.gift + 24, T.on + 2, 1, "turn this on")}
        {say(WRITE, T.write + 24, T.send - 6, 2, "write something nice")}
        {say(SEND, T.send + 24, T.press, 3, "and send it")}
        {cursor > 0 && (
          <svg viewBox="0 0 24 24" width="58" height="58" style={{ position: "absolute", left: mx, top: my, opacity: cursor, scale: String(1 - down * 0.18), transformOrigin: "20% 10%", filter: "drop-shadow(0 4px 6px rgb(0 0 0 / 0.25))" }}>
            <path d="M5 2.5v17l4.4-4.1 2.9 6.5 3-1.3-2.9-6.4h6.1z" fill={INK} stroke="#fff" strokeWidth="1.5" strokeLinejoin="round" />
          </svg>
        )}
      </div>
    </AbsoluteFill>
  );
}
