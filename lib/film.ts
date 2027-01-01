// Shared by the three films. They are written in thirtieths of a second and played at 60 fps.
import { Easing, interpolate } from "remotion";

export const ease = Easing.bezier(0.65, 0, 0.2, 1);
export const out = Easing.bezier(0.16, 1, 0.3, 1);
/** 0 to 1 between two moments. */
export const go = (f: number, a: number, b: number, e = out) => interpolate(f, [a, b], [0, 1], { easing: e, extrapolateLeft: "clamp", extrapolateRight: "clamp" });
export const mix = (a: number, b: number, t: number) => a + (b - a) * t;
