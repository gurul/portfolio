// Turns the 12 gallop frames into text. Run once: node scripts/build-cheetah.mjs <frames dir>
import { writeFileSync } from "node:fs";
import sharp from "sharp";
const dir = process.argv[2];
const COLS = 132, ROWS = 32, RAMP = " .:-=+*#%@";
const frames = [];
for (let f = 1; f <= 12; f++) {
  const SS = 4;
  const { data } = await sharp(`${dir}/frame_${String(f).padStart(3, "0")}.webp`).greyscale().resize(COLS * SS, ROWS * SS, { fit: "fill" }).raw().toBuffer({ resolveWithObject: true });
  const rows = [];
  for (let y = 0; y < ROWS; y++) {
    let row = "";
    for (let x = 0; x < COLS; x++) {
      let sum = 0, min = 255, lit = 0;
      for (let j = 0; j < SS; j++) for (let i = 0; i < SS; i++) {
        const v = data[(y * SS + j) * COLS * SS + x * SS + i];
        sum += v; min = Math.min(min, v); if (v < 236) lit++;
      }
      if (lit < 5) { row += " "; continue; }
      const dark = 1 - (0.45 * sum / 16 + 0.55 * min) / 255;
      row += RAMP[Math.max(1, Math.min(RAMP.length - 1, Math.round(dark * 1.25 * (RAMP.length - 1))))];
    }
    rows.push(row.trimEnd());
  }
  frames.push(rows.join("\n"));
}
writeFileSync("lib/cheetah.json", JSON.stringify(frames));
console.log(frames[3]);
