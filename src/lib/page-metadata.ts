import type { Metadata } from "next";
import { ROLES } from "@/config/taxonomy";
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

// About what Google shows of a description before it cuts it off.
const DESCRIPTION_LENGTH = 160;

const asSentence = (text: string) => (/[.!?)]$/.test(text) ? text : `${text}.`);

const listFormat = new Intl.ListFormat("en-GB", { type: "conjunction" });

/**
 * A project's description for search results: its summary, then how it turned out and Felix's roles in it,
 * each only when it still fits. Undefined for a project without any of them.
 */
export function projectDescription({
    summary,
    outcome,
    roles,
}: {
    summary: string | null;
    outcome: string | null;
    roles: string[] | null;
}) {
    const names = ROLES.filter(({ id }) => roles?.includes(id)).map(({ title }) => title.toLowerCase());
    const byline = names.length > 0 ? `${siteOwner}: ${listFormat.format(names)}` : null;

    let description = "";
    for (const part of [summary, outcome, byline]) {
        const text = part?.trim();
        if (!text) continue;
        const longer = description ? `${description} ${asSentence(text)}` : asSentence(text);
        // The first part stays even when it is too long on its own.
        if (!description || longer.length <= DESCRIPTION_LENGTH) description = longer;
    }
    return description || undefined;
}
