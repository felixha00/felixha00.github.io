import { cache } from "react";
import { spellStack } from "@/config/stack";
import type { CategorySlug } from "@/config/taxonomy";
import { fillStars } from "@/live/github-stars";
import type {
    PROFILE_QUERY_RESULT,
    PROJECT_CATEGORIES_QUERY_RESULT,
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
    PROJECT_CATEGORIES_QUERY,
    PROJECT_QUERY,
    PROJECT_SEQUENCE_QUERY,
    PROJECT_SLUGS_QUERY,
    PROJECTS_QUERY,
    SITEMAP_QUERY,
} from "./queries";

// Everything the site reads from Sanity. Each query is paired with its generated type here and nowhere else.
// NOTE: failures are not caught, so a build without Sanity fails instead of publishing empty pages.

/** A project's own page. */
export type Project = Omit<NonNullable<PROJECT_QUERY_RESULT>, "urls">;
/** A project as cards show it. */
export type ProjectSummary = Omit<PROJECTS_QUERY_RESULT[number], "urls">;
/** How many projects the site shows, in all and in each category. A category without projects is left out. */
export type ProjectCounts = { all: number; byCategory: Partial<Record<CategorySlug, number>> };
/** A project as the link that leads to it from the one before. */
export type NextProject = PROJECT_SEQUENCE_QUERY_RESULT[number];
type StoredSection = NonNullable<NonNullable<PROFILE_QUERY_RESULT>["sections"]>[number];
type StoredProjects = Extract<StoredSection, { _type: "projectsSection" }>;
export type HomeSection =
    | Exclude<StoredSection, StoredProjects>
    | (Omit<StoredProjects, "projects"> & { projects: ProjectSummary[] | null });

/**
 * A stored project as the site shows it: the outcome's `{stars}` filled in and the stack spelled as listed.
 * The links are only needed for the stars, so they stay on the server.
 */
async function toShown<T extends { outcome: string | null; stack: string[] | null; urls: string[] }>({
    urls,
    ...project
}: T) {
    return {
        ...project,
        outcome: await fillStars(project.outcome, urls),
        stack: project.stack && spellStack(project.stack),
    };
}

/** The sections below the home page's hero, in order, and when they last changed. */
export async function getHome(): Promise<{ sections: HomeSection[]; updatedAt: string }> {
    const profile = await client.fetch<PROFILE_QUERY_RESULT>(PROFILE_QUERY);
    if (!profile) throw new Error(`Sanity has no published profile with the id ${profileId}`);
    const sections = await Promise.all(
        (profile.sections ?? []).map(async (section) =>
            section._type === "projectsSection"
                ? { ...section, projects: section.projects && (await Promise.all(section.projects.map(toShown))) }
                : section
        )
    );
    return { sections, updatedAt: profile._updatedAt };
}

/** Every visible project, in the order of the list. */
export async function getProjects(): Promise<ProjectSummary[]> {
    const projects = await client.fetch<PROJECTS_QUERY_RESULT>(PROJECTS_QUERY);
    return Promise.all(projects.map(toShown));
}

/** Counts the same projects as `getProjects`, so the numbers match the list's filters. */
export async function getProjectCounts(): Promise<ProjectCounts> {
    const categories = await client.fetch<PROJECT_CATEGORIES_QUERY_RESULT>(PROJECT_CATEGORIES_QUERY);
    const byCategory: ProjectCounts["byCategory"] = {};
    for (const category of categories) {
        if (category) byCategory[category] = (byCategory[category] ?? 0) + 1;
    }
    return { all: categories.length, byCategory };
}

/** Null when there is no such project or it is hidden. Cached, because a page and its metadata both ask. */
export const getProject = cache(async (slug: string): Promise<Project | null> => {
    const project = await client.fetch<PROJECT_QUERY_RESULT>(PROJECT_QUERY, { slug });
    return project && toShown(project);
});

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
