import type { Metadata } from "next";

/** The site's own address. `NEXT_PUBLIC_SITE_URL` overrides it for preview deployments. */
export const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://felixha.com";

export const siteName = "felix ha";

export const siteOwner = "Felix Ha";

// NOTE: says what the home page's hero says (designer, engineer and maker), so search results, share cards
// and structured data describe Felix the same way the page does.
export const siteDescription =
    "Felix Ha is a designer, engineer and maker who takes ideas all the way to shipped products, across software, hardware and ventures.";

/**
 * Open Graph fields every page shares. Next replaces a parent's `openGraph` whole when a page sets its own,
 * so each page spreads this in. The image is the site card from `app/opengraph-image.tsx`; pages with their own replace it.
 */
export const openGraphBase = {
    type: "website",
    locale: "en_US",
    siteName,
    images: "/opengraph-image",
} satisfies Metadata["openGraph"];
