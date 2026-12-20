import { siteDescription, siteName, siteOwner, siteUrl } from "./site";

// Schema.org data for search engines and AI answers. Google reads the home page as a
// ProfilePage: https://developers.google.com/search/docs/appearance/structured-data/profile-page

type JsonLdNode = Record<string, unknown>;

/** The part of a home page section this module reads: its links, if it is a links section. */
type Section = { _type: string; links?: { url?: string | null }[] | null };

const personId = `${siteUrl}/#person`;
const websiteId = `${siteUrl}/#website`;

// NOTE: `sameAs` claims "this account is the same person", so only profile sites qualify.
// The links section also holds products (the FH5VE store, Keybin), which are not Felix.
const PROFILE_HOSTS = new Set([
    "github.com",
    "linkedin.com",
    "x.com",
    "twitter.com",
    "bsky.app",
    "instagram.com",
    "youtube.com",
    "dribbble.com",
    "behance.net",
]);

function isProfileUrl(url: string): boolean {
    try {
        const { protocol, hostname } = new URL(url);
        return (protocol === "https:" || protocol === "http:") && PROFILE_HOSTS.has(hostname.replace(/^www\./, ""));
    } catch {
        return false; // Relative paths and mailto: links.
    }
}

/** The profile URLs in the home page's link sections, in order and without repeats. */
function profileUrls(sections: Section[]): string[] {
    const urls = sections
        .flatMap((section) => (section._type === "linksSection" ? (section.links ?? []) : []))
        .flatMap(({ url }) => (url && isProfileUrl(url) ? [url] : []));
    return [...new Set(urls)];
}

/** The home page's graph: the site, the page, and Felix as the person it is about. */
export function homeJsonLd(sections: Section[]): JsonLdNode {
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
