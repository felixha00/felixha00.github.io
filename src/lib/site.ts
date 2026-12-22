import { place } from "@/config/place";

/** The site's own address. `NEXT_PUBLIC_SITE_URL` overrides it for preview deployments. */
export const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://felixha.com";

/** Felix's name, and the site's. Spelled as on the home page, because Google picks the site name it shows from both. */
export const siteOwner = "Felix Ha";

/** A page's title as tabs, search results and share cards show it, with the site's name after it. */
export const pageTitle = (title: string) => `${title} | ${siteOwner}`;

// NOTE: both say what the home page's hero says (designer, engineer and maker, in Toronto), so search results,
// share cards and structured data describe Felix the same way the page does.
export const homeTitle = `${siteOwner}: designer, engineer and maker in ${place.city}`;
export const siteDescription =
    `${siteOwner} is a designer, engineer and maker in ${place.city} who builds software and hardware, and takes ideas all the way to shipped products like playing cards.`;

/** The site's share card, drawn by `app/opengraph-image.tsx`. */
export const siteCard = {
    url: "/opengraph-image",
    width: 1200,
    height: 630,
    alt: `${siteOwner}: designer, engineer, maker`,
};
