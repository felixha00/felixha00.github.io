/** The parts of a Sanity image field that its display depends on. */
export interface SanityImageSource {
    alt?: string;
    asset?: { _ref: string };
    hotspot?: { x?: number; y?: number };
    crop?: { top?: number; bottom?: number; left?: number; right?: number };
}

/** The pixel size of a Sanity image after its crop, read from the asset id. */
export function imageSize({ asset, crop }: SanityImageSource) {
    const match = asset?._ref.match(/-(\d+)x(\d+)-[a-z0-9]+$/);
    if (!match) return null;

    return {
        width: Math.round(Number(match[1]) * (1 - (crop?.left ?? 0) - (crop?.right ?? 0))),
        height: Math.round(Number(match[2]) * (1 - (crop?.top ?? 0) - (crop?.bottom ?? 0))),
    };
}

/** Where the subject is in the cropped image, as fractions of its size. Sanity stores it for the whole one. */
export function cropFocus({ hotspot, crop }: SanityImageSource) {
    if (!hotspot) return undefined;
    const within = (position = 0.5, start = 0, end = 0) =>
        Math.min(Math.max((position - start) / (1 - start - end), 0), 1);
    return {
        x: within(hotspot.x, crop?.left, crop?.right),
        y: within(hotspot.y, crop?.top, crop?.bottom),
    };
}
