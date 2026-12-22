import { place } from "@/config/place";
import { getProjectDateYear } from "./project-date";
import { siteDescription, siteOwner, siteUrl } from "./site";
import { hasEnded } from "./timeline";

// Schema.org data for search engines and AI answers. Google reads the home page as a
// ProfilePage (https://developers.google.com/search/docs/appearance/structured-data/profile-page)
// and a project page's trail as breadcrumbs (https://developers.google.com/search/docs/appearance/structured-data/breadcrumb).

type Link = { url?: string | null; isProfile?: boolean | null };
type Entry = { kind: "work" | "education" | null; company: string | null; role: string | null; endDate: string | null; isCurrent: boolean | null };

/** The parts of a home page section this module reads: a links section's links and a timeline's entries. */
type Section = { _type: string; links?: Link[] | null; entries?: Entry[] | null };

const personId = `${siteUrl}/#person`;
const websiteId = `${siteUrl}/#website`;

const unique = <T,>(values: T[]) => [...new Set(values)];

const linksOf = (sections: Section[]) =>
    sections.flatMap((section) => (section._type === "linksSection" ? (section.links ?? []) : []));

const entriesOf = (sections: Section[]) =>
    sections.flatMap((section) => (section._type === "timelineSection" ? (section.entries ?? []) : []));

/**
 * The links marked in Sanity as Felix's own accounts, in order and without repeats.
 * `sameAs` says "this account is the same person", so products and stores stay out, and so do
 * relative paths and mailto: links, which are not accounts.
 */
function profileUrls(sections: Section[]): string[] {
    return unique(
        linksOf(sections).flatMap(({ url, isProfile }) => (isProfile && url && /^https?:\/\//.test(url) ? [url] : [])),
    );
}

/** The organisations of timeline entries, by name and without repeats. */
const organizations = (type: "Organization" | "EducationalOrganization", entries: Entry[]) =>
    unique(entries.flatMap(({ company }) => company ?? [])).map((name) => ({ "@type": type, name }));

/** The home page's graph: the site, the page, and Felix as the person it is about. */
export function homeJsonLd(sections: Section[], updatedAt: string, now: Date) {
    const sameAs = profileUrls(sections);
    // Ended or not as the timeline draws it.
    const jobs = entriesOf(sections).filter((entry) => entry.kind === "work" && !hasEnded(entry, now));
    const degrees = entriesOf(sections).filter((entry) => entry.kind === "education" && hasEnded(entry, now));
    const jobTitle = unique(jobs.flatMap(({ role }) => role ?? []));
    const worksFor = organizations("Organization", jobs);
    const alumniOf = organizations("EducationalOrganization", degrees);
    return {
        "@context": "https://schema.org",
        "@graph": [
            {
                "@type": "WebSite",
                "@id": websiteId,
                url: siteUrl,
                name: siteOwner,
                description: siteDescription,
                author: { "@id": personId },
            },
            {
                "@type": "ProfilePage",
                "@id": `${siteUrl}/#profile`,
                url: siteUrl,
                dateModified: updatedAt,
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
                homeLocation: { "@type": "City", name: place.city },
                ...(jobTitle.length > 0 && { jobTitle }),
                ...(worksFor.length > 0 && { worksFor }),
                ...(alumniOf.length > 0 && { alumniOf }),
            },
        ],
    };
}

/** The part of a project this module reads. */
type Project = {
    title: string | null;
    summary: string | null;
    date: string | null;
    _updatedAt: string;
};

/**
 * A project page's graph: the work, Felix, and the home / projects / project trail the page shows.
 * Felix is a `contributor`, not the `creator`, because some projects were team work.
 */
export function projectJsonLd(project: Project, slug: string, image: string | undefined) {
    const url = `${siteUrl}/projects/${slug}`;
    const name = project.title ?? slug;
    const year = getProjectDateYear(project.date);
    return {
        "@context": "https://schema.org",
        "@graph": [
            {
                "@type": "CreativeWork",
                "@id": `${url}#work`,
                url,
                name,
                ...(project.summary && { description: project.summary }),
                ...(image && { image }),
                ...(year && { dateCreated: year }),
                dateModified: project._updatedAt,
                contributor: { "@id": personId },
                isPartOf: { "@id": websiteId },
            },
            // Named here too, because the full Person node is only on the home page.
            { "@type": "Person", "@id": personId, name: siteOwner, url: siteUrl },
            {
                "@type": "BreadcrumbList",
                itemListElement: [
                    { "@type": "ListItem", position: 1, name: "home", item: siteUrl },
                    { "@type": "ListItem", position: 2, name: "projects", item: `${siteUrl}/projects` },
                    { "@type": "ListItem", position: 3, name },
                ],
            },
        ],
    };
}
