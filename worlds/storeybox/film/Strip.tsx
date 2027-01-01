import { memo } from "react";

// The booth's printed strip, to its real layout: name and code on top, then four photos,
// each with the question it answers. 700 x 2090, photos 640 x 394.
export const STRIP = { w: 700, h: 2090 };
export const shot = (i: number) => ({ x: 30, y: 176 + i * 472, w: 640, h: 394 });
export const QR = { x: 556, y: 34, size: 112 };
/** Opens storeybox.co. */
const CODE = [
  "1111111011110000001111111",
  "1000001010010110101000001",
  "1011101011110111001011101",
  "1011101000001100101011101",
  "1011101011010010101011101",
  "1000001000101100101000001",
  "1111111010101010101111111",
  "0000000001001111000000000",
  "1001111111111011010010111",
  "0010000100001111010111110",
  "0011001111000101101101001",
  "1010100010111011000101111",
  "1111111000010000101000001",
  "1110100001001001110010010",
  "1110001000100101111011111",
  "1001010000001010010101101",
  "1011101101111111111110110",
  "0000000011110101100010110",
  "1111111010101000101010001",
  "1000001010110111100010001",
  "1011101011011011111110000",
  "1011101011101011001000011",
  "1011101001110111010011111",
  "1000001001000011000110111",
  "1111111011001000110001001",
];
const PATH = CODE.map((row, y) => [...row].map((c, x) => (c === "1" ? `M${x} ${y}h1v1h-1z` : "")).join("")).join("");

export type Session = { id: "promise" | "hug" | "laugh"; asks: string[] };
export const SESSIONS: Session[] = [
  { id: "promise", asks: ["who is more likely to bail on plans?", "what is one stupid thing you would 100% do together?", "would you be stranded on an island with each other, why or why not?", "when do you feel most connected to each other?"] },
  { id: "hug", asks: ["how did you first meet, tell me your pov.", "who is more dramatic?", "who gives better advice?", "what is something you admire in each other?"] },
  { id: "laugh", asks: ["what was your favorite device from your childhood?", "what would your computer look like if it had your personality?", "in your wildest imagination, what would your dream device be?", "what's one thing a computer should never be allowed to do?"] },
];
export const photo = (id: string, i: number) => `/media/storeybox/${id}-${i + 1}.webp`;

function Strip({ id, asks }: Session) {
  return (
    <div style={{ position: "absolute", width: STRIP.w, height: STRIP.h, borderRadius: 14, background: "#0b0b0b", color: "#f4f2ee", boxShadow: "0 2px 4px rgb(0 0 0 / .2), 0 44px 90px rgb(40 30 10 / .34)" }}>
      <div style={{ position: "absolute", left: 32, top: 38, fontSize: 60, fontWeight: 500, letterSpacing: "-0.045em", lineHeight: 1 }}>storeybox</div>
      <div style={{ position: "absolute", left: 34, top: 108, fontSize: 30, lineHeight: 1, letterSpacing: "-0.01em" }}>scan for video</div>
      <svg viewBox="-2 -2 29 29" width={QR.size} height={QR.size} style={{ position: "absolute", left: QR.x, top: QR.y, background: "#fff", borderRadius: 4 }}>
        <path d={PATH} fill="#0b0b0b" shapeRendering="crispEdges" />
      </svg>
      {asks.map((ask, i) => {
        const p = shot(i);
        return (
          <div key={ask}>
            <img src={photo(id, i)} alt="" style={{ position: "absolute", left: p.x, top: p.y, width: p.w, height: p.h, objectFit: "cover", borderRadius: 4 }} />
            <div style={{ position: "absolute", left: p.x + 4, top: p.y + p.h + 14, width: p.w - 8, fontSize: 24, lineHeight: 1.12, letterSpacing: "-0.015em", color: "#e9e6e0" }}>{ask}</div>
          </div>
        );
      })}
    </div>
  );
}
export default memo(Strip);
