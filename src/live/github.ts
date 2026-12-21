import { fetchUpstream } from "./upstream";

/** Fetches from GitHub's API. The token is optional and only raises the rate limit. */
export function fetchGitHub<T>(path: string, init?: RequestInit): Promise<T> {
    const token = process.env.GITHUB_TOKEN;
    return fetchUpstream<T>("GitHub", new URL(path, "https://api.github.com"), {
        ...init,
        headers: {
            Accept: "application/vnd.github+json",
            "User-Agent": "portfolio/1.0",
            ...(token && { Authorization: `Bearer ${token}` }),
        },
    });
}
