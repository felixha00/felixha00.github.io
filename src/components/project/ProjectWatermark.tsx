import { getImageProps } from "next/image";
import type { SanityImageSource } from "@/sanity/lib/image-size";
import { urlFor } from "@/sanity/lib/image";
import { PlateIcon } from "./PlateIcon";
import { PlatePhoto } from "./PlatePhoto";

// The photo ends up a few hundred cells wide, so a small copy has all the detail it can show.
const SAMPLE_WIDTH = 640;

/** The dither behind the nameplate: the project's photo, or its category's icon while it has none. */
export function ProjectWatermark({
    image,
    category,
}: {
    image: SanityImageSource | null;
    category: string | null;
}) {
    if (!image?.asset) return <PlateIcon category={category} />;

    // NOTE: through the Next image route, because Sanity's CDN doesn't let this origin read pixels.
    const { props } = getImageProps({
        src: urlFor(image).width(SAMPLE_WIDTH).url(),
        alt: "",
        width: SAMPLE_WIDTH / 2,
        height: SAMPLE_WIDTH / 2,
    });
    return (
        <PlatePhoto
            src={props.src}
            focus={image.hotspot ? { x: image.hotspot.x ?? 0.5, y: image.hotspot.y ?? 0.5 } : undefined}
        />
    );
}
