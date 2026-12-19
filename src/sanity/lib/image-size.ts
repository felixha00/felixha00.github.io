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
