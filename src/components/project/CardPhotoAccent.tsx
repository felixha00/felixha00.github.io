"use client";

import { useTheme } from "next-themes";
import { DitheredPhoto, type PhotoShade } from "@/components/common/DitheredPhoto";
import { ditherPhoto } from "@/sanity/lib/dither-photo";
import type { SanityImageSource } from "@/sanity/lib/image-size";

// Strongest at the card's right edge, and gone before most of the text.
const fadeLeft: PhotoShade = (x) => x ** 2;

/** A project's photo as a faint dither on the right of its card's text. It fills the gaps above and below its parent. */
export function CardPhotoAccent({ image }: { image: SanityImageSource | undefined }) {
    const { resolvedTheme } = useTheme();
    const photo = ditherPhoto(image);
    if (!photo) return null;

    return (
        <DitheredPhoto
            {...photo}
            lightInk={resolvedTheme === "dark"}
            shade={fadeLeft}
            className="absolute -top-card right-0 h-[calc(100%+2*var(--spacing-card))] w-1/2 opacity-7"
        />
    );
}
