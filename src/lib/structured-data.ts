import { siteDescription, siteName, siteOwner, siteUrl } from "./site";

// Schema.org data for search engines and AI answers. Google reads the home page as a
// ProfilePage: https://developers.google.com/search/docs/appearance/structured-data/profile-page

/** The part of a home page section this module reads: its links, if it is a links section. */
type Section = { _type: string; links?: { url?: string | null; isProfile?: boolean | null }[] | null };

const personId = `${siteUrl}/#person`;
const websiteId = `${siteUrl}/#website`;

/**
 * The links marked in Sanity as Felix's own accounts, in order and without repeats.
 * `sameAs` says "this account is the same person", so products and stores stay out, and so do
 * relative paths and mailto: links, which are not accounts.
 */
function profileUrls(sections: Section[]): string[] {
    const urls = sections
        .flatMap((section) => (section._type === "linksSection" ? (section.links ?? []) : []))
        .flatMap(({ url, isProfile }) => (isProfile && url && /^https?:\/\//.test(url) ? [url] : []));
    return [...new Set(urls)];
}

/** The home page's graph: the site, the page, and Felix as the person it is about. */
export function homeJsonLd(sections: Section[]) {
    const sameAs = profileUrls(sections);
    return {
        "@context": "https://schema.org",
        "@graph": [
            {
                "@type": "WebSite",
                "@id": websiteId,
                url: siteUrl,
                name: siteName,
                description: siteDescription,
                author: { "@id": personId },
            },
            {
                "@type": "ProfilePage",
                "@id": `${siteUrl}/#profile`,
                url: siteUrl,
                isPartOf: { "@id": websiteId },
                mainEntity: { "@id": personId },
            },
            {
                "@type": "Person",
                "@id": personId,
                name: siteOwner,
                url: siteUrl,
                description: siteDescription,
                ...(sameAs.length > 0 && { sameAs }),
            },
        ],
    };
}
