import type { CSSProperties } from "react";
import { AbsoluteFill, Easing, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { ease, go, mix } from "@/lib/film";
import Strip, { photo, QR, SESSIONS, shot, STRIP } from "./Strip";

// One visit to the booth: a question, four photos, the printed strip, then the story playing back.
// Every photo and question is from a strip shown on booth.storeybox.co.
export const LENGTH = 500;
const SNAP = [58, 90, 110, 128]; // the four flashes
const T = { print: 152, deal: 170, say: 188, scan: 272, open: 314, wall: 352, name: 428 };
const ASK = SESSIONS[0].asks[0].split(" ");
const SAY = [["the", "story"], ["lives", "where"], ["you", "keep", "it."]];
const BONE = "#e9e3d7";

/** x and y of the strip's middle, scale, and turn. */
type Place = [x: number, y: number, k: number, turn: number];
const blend = (a: Place, b: Place, t: number) => a.map((v, i) => mix(v, b[i], t)) as Place;
const put = ([x, y, k, turn]: Place, more = ""): CSSProperties => ({
  position: "absolute", left: 0, top: 0, width: STRIP.w, height: STRIP.h, marginLeft: -STRIP.w / 2, marginTop: -STRIP.h / 2,
  transform: `translate(${x}px, ${y}px) rotate(${turn}deg) scale(${k}) ${more}`,
});
/** Where the strip must sit for a point on it to land in the middle of the frame. */
const centre = (px: number, py: number, k: number, w: number, h: number, turn = 0): Place => {
  const a = (turn * Math.PI) / 180;
  const dx = (px - STRIP.w / 2) * k;
  const dy = (py - STRIP.h / 2) * k;
  return [w / 2 - (dx * Math.cos(a) - dy * Math.sin(a)), h / 2 - (dx * Math.sin(a) + dy * Math.cos(a)), k, turn];
};

export default function Film() {
  const f = useCurrentFrame() / 2;
  const { width: w, height: h } = useVideoConfig();
  const narrow = w < h * 1.2;
  const drop = (at: number) => (f < at ? 0 : spring({ frame: f - at, fps: 30, config: { damping: 15, stiffness: 120, mass: 0.9 } }));

  // the camera: on each photo in turn, back to see the whole strip, then into its code
  const n = Math.max(0, SNAP.filter((at) => f >= at).length - 1);
  const close = narrow ? w / STRIP.w : Math.max(w / shot(0).w, h / shot(0).h);
  const held = f - SNAP[n];
  const on = shot(n);
  const full = centre(on.x + on.w / 2, on.y + on.h / 2 + (narrow ? 60 : 0), close * (1.07 - 0.05 * go(held, 0, 34)), w, h);
  const drift = (f - T.print) * 0.28;
  const k = narrow ? 0.56 : 0.64;
  const rest: Place = narrow ? [w * 0.34, h * 1.1 - drift, k, -5] : [w * 0.57, h * 0.6 - drift, k, -6];
  const far = blend(full, rest, go(f, T.print, T.print + 32, ease));
  const into = centre(QR.x + QR.size / 2, QR.y + QR.size / 2, narrow ? 4.4 : 4.2, w, h);
  const scan = go(f, T.scan, T.scan + 34, Easing.bezier(0.7, 0, 0.1, 1));
  const first = blend(far, into, scan);
  const others: Place[] = narrow ? [[w * 0.68, h * 1.18 - drift * 0.8, k, 4], [w * 1.0, h * 1.14 - drift * 1.2, k, 11]] : [[w * 0.755, h * 0.56 - drift * 0.8, k, 3], [w * 0.94, h * 0.64 - drift * 1.2, k, 10]];

  const flash = Math.max(0, ...SNAP.map((at) => (f < at ? 0 : 1 - go(f, at, at + 13, Easing.out(Easing.quad)))));
  const box = narrow ? 560 : 520;
  const grip = go(f, T.scan + 22, T.scan + 34) * (1 - go(f, T.open, T.open + 5));
  const open = go(f, T.open, T.open + 24, Easing.bezier(0.75, 0, 0.1, 1));
  const name = go(f, T.name, T.name + 16, ease);
  const gone = go(f, LENGTH - 22, LENGTH - 6, ease);
  const big = narrow ? 138 : Math.min(200, w * 0.106);

  return (
    <AbsoluteFill style={{ background: f < T.print ? "#0b0b0b" : BONE, overflow: "hidden", letterSpacing: "-0.055em", fontWeight: 500 }}>
      {f < SNAP[0] && (
        <div style={{ position: "absolute", left: narrow ? 56 : 84, right: 30, top: 0, bottom: 0, display: "flex", flexWrap: "wrap", alignContent: "center", columnGap: big * 0.24, color: "#fff", fontSize: big, lineHeight: 1 }}>
          {ASK.map((word, i) => <Word key={i} t={go(f, 5 + i * 4.2, 21 + i * 4.2)}>{word}</Word>)}
        </div>
      )}

      {f >= SNAP[0] && f < T.open + 26 && (
        <>
          {f >= T.deal && others.map((to, i) => {
            const t = drop(T.deal + i * 7);
            const off = scan * (i ? 1.3 : 1) * w * 0.8;
            return (
              <div key={i} style={put([to[0] + off, mix(-h * 1.1, to[1], t) + scan * 300, to[2] * (1 + scan * 1.4), mix(to[3] + 26, to[3], t) + scan * 14])}>
                <Strip {...SESSIONS[i + 1]} />
              </div>
            );
          })}
          <div style={{ position: "absolute", left: narrow ? 56 : 84, top: narrow ? 72 : 0, bottom: narrow ? "auto" : 0, display: "grid", alignContent: "center", color: "#0b0b0b", fontSize: narrow ? 128 : Math.min(136, (w * 0.57 - 380) / 4.9), lineHeight: 1, transform: `translateX(${-scan * w * 0.7}px)` }}>
            {SAY.map((line, r) => (
              <div key={r} style={{ display: "flex", columnGap: "0.24em" }}>
                {line.map((word, i) => <Word key={word} t={go(f, T.say + (r * 2 + i) * 3.4, T.say + 18 + (r * 2 + i) * 3.4)}>{word}</Word>)}
              </div>
            ))}
          </div>
          <div style={put(first)}>
            <Strip {...SESSIONS[0]} />
          </div>
          <Corners size={box * mix(1.35, 1, go(f, T.scan + 22, T.scan + 38))} show={grip} />
        </>
      )}

      {f >= T.open && (
        <div style={{ position: "absolute", inset: 0, clipPath: open < 1 ? `inset(${mix((h - box) / 2, 0, open)}px ${mix((w - box) / 2, 0, open)}px round ${mix(56, 0, open)}px)` : undefined, background: "#0b0b0b" }}>
          <Wall f={f} w={w} h={h} narrow={narrow} />
          <AbsoluteFill style={{ background: "#0b0b0b", opacity: name }} />
          <div style={{ position: "absolute", inset: 0, display: "grid", placeItems: "center", color: "#fff", fontSize: Math.min(300, w * 0.2), lineHeight: 1.1, letterSpacing: "-0.06em" }}>
            <Word t={go(f, T.name + 8, T.name + 30) - gone}>storeybox</Word>
          </div>
        </div>
      )}

      {flash > 0 && <AbsoluteFill style={{ background: "#fff", opacity: flash }} />}
    </AbsoluteFill>
  );
}

/** A word rising into place from behind its own baseline. */
function Word({ t, children }: { t: number; children: string }) {
  return (
    <span style={{ display: "block", overflow: "hidden", padding: "0.1em 0.07em 0.2em", margin: "-0.1em -0.07em -0.2em" }}>
      <span style={{ display: "block", transform: `translateY(${(1 - t) * 125}%) rotate(${(1 - Math.min(t, 1)) * 5}deg)`, transformOrigin: "0 100%" }}>{children}</span>
    </span>
  );
}

/** A phone's camera finding the code. */
function Corners({ size, show }: { size: number; show: number }) {
  if (show <= 0) return null;
  return (
    <div style={{ position: "absolute", inset: 0, display: "grid", placeItems: "center", opacity: show }}>
      <svg viewBox="0 0 100 100" width={size} height={size} fill="none" stroke="#ffc800" strokeWidth="2.6" strokeLinecap="round">
        <path d="M2 24V13A11 11 0 0 1 13 2h11M76 2h11a11 11 0 0 1 11 11v11M98 76v11a11 11 0 0 1-11 11H76M24 98H13A11 11 0 0 1 2 87V76" />
      </svg>
    </div>
  );
}

/** The story playing back; then a step away, to see it is one of many. */
function Wall({ f, w, h, narrow }: { f: number; w: number; h: number; narrow: boolean }) {
  const cols = narrow ? 3 : 5;
  const rows = narrow ? 7 : 5;
  const t = go(f, T.wall, T.wall + 46, Easing.bezier(0.72, 0, 0.12, 1));
  const tile = { w, h: narrow ? w / 1.6 : h };
  const k = mix(narrow ? h / tile.h : 1.04, narrow ? 1 / 2.4 : 1 / 3.5, t);
  const gap = 22;
  const mid = { x: (cols - 1) / 2, y: (rows - 1) / 2 };
  return (
    <div style={{ position: "absolute", left: "50%", top: "50%", transform: `scale(${k}) rotate(${-5 * t}deg) translate(${narrow ? -0.21 * tile.w * (1 - t) : 0}px, ${(f - T.wall) * -1.4 * t}px)` }}>
      {Array.from({ length: cols * rows }, (_, i) => {
        const x = (i % cols) - mid.x;
        const y = Math.floor(i / cols) - mid.y;
        const here = x === 0 && y === 0;
        if (t === 0 && !here) return null;
        const who = here ? "swap" : SESSIONS[(i * 2 + Math.floor(i / cols)) % 3].id;
        const step = Math.floor((f + i * 5) / (here ? 7 : 9)) % 4; // four frames, looped, like a flip book
        return (
          <div key={i} style={{ position: "absolute", width: tile.w, height: tile.h, left: x * (tile.w + gap * 2) - tile.w / 2, top: y * (tile.h + gap * 2) - tile.h / 2, overflow: "hidden", borderRadius: 40 * t, background: "#1a1a1a" }}>
            {[0, 1, 2, 3].map((s) => (
              <img key={s} src={photo(who, s)} alt="" style={{ position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "cover", opacity: s === step ? 1 : 0 }} />
            ))}
          </div>
        );
      })}
    </div>
  );
}
