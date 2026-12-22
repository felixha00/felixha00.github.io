import type { Metadata } from "next";
import { siteCard, siteOwner } from "./site";

/**
 * What a page says about itself in search results and in the cards of shared links.
 * NOTE: every page needs its own, because Next replaces a parent's `openGraph` whole instead of merging it.
 * Next fills in the other Open Graph and Twitter tags from these.
 */
export function pageMetadata({
    title,
    description,
    path,
    image = siteCard,
}: {
    /** The whole title, as search results and tabs show it. */
    title: string;
    description: string | undefined;
    path: string;
    /** The site's own card when left out. */
    image?: typeof siteCard;
}): Metadata {
    return {
        title,
        description,
        alternates: { canonical: path },
        openGraph: { type: "website", locale: "en_US", siteName: siteOwner, url: path, images: image },
    };
}
