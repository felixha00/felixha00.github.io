import Image from "next/image";
import type { ComponentProps } from "react";
import { urlFor } from "@/sanity/lib/image";
import { imageSize, type SanityImageSource } from "@/sanity/lib/image-size";

/**
 * `sizes` of an image as wide as the work column in ProjectPage.tsx. From 100rem up the nameplate stops growing,
 * and the column is what it (40rem) and the ruler rail (2rem) leave.
 */
export const WORK_SIZES = "(min-width: 100rem) calc(100vw - 42rem), (min-width: 1024px) 60vw, 100vw";

const WIDE_HALF = "(min-width: 100rem) calc(50vw - 21rem)";

/** `sizes` of an image as wide as half the work column. */
export const HALF_WORK_SIZES = `${WIDE_HALF}, (min-width: 1024px) 30vw, 100vw`;

/**
 * `sizes` of an image in MediaViewer.tsx when there are several, which is the most room one gets there: half the work
 * column where it is at least 48rem wide (`@3xl` there), which is in a window of 87rem, or of 50rem below `lg`, and
 * all of it elsewhere. An image that is narrower than the first takes less.
 */
export const PAIR_SIZES = `${WIDE_HALF}, (min-width: 87rem) 30vw, (min-width: 1024px) 60vw, (min-width: 50rem) 50vw, 100vw`;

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
