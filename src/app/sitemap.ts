import type { MetadataRoute } from "next";
import { siteUrl } from "@/lib/site";
import { client } from "@/sanity/lib/client";
import { SITEMAP_QUERY } from "@/sanity/lib/queries";
import type { SITEMAP_QUERY_RESULT } from "../../sanity.types";

export const revalidate = 60; // Same as the pages it lists, so new, hidden and renamed projects show up on both.

// NOTE: `lastModified` is when the content last changed in Sanity, not build time: search engines
// trust it only while it is accurate. No `changeFrequency` or `priority`, which Google ignores.
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const { profile, projects } = await client.fetch<SITEMAP_QUERY_RESULT>(SITEMAP_QUERY);

  // The project list changes whenever any listed project does.
  const newestProject = projects.map((project) => project._updatedAt).sort().at(-1);

  return [
    { url: siteUrl, lastModified: profile ?? undefined },
    { url: `${siteUrl}/projects`, lastModified: newestProject },
    ...projects.map(({ slug, _updatedAt }) => ({
      url: `${siteUrl}/projects/${slug}`,
      lastModified: _updatedAt,
    })),
  ];
}
