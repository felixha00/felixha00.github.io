import { place } from "@/config/place";

/** The site's own address. `NEXT_PUBLIC_SITE_URL` overrides it for preview deployments. */
export const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://felixha.com";

/** Felix's name, and the site's. Spelled as on the home page, because Google picks the site name it shows from both. */
export const siteOwner = "Felix Ha";

/** A page's title as tabs, search results and share cards show it, with the site's name after it. */
export const pageTitle = (title: string) => `${title} | ${siteOwner}`;

// NOTE: the title says what the home page's hero says. The description adds the job and the results, because it is read
// without the page: in search results, on share cards and in the structured data.
export const homeTitle = `${siteOwner} | Designer, Engineer & Maker in ${place.city}`;
export const siteDescription =
    `${siteOwner} is a software engineer in ${place.city} who also makes hardware and playing cards. Two decks on Kickstarter so far, both sold out.`;

/** The site's share card, drawn by `app/opengraph-image.tsx`. */
export const siteCard = {
    url: "/opengraph-image",
    width: 1200,
    height: 630,
    alt: `${siteOwner}: designer, engineer, maker`,
};
