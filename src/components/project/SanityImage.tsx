import Image from "next/image";
import type { ComponentProps } from "react";
import { urlFor } from "@/sanity/lib/image";
import { imageSize, type SanityImageSource } from "@/sanity/lib/image-size";

/** `sizes` of an image as wide as the work column: 3 of 5 parts of the grid in ProjectPage.tsx. */
export const WORK_SIZES = "(min-width: 1024px) 60vw, 100vw";

// Enough for a full-width image on a large high-density screen.
const MAX_WIDTH = 2400;

/** A Sanity image at its own proportions. Renders nothing while the image has no file yet. */
export function SanityImage({
    image,
    alt,
    ...props
}: { image: SanityImageSource; alt?: string } & Omit<
    ComponentProps<typeof Image>,
    "src" | "alt" | "width" | "height"
>) {
    const size = imageSize(image);
    if (!size) return null;

    return (
        <Image
            src={urlFor(image).width(Math.min(size.width, MAX_WIDTH)).url()}
            alt={image.alt || alt || ""}
            width={size.width}
            height={size.height}
            {...props}
        />
    );
}
