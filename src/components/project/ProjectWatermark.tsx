import { ditherPhoto } from "@/sanity/lib/dither-photo";
import type { SanityImageSource } from "@/sanity/lib/image-size";
import { PlateIcon } from "./PlateIcon";
import { PlatePhoto } from "./PlatePhoto";

/** The dither behind the nameplate: the project's photo, or its category's icon while it has none. */
export function ProjectWatermark({
    image,
    category,
}: {
    image: SanityImageSource | null;
    category: string | null;
}) {
    const photo = ditherPhoto(image);
    return photo ? <PlatePhoto {...photo} /> : <PlateIcon category={category} />;
}
