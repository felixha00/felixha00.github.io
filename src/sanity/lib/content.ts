import { cache } from "react";
import type {
    PROFILE_QUERY_RESULT,
    PROJECT_QUERY_RESULT,
    PROJECT_SEQUENCE_QUERY_RESULT,
    PROJECT_SLUGS_QUERY_RESULT,
    PROJECTS_QUERY_RESULT,
    SITEMAP_QUERY_RESULT,
} from "../../../sanity.types";
import { profileId } from "../env";
import { client } from "./client";
import {
    PROFILE_QUERY,
    PROJECT_QUERY,
    PROJECT_SEQUENCE_QUERY,
    PROJECT_SLUGS_QUERY,
    PROJECTS_QUERY,
    SITEMAP_QUERY,
} from "./queries";

// Everything the site reads from Sanity. Each query is paired with its generated type here and nowhere else.
// NOTE: failures are not caught, so a build without Sanity fails instead of publishing empty pages.

/** A project's own page. */
export type Project = NonNullable<PROJECT_QUERY_RESULT>;
/** A project as cards show it. */
export type ProjectSummary = PROJECTS_QUERY_RESULT[number];
/** A project as the link that leads to it from the one before. */
export type NextProject = PROJECT_SEQUENCE_QUERY_RESULT[number];
export type HomeSection = NonNullable<NonNullable<PROFILE_QUERY_RESULT>["sections"]>[number];

/** The sections below the home page's hero, in order. */
export async function getHomeSections(): Promise<HomeSection[]> {
    const profile = await client.fetch<PROFILE_QUERY_RESULT>(PROFILE_QUERY);
    if (!profile) throw new Error(`Sanity has no published profile with the id ${profileId}`);
    return profile.sections ?? [];
}

/** Every visible project, in the order of the list. */
export const getProjects = () => client.fetch<PROJECTS_QUERY_RESULT>(PROJECTS_QUERY);

/** Null when there is no such project or it is hidden. Cached, because a page and its metadata both ask. */
export const getProject = cache((slug: string) => client.fetch<PROJECT_QUERY_RESULT>(PROJECT_QUERY, { slug }));

/** The project after this one in the list, starting over at the end. Null when it is the only one. */
export async function getNextProject(slug: string): Promise<NextProject | null> {
    const projects = await client.fetch<PROJECT_SEQUENCE_QUERY_RESULT>(PROJECT_SEQUENCE_QUERY);
    const index = projects.findIndex((project) => project.slug === slug);
    const next = projects[(index + 1) % projects.length];
    return next && next.slug !== slug ? next : null;
}

export const getProjectSlugs = () => client.fetch<PROJECT_SLUGS_QUERY_RESULT>(PROJECT_SLUGS_QUERY);

/** When the content behind each page last changed. */
export const getSitemapEntries = () => client.fetch<SITEMAP_QUERY_RESULT>(SITEMAP_QUERY);
