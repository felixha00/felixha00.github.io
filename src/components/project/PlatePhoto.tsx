"use client";

import { useTheme } from "next-themes";
import { DitheredPhoto, type PhotoShade } from "@/components/common/DitheredPhoto";

// Fades out towards the text above and below it.
const plateShade: PhotoShade = (_x, y) => Math.min(1, 4 * y, 4 * (1 - y));

export interface PlatePhotoProps {
    src: string;
    focus?: { x: number; y: number };
}

/**
 * The project's main image as a dither on its nameplate. From `lg` up it is a row of the plate's column and takes
 * the height the text leaves; below that it is a strip under the navbar, behind the back button.
 */
export function PlatePhoto(photo: PlatePhotoProps) {
    const { resolvedTheme } = useTheme();
    return (
        <DitheredPhoto
            {...photo}
            lightInk={resolvedTheme === "dark"}
            shade={plateShade}
            className="opacity-20 max-lg:absolute max-lg:inset-x-0 max-lg:top-0 max-lg:-z-10 max-lg:h-32 max-lg:w-full lg:-mx-gutter lg:min-h-0 lg:flex-1"
        />
    );
}
