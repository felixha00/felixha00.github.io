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
 * Turns ink coverage (0 to 1) into SVG path data with one unit square per inked cell.
 * Cells in a row are merged into runs to keep the path short.
 */
export function ditherToPath(
  coverage: (x: number, y: number) => number,
  columns: number,
  rows: number
): string {
  let path = "";
  for (let y = 0; y < rows; y++) {
    const thresholds = BAYER_THRESHOLDS[y % BAYER_SIZE];
    let runStart = -1;
    for (let x = 0; x <= columns; x++) {
      const inked = x < columns && coverage(x, y) > thresholds[x % BAYER_SIZE];
      if (inked && runStart < 0) {
        runStart = x;
      } else if (!inked && runStart >= 0) {
        path += `M${runStart} ${y}h${x - runStart}v1H${runStart}z`;
        runStart = -1;
      }
    }
  }
  return path;
}

/** Tone curve exponent for a density from 0 (sparse) to 1 (heavy). 0.5 leaves tones unchanged. */
export function densityToGamma(density: number): number {
  return 2 ** ((0.5 - density) * 4);
}
