// 8×8 Bayer matrix as coverage cut-offs, so any source and any colour can share one pattern.
const BAYER_SIZE = 8;

const BAYER_THRESHOLDS = (() => {
  let matrix = [[0]];
  while (matrix.length < BAYER_SIZE) {
    const tile = (offset: number) => matrix.map((row) => row.map((value) => 4 * value + offset));
    const join = (left: number[][], right: number[][]) =>
      left.map((row, y) => [...row, ...right[y]]);
    matrix = [...join(tile(0), tile(2)), ...join(tile(3), tile(1))];
  }
  return matrix.map((row) => row.map((value) => (value + 0.5) / BAYER_SIZE ** 2));
})();

/**
 * When a cell inks, from 0 to `steps - 1`, as the coverage rises from nothing to `ink` (0 to 1).
 * -1 means it stays blank.
 */
export function ditherStep(ink: number, x: number, y: number, steps: number): number {
  const threshold = BAYER_THRESHOLDS[y % BAYER_SIZE][x % BAYER_SIZE];
  return ink > threshold ? Math.floor((threshold / ink) * steps) : -1;
}

/**
 * Turns ink coverage (0 to 1) into SVG path data with one unit square per inked cell.
 * Cells in a row are merged into runs to keep the paths short.
 *
 * The cells are split over `steps` paths. Showing the paths in order looks like the coverage rising
 * from nothing to its full value, with about the same number of cells landing in each step.
 */
export function ditherToPaths(
  coverage: (x: number, y: number) => number,
  columns: number,
  rows: number,
  steps = 1
): string[] {
  const paths = Array<string>(steps).fill("");
  for (let y = 0; y < rows; y++) {
    let runStart = 0;
    let runStep = -1; // -1 is a run of blank cells
    for (let x = 0; x <= columns; x++) {
      const step = x < columns ? ditherStep(coverage(x, y), x, y, steps) : -1;
      if (step === runStep) continue;
      if (runStep >= 0) paths[runStep] += `M${runStart} ${y}h${x - runStart}v1H${runStart}z`;
      runStart = x;
      runStep = step;
    }
  }
  return paths;
}

/** Tone curve exponent for a density from 0 (sparse) to 1 (heavy). 0.5 leaves tones unchanged. */
export function densityToGamma(density: number): number {
  return 2 ** ((0.5 - density) * 4);
}
