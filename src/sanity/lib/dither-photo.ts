import { getImageProps } from "next/image";
import { cropFocus, type SanityImageSource } from "./image-size";
import { urlFor } from "./image";

// A dithered photo ends up a few hundred cells wide at most, so a small copy has all the detail it can show.
const SAMPLE_WIDTH = 640;

/** The `src` and `focus` that `DitheredPhoto` needs to draw a Sanity image. Null when there is no image. */
export function ditherPhoto(image: SanityImageSource | null | undefined) {
    if (!image?.asset) return null;

    // NOTE: through the Next image route, because Sanity's CDN doesn't let this origin read pixels.
    const { props } = getImageProps({
        src: urlFor(image).width(SAMPLE_WIDTH).url(),
        alt: "",
        width: SAMPLE_WIDTH / 2,
        height: SAMPLE_WIDTH / 2,
    });
    return { src: props.src, focus: cropFocus(image) };
}
