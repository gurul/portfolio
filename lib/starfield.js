import { whenIntroReady } from "./introReady";
import { PLANETS, SKY_CENTER, STARS } from "./nightSky";

/**
 * The page background: the real evening sky of January 30, 2006, looking
 * south with Orion at its highest. Every star is a catalog star at its true
 * position, brightness and color (lib/nightSky.js), with Mars and Saturn
 * where they stood that night. North is up and east is left, as the sky
 * looks from the ground.
 *
 * Each star is a sprite — a pinpoint core, plus four hairline diffraction
 * spikes on the bright ones — drawn once and stamped every frame at an alpha
 * that slowly swells and fades, each star on its own unhurried rhythm. The canvas is cleared, never
 * filled, so everywhere that isn't a star stays the theme's `--bg`.
 */

/** A backing store below the screen's own resolution is stretched to fit,
 *  which blurs every pinpoint into a soft dot; above 2 costs more than it
 *  shows. */
const MAX_DPR = 2;

/** Redraw interval: the twinkle is slow (its quickest is ~0.5 Hz), so 30 Hz
 *  is indistinguishable from the display rate at half the drawing.
 *  The frame is taken a few ms early so a 60 Hz display reliably lands on
 *  every other vsync instead of jittering between 2 and 3. */
const FRAME_MS = 1000 / 30 - 4;

/** The window always covers at least this much sky, so the framing holds at
 *  any size: a wider window does not show more, it shows it larger. */
const FOV_WIDTH_DEG = 120;
const FOV_HEIGHT_DEG = 74;
/** Where Orion's belt sits in the window, as fractions of its width and
 *  height: in the open space right of the copy. */
const ANCHOR_X = 0.64;
const ANCHOR_Y = 0.42;

/** Sprites are drawn at a star's brightest, and the twinkle only ever dims
 *  them. A star spends most of its time near TWINKLE_REST of that, which is
 *  also where the planets sit: they show a disc, not a point, so they hold
 *  steady. */
const HEADROOM = 1.5;
const TWINKLE_FLOOR = 0.3;
const TWINKLE_REST = 0.65;

/** Stars fainter than this are left out: the full naked-eye sky is a few
 *  thousand points, which is more than a background should carry. */
const FAINTEST_MAG = 5;

const RAD = Math.PI / 180;

function clamp(value, min, max) {
  return Math.min(max, Math.max(min, value));
}

/** A star's tint from its B-V color index: blue-white through white to
 *  orange. */
const BV_STOPS = [
  [-0.4, [0.6, 0.73, 1]],
  [0, [0.8, 0.87, 1]],
  [0.3, [1, 1, 1]],
  [0.65, [1, 0.95, 0.85]],
  [1, [1, 0.84, 0.63]],
  [1.5, [1, 0.7, 0.42]],
  [2, [1, 0.58, 0.32]],
];

function tintFromBv(bv) {
  const value = clamp(bv, BV_STOPS[0][0], BV_STOPS[BV_STOPS.length - 1][0]);
  for (let index = 1; index < BV_STOPS.length; index += 1) {
    const [high, highTint] = BV_STOPS[index];
    if (value > high) continue;
    const [low, lowTint] = BV_STOPS[index - 1];
    const mix = (value - low) / (high - low);
    return lowTint.map((channel, i) => channel + (highTint[i] - channel) * mix);
  }
  return BV_STOPS[BV_STOPS.length - 1][1];
}

/** A repeatable random number in [0, 1) from two integers. */
function hash(a, b) {
  let h = Math.imul(a ^ 0x9e3779b9, 0x85ebca6b) ^ Math.imul(b + 0x7f4a7c15, 0xc2b2ae35);
  h ^= h >>> 15;
  h = Math.imul(h, 0x2c1b3c6d);
  h ^= h >>> 12;
  return (h >>> 0) / 4294967296;
}

/** Every body in the sky, placed on a flat map around SKY_CENTER
 *  (stereographic, so constellations keep their shapes). Built once. */
function buildSky() {
  const lat0 = SKY_CENTER.dec * RAD;
  const place = (ra, dec, mag, tint, steady, seed) => {
    const lat = dec * RAD;
    const dLon = (ra - SKY_CENTER.ra) * RAD;
    const cosC =
      Math.sin(lat0) * Math.sin(lat) + Math.cos(lat0) * Math.cos(lat) * Math.cos(dLon);
    const k = 2 / (1 + cosC);
    return {
      // Map position in degrees: east and north positive.
      east: (k * Math.cos(lat) * Math.sin(dLon)) / RAD,
      north:
        (k * (Math.cos(lat0) * Math.sin(lat) - Math.sin(lat0) * Math.cos(lat) * Math.cos(dLon))) /
        RAD,
      mag,
      tint,
      seed,
      steady,
      // Twinkle rate in radians a second, and where in its cycle it starts.
      rate: 0.8 + 2.4 * hash(seed, 1),
      phase: 61 * hash(seed, 2),
    };
  };

  const bodies = [];
  for (let index = 0; index < STARS.length; index += 4) {
    if (STARS[index + 2] / 100 > FAINTEST_MAG) continue;
    bodies.push(
      place(
        STARS[index] / 100,
        STARS[index + 1] / 100,
        STARS[index + 2] / 100,
        // Shared tints, so stars of a kind share a sprite.
        tintFromBv(Math.round(STARS[index + 3] / 25) / 4),
        false,
        index + 11,
      ),
    );
  }
  PLANETS.forEach((planet, index) => {
    bodies.push(place(planet.ra, planet.dec, planet.mag, planet.tint, true, 90001 + index));
  });
  // Faint first, so a bright star's spikes are drawn over its neighbors.
  bodies.sort((a, b) => b.mag - a.mag);
  return bodies;
}

/** How a star of magnitude `mag` is drawn, in CSS pixels. `px` is one device
 *  pixel: widths are held to a floor in device pixels so a point neither
 *  blurs on a dense screen nor drops out on a coarse one. */
function starShape(mag, px) {
  // 0 at the edge of naked-eye visibility, 1 at Sirius.
  const t = clamp((6.5 - mag) / 8, 0, 1);
  const spike = clamp((1.8 - mag) / 3.3, 0, 1);
  const sigma = Math.max(0.42 + 0.9 * t * t, 0.6 * px);
  const reach = sigma * (3 + 4 * spike);
  return {
    sigma,
    spike,
    reach,
    width: Math.max(0.45, 0.8 * px),
    peak: (0.12 + 1.25 * t ** 1.5) * HEADROOM,
    radius: spike > 0.02 ? Math.max(3.5 * sigma, 5 * reach) : 3.5 * sigma,
  };
}

/** One star as an image: a hot core that whitens toward its center, and
 *  spikes that taper to nothing. The center lands on a whole pixel. */
function makeSprite(mag, tint, dpr) {
  const px = 1 / dpr;
  const { sigma, spike, reach, width, peak, radius } = starShape(mag, px);
  const half = Math.ceil(radius * dpr);
  const size = half * 2 + 1;
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const context = canvas.getContext("2d");
  if (!context) return null;
  const image = context.createImageData(size, size);
  const { data } = image;
  const coreReach = 3.5 * sigma;
  const spikeBand = 4 * width;
  const twoSigma2 = 2 * sigma * sigma;
  const twoWidth2 = 2 * width * width;

  for (let y = 0; y < size; y += 1) {
    const dy = (y - half) * px;
    const ay = Math.abs(dy);
    for (let x = 0; x < size; x += 1) {
      const dx = (x - half) * px;
      const ax = Math.abs(dx);
      const inCore = ax <= coreReach && ay <= coreReach;
      const inSpike = spike > 0 && (ax <= spikeBand || ay <= spikeBand);
      if (!inCore && !inSpike) continue;

      let intensity = 0;
      if (inCore) {
        intensity += peak * (1 + spike) * Math.exp(-(dx * dx + dy * dy) / twoSigma2);
      }
      if (inSpike) {
        const alongX = Math.exp(-ax / reach) * Math.exp(-(dy * dy) / twoWidth2) * (1 - ax / radius);
        const alongY = Math.exp(-ay / reach) * Math.exp(-(dx * dx) / twoWidth2) * (1 - ay / radius);
        intensity += 0.6 * HEADROOM * spike * (Math.max(0, alongX) + Math.max(0, alongY));
      }
      if (intensity < 0.004) continue;

      const white = clamp((intensity - 0.8) / 1.2, 0, 1);
      const offset = (y * size + x) * 4;
      data[offset] = 255 * (tint[0] + (1 - tint[0]) * white);
      data[offset + 1] = 255 * (tint[1] + (1 - tint[1]) * white);
      data[offset + 2] = 255 * (tint[2] + (1 - tint[2]) * white);
      data[offset + 3] = 255 * Math.min(1, intensity);
    }
  }
  context.putImageData(image, 0, 0);
  return { canvas, half };
}

/**
 * Starts the starfield on `canvas`; returns a teardown function.
 */
export function startStarfield(canvas) {
  const context = canvas.getContext("2d");
  if (!context) return () => {};

  const bodies = buildSky();
  let raf = 0;
  let dpr = 1;
  // The bodies on screen, each with its device-pixel position and sprites.
  let visible = [];
  const sprites = new Map();

  const spriteFor = (mag, tint) => {
    // Stars a fifth of a magnitude apart are indistinguishable: share.
    const level = Math.round(mag * 5) / 5;
    const key = `${level}|${tint.join()}`;
    if (!sprites.has(key)) sprites.set(key, makeSprite(level, tint, dpr));
    return sprites.get(key);
  };
  const clearSprites = () => {
    for (const sprite of sprites.values()) {
      if (!sprite) continue;
      sprite.canvas.width = 0;
      sprite.canvas.height = 0;
    }
    sprites.clear();
  };

  const layout = () => {
    const width = canvas.clientWidth;
    const height = canvas.clientHeight;
    if (!width || !height) return;

    const nextDpr = Math.min(MAX_DPR, window.devicePixelRatio || 1);
    if (nextDpr !== dpr) {
      dpr = nextDpr;
      clearSprites();
    }
    const deviceWidth = Math.round(width * dpr);
    const deviceHeight = Math.round(height * dpr);
    // Assigning a canvas dimension wipes it even when the value is unchanged.
    if (canvas.width !== deviceWidth) canvas.width = deviceWidth;
    if (canvas.height !== deviceHeight) canvas.height = deviceHeight;

    const scale = Math.max(width / FOV_WIDTH_DEG, height / FOV_HEIGHT_DEG);
    visible = [];
    for (const body of bodies) {
      // East is to the left, as the sky looks from the ground.
      const x = width * ANCHOR_X - body.east * scale;
      const y = height * ANCHOR_Y - body.north * scale;
      const { radius } = starShape(body.mag, 1 / dpr);
      if (x < -radius || y < -radius || x > width + radius || y > height + radius) continue;
      const sprite = spriteFor(body.mag, body.tint);
      if (!sprite) continue;
      visible.push({
        body,
        sprite,
        left: Math.round(x * dpr) - sprite.half,
        top: Math.round(y * dpr) - sprite.half,
      });
    }
    lastDraw = -Infinity;
  };

  const draw = (seconds) => {
    context.clearRect(0, 0, canvas.width, canvas.height);
    for (const { body, sprite, left, top } of visible) {
      // Two incommensurate sines: the product lingers mid-brightness and
      // peaks irregularly, which reads as a twinkle rather than a metronome.
      const wave =
        Math.sin(seconds * body.rate + body.phase) *
        Math.sin(seconds * body.rate * 0.37 + body.phase * 0.38);
      context.globalAlpha = body.steady
        ? TWINKLE_REST
        : TWINKLE_FLOOR + (1 - TWINKLE_FLOOR) * (0.5 + 0.5 * wave);
      context.drawImage(sprite.canvas, left, top);
    }
    context.globalAlpha = 1;
  };

  // The canvas sits at opacity 0 until .intro-ready fades it in (after a
  // 300 ms delay), so before then one frame is drawn — which also builds the
  // sprites off the critical path — and the rest are skipped.
  let introStarted = document.documentElement.classList.contains("intro-ready");
  if (!introStarted) {
    whenIntroReady().then(() => {
      introStarted = true;
    });
  }
  let drawn = false;
  let lastDraw = -Infinity;
  const tick = (now) => {
    raf = requestAnimationFrame(tick);
    if (document.hidden) return;
    if (drawn && !introStarted && lastDraw !== -Infinity) return;
    if (now - lastDraw < FRAME_MS) return;
    lastDraw = now;
    draw(now / 1000);
    drawn = true;
  };

  const resizeObserver = new ResizeObserver(layout);
  resizeObserver.observe(canvas);
  layout();
  raf = requestAnimationFrame(tick);

  return () => {
    if (raf) cancelAnimationFrame(raf);
    resizeObserver.disconnect();
    clearSprites();
    visible = [];
    canvas.width = 0;
    canvas.height = 0;
  };
}
