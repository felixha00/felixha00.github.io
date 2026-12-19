/**
 * A looping movement for a dithered icon, as a warp: for a point of the drawing it returns the point
 * of the icon to sample there. Coordinates run from 0 (top left) to 1 and `t` from 0 to 1 over a
 * loop. At `t` 0 the warp leaves the icon as it is, so a loop starts and ends at rest.
 * Motions begin right at `t` 0 and keep their pause for the end, so a hover gets an instant answer.
 *
 * The dither pattern stays put while the icon moves underneath it. The distances below are measured
 * from the Phosphor icon each motion is named after.
 */
export type DitherMotion = {
  /** Length of one loop. */
  seconds: number;
  warp: (x: number, y: number, t: number) => [x: number, y: number];
};

const smoothstep = (from: number, to: number, value: number) => {
  const t = Math.min(1, Math.max(0, (value - from) / (to - from)));
  return t * t * (3 - 2 * t);
};

/** Rises from 0 to 1 and falls back, centred on `at`. */
const pulse = (t: number, at: number, halfWidth: number) =>
  1 - smoothstep(0, halfWidth, Math.abs(t - at));

/** Code: the brackets squeeze towards the slash twice. */
export const squeezeBrackets: DitherMotion = {
  seconds: 2,
  warp: (x, y, t) => {
    const dx = x - 0.5;
    // Only where the brackets are, so the slash keeps still.
    if (Math.abs(dx) < 0.13 || Math.abs(y - 0.5) > 0.25) return [x, y];
    const squeeze = 0.07 * (pulse(t, 0.15, 0.15) + pulse(t, 0.45, 0.15));
    return [x + Math.sign(dx) * squeeze, y];
  },
};

/** Pointing hand: a double tap. */
export const tap: DitherMotion = {
  seconds: 2,
  warp: (x, y, t) => [x, y - 0.1 * (pulse(t, 0.12, 0.12) + pulse(t, 0.37, 0.12))],
};

/** Eye: looks to one side, then the other, then blinks. */
export const lookAround: DitherMotion = {
  seconds: 3.2,
  warp: (x, y, t) => {
    const dx = x - 0.5;
    const openness = 1 - 0.9 * pulse(t, 0.76, 0.07);
    const dy = (y - 0.5) / openness;
    // Moves the iris whole and fades out before the eyelids, which stay in place.
    const iris = 1 - smoothstep(0.19, 0.36, Math.hypot(dx, dy * 1.3));
    const left = smoothstep(0, 0.08, t) - smoothstep(0.28, 0.36, t);
    const right = smoothstep(0.28, 0.36, t) - smoothstep(0.56, 0.64, t);
    return [x - 0.08 * (right - left) * iris, 0.5 + dy];
  },
};

/** Globe: one turn. The far side is the near side mirrored, which is all the icon has. */
export const spinGlobe: DitherMotion = {
  seconds: 5,
  warp: (x, y, t) => {
    const radius = 0.34; // inside the outline, which stays in place
    const dx = x - 0.5;
    const halfWidth = Math.sqrt(Math.max(0, radius ** 2 - (y - 0.5) ** 2));
    if (Math.abs(dx) >= halfWidth) return [x, y];
    const longitude = Math.asin(dx / halfWidth);
    return [0.5 + halfWidth * Math.sin(longitude - t * 2 * Math.PI), y];
  },
};
