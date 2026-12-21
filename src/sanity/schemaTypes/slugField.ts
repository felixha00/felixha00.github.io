import { defineField, getPublishedId, type SlugValue, type ValidationContext } from "sanity";
import { apiVersion } from "../env";

/** Warns before a published address changes, because the site has no redirects from old ones. */
async function keepsPublishedAddress(slug: SlugValue | undefined, { document, getClient }: ValidationContext) {
    if (!document || !slug?.current) return true;
    const published = await getClient({ apiVersion }).fetch<string | null>("*[_id == $id][0].slug.current", {
        id: getPublishedId(document._id),
    });
    return !published || published === slug.current
        ? true
        : `This page is already public at "${published}". Links to it will stop working.`;
}

/** The part of a page's address that names it. */
export const slugField = defineField({
    name: "slug",
    title: "Slug",
    type: "slug",
    options: { source: "title", maxLength: 96 },
    validation: (rule) => [rule.required(), rule.custom(keepsPublishedAddress).warning()],
});
