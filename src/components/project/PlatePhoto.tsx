"use client";

import { useTheme } from "next-themes";
import { DitheredPhoto, type PhotoShade } from "@/components/common/DitheredPhoto";

// Fades out before the title.
const plateShade: PhotoShade = (_x, y) => Math.min(1, 1.6 * (1 - y));

export interface PlatePhotoProps {
    src: string;
    focus?: { x: number; y: number };
}

/** The project's main image as a dither on its nameplate. */
export function PlatePhoto(photo: PlatePhotoProps) {
    const { resolvedTheme } = useTheme();
    return (
        <DitheredPhoto
            {...photo}
            lightInk={resolvedTheme === "dark"}
            shade={plateShade}
            className="absolute inset-x-0 top-0 -z-10 h-64 w-full opacity-20 lg:h-1/2"
        />
    );
}
