import type { Metadata } from "next";

/** The site's own address. `NEXT_PUBLIC_SITE_URL` overrides it for preview deployments. */
export const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://felixha.com";

export const siteName = "felix ha";

export const siteOwner = "Felix Ha";

/** A page's title as tabs and share cards show it, after the site's name. */
export const pageTitle = (title: string) => `${title} | ${siteName}`;

// NOTE: says what the home page's hero says (designer, engineer and maker), so search results, share cards
// and structured data describe Felix the same way the page does.
export const siteDescription =
    "Felix Ha is a designer, engineer and maker who takes ideas all the way to shipped products, across software, hardware and ventures.";

/** The site's share card, drawn by `app/opengraph-image.tsx`. */
export const siteCard = {
    url: "/opengraph-image",
    width: 1200,
    height: 630,
    alt: `${siteName}: designer, engineer, maker`,
};

/**
 * Open Graph fields every page shares. Next replaces a parent's `openGraph` whole when a page sets its own,
 * so each page spreads this in. Pages with an image of their own replace the site card.
 */
export const openGraphBase = {
    type: "website",
    locale: "en_US",
    siteName,
    images: siteCard,
} satisfies Metadata["openGraph"];
