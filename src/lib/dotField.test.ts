import { expect, test } from "vitest";
import { createDotField } from "./dotField";

const COLUMNS = 420;
const ROWS = 300;
const INK = 0xff000000;

/** A field with a dot in every third cell, and its pixels. */
function field() {
  const homes = Uint32Array.from({ length: (COLUMNS * ROWS) / 3 }, (_, i) => i * 3);
  const pixels = new Uint32Array(COLUMNS * ROWS);
  for (const cell of homes) pixels[cell] = INK;
  return { dots: createDotField(COLUMNS, ROWS, homes, pixels, INK, 1), pixels, homes };
}

test("keeps still until it is pushed", () => {
  const { dots } = field();
  expect(dots.moving).toBe(false);
  expect(dots.step(1 / 60)).toBeNull();
});

test("a push moves the dots near the pointer only, and they come home exactly", () => {
  const { dots, pixels } = field();
  const drawn = pixels.slice();

  dots.push(210, 150, 12, 5);
  expect(dots.moving).toBe(true);
  let reach = { left: COLUMNS, right: 0, top: ROWS, bottom: 0 };
  let steps = 0;
  // A slow frame now and then, as after a tab switch.
  for (; dots.moving && steps < 2000; steps++) {
    const dirty = dots.step(steps % 50 === 7 ? 3 : 1 / 60);
    if (!dirty) continue;
    reach = {
      left: Math.min(reach.left, dirty.x),
      right: Math.max(reach.right, dirty.x + dirty.width),
      top: Math.min(reach.top, dirty.y),
      bottom: Math.max(reach.bottom, dirty.y + dirty.height),
    };
  }

  expect(steps).toBeGreaterThan(10);
  expect(steps).toBeLessThan(2000);
  expect(pixels).toEqual(drawn);
  // Something moved, but nothing at the picture's edges.
  expect(reach.right).toBeGreaterThan(reach.left);
  expect(reach.left).toBeGreaterThan(0);
  expect(reach.top).toBeGreaterThan(0);
  expect(reach.right).toBeLessThan(COLUMNS);
  expect(reach.bottom).toBeLessThan(ROWS);
  expect(dots.step(1 / 60)).toBeNull();
});

test("dots pushed off the picture come back", () => {
  const { dots, pixels } = field();
  const drawn = pixels.slice();
  for (let i = 0; i < 20; i++) dots.push(2, 2, -400, -400);
  dots.step(1 / 60);
  expect(pixels).not.toEqual(drawn);
  for (let steps = 0; dots.moving && steps < 2000; steps++) dots.step(1 / 60);
  expect(dots.moving).toBe(false);
  expect(pixels).toEqual(drawn);
});

test("reaches as far on the page whatever the size of a cell", () => {
  const widthOfPush = (cellSize: number) => {
    const homes = Uint32Array.from({ length: COLUMNS * ROWS }, (_, i) => i);
    const pixels = new Uint32Array(COLUMNS * ROWS).fill(INK);
    const dots = createDotField(COLUMNS, ROWS, homes, pixels, INK, cellSize);
    dots.push(210, 150, 4 / cellSize, 0);
    let width = 0;
    for (let steps = 0; dots.moving && steps < 2000; steps++) {
      width = Math.max(width, dots.step(1 / 60)?.width ?? 0);
    }
    return width * cellSize;
  };
  expect(widthOfPush(2)).toBeGreaterThan(widthOfPush(1) * 0.8);
  expect(widthOfPush(2)).toBeLessThan(widthOfPush(1) * 1.2);
});
