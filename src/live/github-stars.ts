import { githubRepo, STARS } from "@/lib/github-repo";
import { fetchGitHub } from "./github";
import { orNull } from "./upstream";

const REVALIDATE_SECONDS = 60 * 60;

/** Null when GitHub has no answer and there is no earlier one: Next keeps the last good answer until a new one arrives. */
async function fetchStars(repo: string): Promise<number | null> {
    const answer = await orNull(
        fetchGitHub<{ stargazers_count: number }>(`/repos/${repo}`, {
            cache: "force-cache",
            next: { revalidate: REVALIDATE_SECONDS },
        })
    );
    return answer && answer.stargazers_count;
}

/** An outcome with the current number of stars filled in. Null, so it isn't shown, when the number is unknown. */
export async function fillStars(outcome: string | null, urls: (string | null | undefined)[]): Promise<string | null> {
    if (!outcome?.includes(STARS)) return outcome;
    const repo = githubRepo(urls);
    const stars = repo && (await fetchStars(repo));
    return typeof stars === "number" ? outcome.replace(STARS, stars.toLocaleString("en")) : null;
}
