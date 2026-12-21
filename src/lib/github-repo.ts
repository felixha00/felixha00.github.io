// Plain and without `@/` imports, because the Sanity CLI loads this file with the schema.

/** Stands for a repo's current number of stars in a project's outcome. */
export const STARS = "{stars}";

/** The `owner/repo` of the first link to a GitHub repo, or null. */
export function githubRepo(urls: (string | null | undefined)[]) {
    for (const url of urls) {
        const [, owner, repo] = url?.match(/^https?:\/\/(?:www\.)?github\.com\/([\w.-]+)\/([\w.-]+)/) ?? [];
        // `/orgs/…` and the like are GitHub's own pages.
        if (owner && repo && owner !== "orgs") return `${owner}/${repo.replace(/\.git$/, "")}`;
    }
    return null;
}
