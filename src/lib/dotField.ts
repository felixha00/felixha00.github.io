// Times are in seconds.

// How far from the pointer a dot still feels it, in CSS pixels.
const REACH = 90;
// The share of the pointer's travel a dot under it picks up as speed away from the pointer.
const PUSH = 5;
// The same, as speed along the travel.
const DRAG = 0.6;
// Dots are thrown up to this angle off the line away from the pointer, in radians, and differ in how
// hard by up to this share either way. This is what makes them disperse instead of moving as a sheet.
const SPREAD = 1.1;
const SCATTER = 0.7;
// The spring that takes a dot home: slow, with one small overshoot. Dots differ in stiffness by up to
// this share either way, so they drift back one by one.
const STIFFNESS = 40;
const DAMPING = 6.5;
const STIFFNESS_SPREAD = 0.5;
// The furthest a dot gets from home, in CSS pixels. Keeps a hard flick from throwing dots across the picture.
const MAX_OFFSET = 70;
// A dot this close to home, in cells, and this slow is put home, so the picture comes to rest exactly as drawn.
const REST_OFFSET = 0.05;
const REST_SPEED = 1;
// The longest time one step covers. A longer frame, as after a tab switch, would overshoot the spring.
const MAX_STEP = 1 / 30;

/** The part of the picture whose pixels changed. */
interface DirtyBox {
  x: number;
  y: number;
  width: number;
  height: number;
}

export interface DotField {
  /** Whether any dot is away from home. */
  readonly moving: boolean;
  /** The pointer is at (x, y) and got there by moving (dx, dy). Dots near it pick up speed. */
  push(x: number, y: number, dx: number, dy: number): void;
  /** Moves the dots on by this much time and redraws the ones that changed cell. Null if none did. */
  step(seconds: number): DirtyBox | null;
}

/**
 * The dots of a dithered picture, which give way to the pointer and spring back.
 *
 * `homes` are the cells with a dot, in rising order, and `cellSize` is a cell's width in CSS pixels.
 * `pixels` has one value per cell, row by row, and must already show the dots at home as `ink` and
 * nothing else. The field redraws dots there as they move.
 *
 * Only dots that are away from home cost anything, so a picture at rest costs nothing.
 */
export function createDotField(
  columns: number,
  rows: number,
  homes: Uint32Array,
  pixels: Uint32Array,
  ink: number,
  cellSize: number
): DotField {
  const count = homes.length;
  const reach = REACH / cellSize;
  const maxOffset = MAX_OFFSET / cellSize;
  // The dots of row y are rowStarts[y] up to rowStarts[y + 1].
  const rowStarts = new Uint32Array(rows + 1);
  // How many dots are drawn in each cell, because a moved dot can land on another.
  const covered = new Uint16Array(columns * rows);
  for (const cell of homes) {
    rowStarts[Math.floor(cell / columns) + 1]++;
    covered[cell] = 1;
  }
  for (let y = 0; y < rows; y++) rowStarts[y + 1] += rowStarts[y];

  const offsetX = new Float32Array(count);
  const offsetY = new Float32Array(count);
  const speedX = new Float32Array(count);
  const speedY = new Float32Array(count);
  // The cell each dot is drawn in, or -1 if it has left the picture.
  const shown = Int32Array.from(homes);
  // The dots away from home: the first `awayCount` of `away`.
  const away = new Uint32Array(count);
  const isAway = new Uint8Array(count);
  let awayCount = 0;

  /** A number from -1 to 1 that is always the same for a dot and a `salt`, and unlike its neighbours'. */
  const chance = (dot: number, salt: number) => {
    let hash = Math.imul(homes[dot] + salt * 0x632be5ab, 0x9e3779b1);
    hash = Math.imul(hash ^ (hash >>> 15), 0x85ebca6b);
    return ((hash ^ (hash >>> 13)) >>> 0) / 2 ** 31 - 1;
  };

  const erase = (cell: number) => {
    if (cell >= 0 && --covered[cell] === 0) pixels[cell] = 0;
  };
  const plot = (cell: number) => {
    if (cell >= 0 && covered[cell]++ === 0) pixels[cell] = ink;
  };

  return {
    get moving() {
      return awayCount > 0;
    },

    push(x, y, dx, dy) {
      const travel = Math.hypot(dx, dy);
      if (!travel) return;
      const lastRow = Math.min(rows - 1, Math.ceil(y + reach));
      for (let row = Math.max(0, Math.floor(y - reach)); row <= lastRow; row++) {
        for (let dot = rowStarts[row]; dot < rowStarts[row + 1]; dot++) {
          const fromX = (homes[dot] % columns) - x;
          if (fromX <= -reach) continue;
          if (fromX >= reach) break;
          const fromY = row - y;
          const distance = Math.hypot(fromX, fromY);
          if (distance >= reach) continue;

          // Level under the pointer and at the edge of its reach.
          const share = (1 - (distance / reach) ** 2) ** 2;
          // Away from the pointer, or along its travel for a dot right under it, turned by the dot's own angle.
          const awayX = distance ? fromX / distance : dx / travel;
          const awayY = distance ? fromY / distance : dy / travel;
          const angle = SPREAD * chance(dot, 1);
          const cos = Math.cos(angle);
          const sin = Math.sin(angle);
          const thrown = PUSH * travel * (1 + SCATTER * chance(dot, 2));
          speedX[dot] += share * (DRAG * dx + thrown * (awayX * cos - awayY * sin));
          speedY[dot] += share * (DRAG * dy + thrown * (awayX * sin + awayY * cos));
          if (!isAway[dot]) {
            isAway[dot] = 1;
            away[awayCount++] = dot;
          }
        }
      }
    },

    step(seconds) {
      const time = Math.min(seconds, MAX_STEP);
      let left = columns;
      let top = rows;
      let right = -1;
      let bottom = -1;
      const include = (cell: number) => {
        if (cell < 0) return;
        const x = cell % columns;
        const y = Math.floor(cell / columns);
        left = Math.min(left, x);
        right = Math.max(right, x);
        top = Math.min(top, y);
        bottom = Math.max(bottom, y);
      };

      let stillAway = 0;
      for (let i = 0; i < awayCount; i++) {
        const dot = away[i];
        const stiffness = STIFFNESS * (1 + STIFFNESS_SPREAD * chance(dot, 3));
        speedX[dot] += (-stiffness * offsetX[dot] - DAMPING * speedX[dot]) * time;
        speedY[dot] += (-stiffness * offsetY[dot] - DAMPING * speedY[dot]) * time;
        offsetX[dot] += speedX[dot] * time;
        offsetY[dot] += speedY[dot] * time;

        const offset = Math.hypot(offsetX[dot], offsetY[dot]);
        const home =
          offset < REST_OFFSET && Math.hypot(speedX[dot], speedY[dot]) < REST_SPEED;
        if (home) {
          offsetX[dot] = offsetY[dot] = speedX[dot] = speedY[dot] = 0;
          isAway[dot] = 0;
        } else {
          if (offset > maxOffset) {
            offsetX[dot] *= maxOffset / offset;
            offsetY[dot] *= maxOffset / offset;
          }
          away[stillAway++] = dot;
        }

        const x = (homes[dot] % columns) + Math.round(offsetX[dot]);
        const y = Math.floor(homes[dot] / columns) + Math.round(offsetY[dot]);
        const cell = x >= 0 && x < columns && y >= 0 && y < rows ? y * columns + x : -1;
        if (cell === shown[dot]) continue;
        erase(shown[dot]);
        plot(cell);
        include(shown[dot]);
        include(cell);
        shown[dot] = cell;
      }
      awayCount = stillAway;

      return right < 0
        ? null
        : { x: left, y: top, width: right - left + 1, height: bottom - top + 1 };
    },
  };
}
