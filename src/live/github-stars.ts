import { githubRepo, STARS } from "@/lib/github-repo";
import { fetchGitHub } from "./github";
import { LiveError } from "./upstream";

const REVALIDATE_SECONDS = 60 * 60;

/** Null when GitHub has no answer and there is no earlier one: Next keeps the last good answer until a new one arrives. */
async function fetchStars(repo: string): Promise<number | null> {
    try {
        const { stargazers_count: stars } = await fetchGitHub<{ stargazers_count: number }>(`/repos/${repo}`, {
            cache: "force-cache",
            next: { revalidate: REVALIDATE_SECONDS },
        });
        return stars;
    } catch (error) {
        if (!(error instanceof LiveError)) throw error;
        // The rest of the page doesn't depend on it.
        console.error(error);
        return null;
    }
}

/** An outcome with the current number of stars filled in. Null, so it isn't shown, when the number is unknown. */
export async function fillStars(outcome: string | null, urls: (string | null | undefined)[]): Promise<string | null> {
    if (!outcome?.includes(STARS)) return outcome;
    const repo = githubRepo(urls);
    const stars = repo && (await fetchStars(repo));
    return typeof stars === "number" ? outcome.replace(STARS, stars.toLocaleString("en")) : null;
}
