import { unstable_cache } from "next/cache";
import { cache } from "react";
import { fetchUpstreamBlob, LiveError, orNull } from "./upstream";

const REVALIDATE_SECONDS = 60 * 60;
/** The icon becomes part of the page, so a huge one isn't worth it. */
const MAX_BYTES = 32 * 1024;

/** Null when the site says it has no icon. Throws when it can't tell, such as during an outage. */
async function readFavicon(origin: string): Promise<string | null> {
    const icon = await fetchUpstreamBlob(origin, `${origin}/favicon.ico`).catch((error) => {
        if (error instanceof LiveError && (error.upstreamStatus === 404 || error.upstreamStatus === 410)) return null;
        throw error;
    });
    // Some sites answer with a page instead of an error.
    if (!icon?.type.startsWith("image/") || icon.size === 0 || icon.size > MAX_BYTES) return null;
    const [type] = icon.type.split(";");
    return `data:${type};base64,${Buffer.from(await icon.arrayBuffer()).toString("base64")}`;
}

// NOTE: caches the result and not the fetch, because Next only keeps successful fetches. A site without an icon
// would be asked again each time a page is renewed. When `readFavicon` throws, Next keeps the last result, so an
// outage doesn't take a known icon away. `cache` shares the result between the entries of one page.
const faviconOf = cache(unstable_cache(readFavicon, ["favicon"], { revalidate: REVALIDATE_SECONDS }));

/**
 * The icon of the site a link leads to, as a data URL, so visitors' browsers don't contact that site.
 * Null when it has none, or none is known yet.
 * NOTE: asks the site itself and not an icon service. Those keep answering for a domain that is gone or has
 * changed hands, with whatever logo they saw last.
 */
export async function fetchFavicon(link: string): Promise<string | null> {
    const site = URL.parse(link);
    return site && /^https?:$/.test(site.protocol) ? orNull(faviconOf(site.origin)) : null;
}
