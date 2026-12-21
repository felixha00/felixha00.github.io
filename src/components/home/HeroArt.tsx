"use client";

import { useTheme } from "next-themes";
import { DitheredPhoto, type PhotoShade } from "@/components/common/DitheredPhoto";

// Lighter than other photos, and even all over. The introduction thins the dots behind itself with
// `data-dither-clear`.
const sparse: PhotoShade = () => 0.6;

// The top of the file, which starts just above the bird. Narrow spaces crop the sides around it.
const FOCUS = { x: 0.6, y: 0 };

/**
 * The hero's artwork, behind the introduction: Carel Fabritius's "The Goldfinch", 1654. It fills its
 * positioned parent, whose surroundings keep it a gutter away from the hero's frame and the category cards.
 *
 * Public domain, from the Mauritshuis by way of Wikimedia Commons:
 * https://commons.wikimedia.org/wiki/File:Carel_Fabritius_-_The_Goldfinch_-_605_-_Mauritshuis.jpg.
 * The file leaves out the wall above the bird. The rest of the wall is mostly transparent and in a middle
 * tone, so it takes the same few dots in both themes and the bird stands out. The cast shadow is black and
 * see-through, so it adds dots in light mode and leaves them out in dark mode.
 *
 * NOTE: it leaves out `scatters` on purpose. The mouse scattering the dots pulled the eye off the introduction.
 *
 * NOTE: `/img/bracelli-bizzarie-20.webp` is unused on purpose. It is the stand-in for this artwork: plate 20 of
 * Bracelli's "Bizzarie di varie figure", 1624 (https://www.metmuseum.org/art/collection/search/817371).
 * As a line drawing it needs `lightInk={false}` in both themes, with a `key` on the theme to redraw it.
 */
export function HeroArt() {
    const { resolvedTheme } = useTheme();
    return (
        <DitheredPhoto
            src="/img/fabritius-goldfinch.webp"
            lightInk={resolvedTheme === "dark"}
            shade={sparse}
            focus={FOCUS}
            // Finer than the 2px default, which is too coarse at this size.
            cell={1}
            className="absolute inset-x-0 top-0 -z-1 h-full w-full opacity-14"
        />
    );
}
