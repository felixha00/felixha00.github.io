const REVALIDATE_SECONDS = 3600;
const TIMEOUT_MS = 10_000;

export interface Readme {
    markdown: string;
    /** Where relative links and images in the markdown start from. */
    baseUrl: string;
}

/** The raw file behind a GitHub page link. Other links are used as they are. */
function getRawUrl(link: string) {
    return link
        .replace(/^https:\/\/github\.com\/([^/]+\/[^/]+)\/blob\//, "https://raw.githubusercontent.com/$1/")
        .replace(/^http:/, "https:");
}

/** Null when the file is empty or can't be loaded, so the page still works without it. */
export async function fetchReadme(link: string): Promise<Readme | null> {
    try {
        const baseUrl = getRawUrl(link);
        const response = await fetch(baseUrl, {
            next: { revalidate: REVALIDATE_SECONDS },
            signal: AbortSignal.timeout(TIMEOUT_MS),
        });
        if (!response.ok) throw new Error(`${response.status} ${response.statusText}`);
        const markdown = await response.text();
        return markdown.trim() ? { markdown, baseUrl } : null;
    } catch (error) {
        console.error(`Failed to load the README at ${link}`, error);
        return null;
    }
}
